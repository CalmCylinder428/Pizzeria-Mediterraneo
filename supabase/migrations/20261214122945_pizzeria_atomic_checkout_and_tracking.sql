create schema if not exists pizzeria_private;
revoke all on schema pizzeria_private from public;
grant usage on schema pizzeria_private to anon, authenticated;

create sequence pizzeria_private.order_number_seq as bigint;
select setval('pizzeria_private.order_number_seq', greatest(1, coalesce(max(
  case when order_number ~ '^PM-[0-9]{1,15}$' then substring(order_number from 4)::bigint end
), 0) + 1), false) from pizzeria.orders;

create or replace function pizzeria.generate_order_number()
returns trigger language plpgsql set search_path = ''
as $$
declare
  order_sequence text := nextval('pizzeria_private.order_number_seq')::text;
begin
  new.order_number := 'PM-' || lpad(order_sequence, greatest(5, length(order_sequence)), '0');
  return new;
end;
$$;
revoke execute on function pizzeria.generate_order_number() from public, anon, authenticated;

alter policy categories_select_public on pizzeria.categories using (is_active);
alter policy products_select_public on pizzeria.products using (is_active and exists (
  select 1 from pizzeria.categories c where c.id = category_id and c.is_active
));
alter policy product_sizes_select_public on pizzeria.product_sizes using (is_active and exists (
  select 1 from pizzeria.products p where p.id = product_id and p.is_active
));
alter policy promotions_select_public on pizzeria.promotions using (
  is_active and (start_date is null or start_date <= now()) and (end_date is null or end_date >= now())
);
alter policy settings_select_public on pizzeria.business_settings using (key in ('business_info','hours','delivery'));

create policy categories_select_admin on pizzeria.categories for select to authenticated using ((select pizzeria.is_admin(auth.uid())));
create policy products_select_admin on pizzeria.products for select to authenticated using ((select pizzeria.is_admin(auth.uid())));
create policy product_sizes_select_admin on pizzeria.product_sizes for select to authenticated using ((select pizzeria.is_admin(auth.uid())));
create policy promotions_select_admin on pizzeria.promotions for select to authenticated using ((select pizzeria.is_admin(auth.uid())));
create policy settings_select_admin on pizzeria.business_settings for select to authenticated using ((select pizzeria.is_admin(auth.uid())));

create function pizzeria_private.checkout_quote(items jsonb, delivery_mode text)
returns jsonb language plpgsql stable set search_path = ''
as $$
declare
  lines jsonb;
  subtotal numeric;
  discount numeric;
  fee numeric := 0;
  delivery jsonb;
begin
  if jsonb_typeof(items) is distinct from 'array' or delivery_mode is null or delivery_mode not in ('pickup','delivery') then
    raise exception using message = 'INVALID_CART';
  end if;
  if jsonb_array_length(items) not between 1 and 40 or exists (
    select 1 from jsonb_array_elements(items) item
    where coalesce(item->>'size_id','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
       or coalesce(item->>'quantity','') !~ '^([1-9]|[12][0-9]|30)$'
  ) then
    raise exception using message = 'INVALID_CART';
  end if;

  select jsonb_agg(jsonb_build_object(
    'product_id', p.id, 'product_size_id', s.id, 'product_name', p.name, 'size_name', s.name,
    'quantity', i.quantity, 'unit_price', s.price, 'total_price', s.price * i.quantity
  ) order by s.id), sum(s.price * i.quantity)
  into lines, subtotal
  from jsonb_to_recordset(items) as i(size_id uuid, quantity integer)
  join pizzeria.product_sizes s on s.id = i.size_id and s.is_active
  join pizzeria.products p on p.id = s.product_id and p.is_active
  join pizzeria.categories c on c.id = p.category_id and c.is_active;

  if jsonb_array_length(items) <> coalesce(jsonb_array_length(lines),0)
    or jsonb_array_length(items) <> (select count(distinct lower(item->>'size_id')) from jsonb_array_elements(items) item)
  then
    raise exception using message = 'UNAVAILABLE_ITEMS';
  end if;

  if delivery_mode = 'delivery' then
    select value into delivery from pizzeria.business_settings where key = 'delivery';
    if (delivery->'is_available') is distinct from 'true'::jsonb then
      raise exception using message = 'DELIVERY_UNAVAILABLE';
    end if;
    if subtotal < coalesce((delivery->>'min_order')::numeric,0) then
      raise exception using message = 'DELIVERY_MINIMUM';
    end if;
    fee := greatest(0, coalesce((delivery->>'fee')::numeric,0));
  end if;

  select least(subtotal, coalesce(max(case discount_type
    when 'percentage' then round(subtotal * discount_value / 100)
    when 'fixed' then discount_value
  end),0)) into discount
  from pizzeria.promotions
  where is_active and discount_value > 0
    and (discount_type <> 'percentage' or discount_value <= 100)
    and (start_date is null or start_date <= now()) and (end_date is null or end_date >= now());

  return jsonb_build_object('lines', lines, 'subtotal', subtotal, 'discount', discount,
    'delivery_fee', fee, 'total', subtotal + fee - discount);
end;
$$;

alter table pizzeria.orders add column discount numeric(12,0) not null default 0 check (discount >= 0);

create function pizzeria_private.place_order(request_id uuid, items jsonb, customer jsonb, expected_quote jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  customer_name text := btrim(customer->>'customer_name');
  customer_phone text := regexp_replace(coalesce(customer->>'customer_phone',''), '[ +()-]', '', 'g');
  customer_address text := nullif(btrim(customer->>'customer_address'),'');
  address_reference text := nullif(btrim(customer->>'address_reference'),'');
  notes text := nullif(btrim(customer->>'notes'),'');
  delivery_mode text := customer->>'delivery_mode';
  payment_method text := customer->>'payment_method';
  quote jsonb;
  receipt jsonb;
begin
  if request_id is null or request_id::text !~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    raise exception using message = 'INVALID_REQUEST';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(request_id::text, 0));
  select jsonb_build_object('order_number',o.order_number,'total',o.total) into receipt
    from pizzeria.orders o where o.id = request_id;
  if found then
    return receipt;
  end if;

  if coalesce(length(customer_name),0) not between 2 and 100 or customer_phone !~ '^[0-9]{8,15}$'
    or (delivery_mode = 'delivery' and customer_address is null)
    or length(customer_address) > 250 or length(address_reference) > 250 or length(notes) > 500
    or payment_method is null or payment_method not in ('cash','transfer','card')
  then
    raise exception using message = 'INVALID_CUSTOMER';
  end if;

  quote := pizzeria_private.checkout_quote(items, delivery_mode);
  if expected_quote is distinct from quote then
    raise exception using message = 'QUOTE_CHANGED';
  end if;

  insert into pizzeria.orders as o (id, customer_name, customer_phone, customer_address, address_reference,
      delivery_mode, payment_method, notes, subtotal, delivery_fee, discount, total)
    values (request_id, customer_name, customer_phone,
      case when delivery_mode = 'delivery' then customer_address end,
      case when delivery_mode = 'delivery' then address_reference end,
      delivery_mode, payment_method, notes, (quote->>'subtotal')::numeric,
      (quote->>'delivery_fee')::numeric, (quote->>'discount')::numeric, (quote->>'total')::numeric)
    returning jsonb_build_object('order_number',o.order_number,'total',o.total) into receipt;

  insert into pizzeria.order_items (order_id, product_id, product_size_id, product_name, size_name, quantity, unit_price, total_price)
    select request_id, l.product_id, l.product_size_id, l.product_name, l.size_name, l.quantity, l.unit_price, l.total_price
    from jsonb_to_recordset(quote->'lines') as l(product_id uuid, product_size_id uuid, product_name text,
      size_name text, quantity integer, unit_price numeric, total_price numeric);

  return receipt;
end;
$$;

create function pizzeria_private.track_order(tracking_id uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('order_number',o.order_number,'status',o.status,'updated_at',o.updated_at)
  from pizzeria.orders o where o.id = tracking_id;
$$;

create function pizzeria.checkout_quote(items jsonb, delivery_mode text)
returns jsonb language sql stable set search_path = ''
as $$ select pizzeria_private.checkout_quote(items, delivery_mode); $$;

create function pizzeria.place_order(request_id uuid, items jsonb, customer jsonb, expected_quote jsonb)
returns jsonb language sql set search_path = ''
as $$ select pizzeria_private.place_order(request_id, items, customer, expected_quote); $$;

create function pizzeria.track_order(tracking_id uuid)
returns jsonb language sql stable set search_path = ''
as $$ select pizzeria_private.track_order(tracking_id); $$;

revoke execute on function pizzeria_private.checkout_quote(jsonb,text),
  pizzeria_private.place_order(uuid,jsonb,jsonb,jsonb), pizzeria_private.track_order(uuid),
  pizzeria.checkout_quote(jsonb,text), pizzeria.place_order(uuid,jsonb,jsonb,jsonb), pizzeria.track_order(uuid) from public;
grant execute on function pizzeria_private.checkout_quote(jsonb,text),
  pizzeria_private.place_order(uuid,jsonb,jsonb,jsonb), pizzeria_private.track_order(uuid),
  pizzeria.checkout_quote(jsonb,text), pizzeria.place_order(uuid,jsonb,jsonb,jsonb), pizzeria.track_order(uuid) to anon, authenticated;

revoke insert on pizzeria.orders, pizzeria.order_items from public, anon, authenticated;
alter policy orders_insert_public on pizzeria.orders with check (false);
alter policy order_items_insert_public on pizzeria.order_items with check (false);
revoke select, update, delete, truncate on pizzeria.orders, pizzeria.order_items from public, anon;
revoke update on pizzeria.orders from authenticated;
grant update (status) on pizzeria.orders to authenticated;
revoke update, delete, truncate on pizzeria.order_items from authenticated;
notify pgrst, 'reload schema';

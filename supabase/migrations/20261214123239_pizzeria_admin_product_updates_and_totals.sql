create function pizzeria.save_product(product_id uuid, details jsonb, sizes jsonb)
returns uuid language plpgsql set search_path = ''
as $$
declare
  saved_id uuid;
  size_row record;
  current_ids uuid[] := array[]::uuid[];
  product_name text := btrim(details->>'name');
  product_slug text := btrim(details->>'slug');
begin
  if not coalesce(pizzeria.is_admin(auth.uid()),false) then
    raise exception using errcode = '42501', message = 'Permisos de administración requeridos';
  end if;
  if coalesce(length(product_name),0) not between 1 and 150 or coalesce(product_slug,'') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
     or jsonb_typeof(sizes) is distinct from 'array' or jsonb_array_length(sizes) > 30 then
    raise exception 'Revisa el nombre, el identificador y los tamaños.';
  end if;
  if product_id is null then
    insert into pizzeria.products as p (name, slug, category_id, description, ingredients, image_url, is_active, is_featured)
      values (product_name,product_slug,(details->>'category_id')::uuid,details->>'description',
        details->>'ingredients',details->>'image_url',(details->>'is_active')::boolean,(details->>'is_featured')::boolean)
      returning p.id into saved_id;
  else
    update pizzeria.products as p set name=product_name, slug=product_slug, category_id=(details->>'category_id')::uuid,
      description=details->>'description', ingredients=details->>'ingredients', image_url=details->>'image_url',
      is_active=(details->>'is_active')::boolean, is_featured=(details->>'is_featured')::boolean
      where p.id=product_id returning p.id into saved_id;
    if not found then raise exception 'El producto ya no está disponible.'; end if;
  end if;

  for size_row in select * from jsonb_to_recordset(sizes) as s(id uuid, name text, price numeric, sort_order integer, is_active boolean)
  loop
    if coalesce(length(btrim(size_row.name)),0) not between 1 and 80 or size_row.price is null
       or size_row.price < 0 or size_row.price <> trunc(size_row.price) or size_row.price > 99999999 then
      raise exception 'Cada tamaño necesita un nombre y un precio válido en guaraníes.';
    end if;
    if size_row.id is null then
      insert into pizzeria.product_sizes as s (product_id,name,price,sort_order,is_active)
        values (saved_id,btrim(size_row.name),size_row.price,size_row.sort_order,size_row.is_active)
        returning s.id into size_row.id;
    else
      update pizzeria.product_sizes as s set name=btrim(size_row.name),price=size_row.price,
        sort_order=size_row.sort_order,is_active=size_row.is_active
        where s.id=size_row.id and s.product_id=saved_id;
      if not found then raise exception 'Uno de los tamaños ya no pertenece a este producto.'; end if;
    end if;
    current_ids := array_append(current_ids,size_row.id);
  end loop;

  update pizzeria.product_sizes as s set is_active=false where s.product_id=saved_id and s.is_active
    and not (s.id=any(current_ids));

  return saved_id;
end;
$$;

create function pizzeria.admin_order_stats()
returns jsonb language sql stable set search_path = ''
as $$
  select jsonb_build_object('totalOrders',count(*),
    'pendingOrders',count(*) filter (where status='pending'),
    'completedOrders',count(*) filter (where status='completed'),
    'totalRevenue',coalesce(sum(total) filter (where status='completed'),0))
  from pizzeria.orders
  where (select pizzeria.is_admin(auth.uid()));
$$;

revoke execute on function pizzeria.save_product(uuid,jsonb,jsonb), pizzeria.admin_order_stats() from public, anon;
grant execute on function pizzeria.save_product(uuid,jsonb,jsonb), pizzeria.admin_order_stats() to authenticated;
notify pgrst, 'reload schema';

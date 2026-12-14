create or replace function pizzeria.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is not null then
    insert into pizzeria.profiles (id, email, full_name, role)
    values (new.id, new.email, new.raw_user_meta_data->>'full_name', 'customer');
  end if;
  return new;
end;
$$;

create or replace function pizzeria.is_admin(user_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select user_id = (select auth.uid()) and exists (
    select 1 from pizzeria.profiles where id = user_id and role = 'admin'
  );
$$;

revoke execute on function pizzeria.handle_new_user() from public, anon, authenticated;
revoke execute on function pizzeria.is_admin(uuid) from public, anon;
grant execute on function pizzeria.is_admin(uuid) to authenticated;
alter function pizzeria.update_updated_at() set search_path = '';

-- The panel only reads profiles. Role changes are performed by a trusted operator.
revoke update, insert, delete, truncate on pizzeria.profiles from public, anon, authenticated;
revoke select on pizzeria.profiles from public, anon;
grant select on pizzeria.profiles to authenticated;

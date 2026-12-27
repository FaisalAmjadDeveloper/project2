alter table products add column tags text[] not null default '{}';
alter table orders add column user_id uuid references auth.users(id);
create index on orders(user_id);
alter table profiles add column phone text, add column address text;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

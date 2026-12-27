-- MY PERFECT COFFEE — FINAL SCHEMA (run this ONCE on a fresh Supabase project, BEFORE seed.sql).
-- It combines migrations 0001 + 0002. Do not run those two files as well.
-- Money is stored as integer PKR.

create table categories (
  id text primary key,
  name text not null,
  sort int not null default 0,
  active boolean not null default true
);

create table products (
  id text primary key,
  category_id text not null references categories(id),
  name text not null,
  description text not null default '',
  price_pkr int not null check (price_pkr >= 0),
  image text,
  tags text[] not null default '{}',
  available boolean not null default true,
  sample boolean not null default false,
  sort int not null default 0
);
create index products_category_idx on products(category_id);

create table option_groups (
  id text primary key,
  category_id text not null references categories(id),
  name text not null,
  kind text not null check (kind in ('single','multi')),
  required boolean not null default false,
  sort int not null default 0
);

create table options (
  id text primary key,
  group_id text not null references option_groups(id) on delete cascade,
  name text not null,
  price_delta_pkr int not null default 0,
  available boolean not null default true,
  sort int not null default 0
);

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','staff','manager','admin','owner')),
  full_name text,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  idempotency_key text not null unique,
  fulfilment text not null check (fulfilment in ('delivery','pickup')),
  payment_method text not null check (payment_method in ('cod','cash_pickup')),
  customer_name text not null,
  phone text not null,
  address text,
  notes text,
  subtotal_pkr int not null,
  delivery_fee_pkr int not null,
  total_pkr int not null,
  status text not null default 'received'
    check (status in ('received','confirmed','preparing','ready','out_for_delivery','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create index orders_user_idx on orders(user_id);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  name_snapshot text not null,
  unit_price_pkr int not null,
  qty int not null check (qty between 1 and 50),
  options_snapshot jsonb not null default '[]'
);
create index order_items_order_idx on order_items(order_id);

create table order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status text not null,
  created_at timestamptz not null default now()
);
create index order_events_order_idx on order_events(order_id);

-- Create a profile row automatically when someone registers.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security: the public can read the menu. Orders are written/read only by the server (service role).
alter table categories enable row level security;
alter table products enable row level security;
alter table option_groups enable row level security;
alter table options enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_events enable row level security;
alter table profiles enable row level security;

create policy "public read categories" on categories for select using (active);
create policy "public read products" on products for select using (true);
create policy "public read option_groups" on option_groups for select using (true);
create policy "public read options" on options for select using (true);
create policy "read own profile" on profiles for select using (auth.uid() = id);

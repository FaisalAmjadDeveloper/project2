-- MY PERFECT COFFEE — core schema (Phase 1-2). Money is stored as integer PKR.
create table categories (
  id text primary key, name text not null, sort int not null default 0, active boolean not null default true
);
create table products (
  id text primary key, category_id text not null references categories(id),
  name text not null, description text not null default '',
  price_pkr int not null check (price_pkr >= 0),
  image text, available boolean not null default true, sample boolean not null default false,
  sort int not null default 0
);
create index on products(category_id);
create table option_groups (
  id text primary key, category_id text not null references categories(id),
  name text not null, kind text not null check (kind in ('single','multi')),
  required boolean not null default false, sort int not null default 0
);
create table options (
  id text primary key, group_id text not null references option_groups(id) on delete cascade,
  name text not null, price_delta_pkr int not null default 0, available boolean not null default true, sort int not null default 0
);
create table orders (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  fulfilment text not null check (fulfilment in ('delivery','pickup')),
  payment_method text not null check (payment_method in ('cod','cash_pickup')),
  customer_name text not null, phone text not null, address text, notes text,
  subtotal_pkr int not null, delivery_fee_pkr int not null, total_pkr int not null,
  status text not null default 'received'
    check (status in ('received','confirmed','preparing','ready','out_for_delivery','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id text not null references products(id),
  name_snapshot text not null, unit_price_pkr int not null, qty int not null check (qty between 1 and 50),
  options_snapshot jsonb not null default '[]'
);
create index on order_items(order_id);
create table order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status text not null, created_at timestamptz not null default now()
);
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','staff','manager','admin','owner')),
  full_name text, created_at timestamptz not null default now()
);

-- RLS: the public may read the active menu. Orders are written/read only by the server (service role).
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

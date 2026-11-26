-- ───────── Types ─────────
create type public.app_role as enum ('owner','cashier');
create type public.order_type as enum ('table','pickup','delivery');
create type public.order_status as enum ('pending','approved','preparing','ready','delivered','rejected');
create type public.payment_method as enum ('cash','card');
create type public.request_status as enum ('pending','approved','rejected');
create type public.loyalty_kind as enum ('order','claim','redemption','adjustment');

-- ───────── Roles ─────────
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid())
$$;
create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'owner')
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_owner() from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;
grant execute on function public.is_staff() to authenticated, service_role;
grant execute on function public.is_owner() to authenticated, service_role;

create policy "Users read own roles, owner reads all" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_owner()));

create table public.staff_invites (
  email text primary key check (email = lower(email)),
  role public.app_role not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.staff_invites to authenticated;
grant all on public.staff_invites to service_role;
alter table public.staff_invites enable row level security;
create policy "Owner reads staff invites" on public.staff_invites for select to authenticated using ((select public.is_owner()));
create policy "Owner adds staff invites" on public.staff_invites for insert to authenticated with check ((select public.is_owner()));
create policy "Owner updates staff invites" on public.staff_invites for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "Owner deletes staff invites" on public.staff_invites for delete to authenticated using ((select public.is_owner()));

-- ───────── Profiles (account display names) ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or staff" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "Insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ───────── Shared trigger ─────────
create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

-- ───────── Menu ─────────
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null check (char_length(name) between 1 and 60),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 400),
  price numeric(10,2) not null check (price >= 0 and price <= 100000),
  image_url text,
  tag text,
  allergens text[] not null default '{}',
  is_available boolean not null default true,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category_id, sort_order);
create table public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 100),
  description text not null default '' check (char_length(description) <= 400),
  image_url text,
  promo_price numeric(10,2) check (promo_price is null or (promo_price >= 0 and promo_price <= 100000)),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 400),
  points_cost int not null check (points_cost > 0 and points_cost <= 1000000),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  number int not null unique check (number > 0 and number < 1000),
  label text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.application_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['categories','products','promotions','rewards','restaurant_tables'] loop
    execute format('grant select on public.%I to anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Public reads active rows" on public.%I for select to anon using (is_active)', t);
    execute format('create policy "Signed-in read active rows, staff read all" on public.%I for select to authenticated using (is_active or (select public.is_staff()))', t);
    execute format('create policy "Owner inserts" on public.%I for insert to authenticated with check ((select public.is_owner()))', t);
    execute format('create policy "Owner updates" on public.%I for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()))', t);
    execute format('create policy "Owner deletes" on public.%I for delete to authenticated using ((select public.is_owner()))', t);
  end loop;
  foreach t in array array['categories','products','promotions','rewards'] loop
    execute format('create trigger touch_%I before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end $$;

grant select on public.application_settings to anon;
grant select, insert, update on public.application_settings to authenticated;
grant all on public.application_settings to service_role;
alter table public.application_settings enable row level security;
create policy "Public reads public settings" on public.application_settings for select to anon using (is_public);
create policy "Signed-in read public settings, owner reads all" on public.application_settings for select to authenticated
  using (is_public or (select public.is_owner()));
create policy "Owner inserts settings" on public.application_settings for insert to authenticated with check ((select public.is_owner()));
create policy "Owner updates settings" on public.application_settings for update to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));

create or replace function public.validate_setting() returns trigger language plpgsql set search_path = public as $$
declare n numeric;
begin
  if new.key in ('tl_per_point','commission_rate','max_claim_amount') then
    if jsonb_typeof(new.value) <> 'number' then raise exception 'INVALID_SETTING'; end if;
    n := (new.value #>> '{}')::numeric;
    if new.key = 'tl_per_point' and (n <= 0 or n > 10000) then raise exception 'INVALID_SETTING'; end if;
    if new.key = 'commission_rate' and (n < 0 or n > 100) then raise exception 'INVALID_SETTING'; end if;
    if new.key = 'max_claim_amount' and (n <= 0 or n > 1000000) then raise exception 'INVALID_SETTING'; end if;
  elsif new.key = 'loyalty_rules' then
    if jsonb_typeof(new.value) <> 'string' or char_length(new.value #>> '{}') > 2000 then raise exception 'INVALID_SETTING'; end if;
  else
    raise exception 'UNKNOWN_SETTING';
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger validate_setting before insert or update on public.application_settings
  for each row execute function public.validate_setting();

-- ───────── Customers ─────────
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique,
  full_name text not null check (char_length(full_name) between 2 and 80),
  phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.customers to authenticated;
grant all on public.customers to service_role;
alter table public.customers enable row level security;
create policy "Customer reads own record, staff read all" on public.customers for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

create table public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  label text not null default 'Ev' check (char_length(label) between 1 and 40),
  address_line text not null check (char_length(address_line) between 5 and 300),
  details text not null default '' check (char_length(details) <= 200),
  created_at timestamptz not null default now()
);
create index customer_addresses_customer_idx on public.customer_addresses (customer_id, created_at desc);
grant select, insert, update, delete on public.customer_addresses to authenticated;
grant all on public.customer_addresses to service_role;
alter table public.customer_addresses enable row level security;
create policy "Read own addresses or staff" on public.customer_addresses for select to authenticated
  using (customer_id in (select id from public.customers where user_id = (select auth.uid())) or (select public.is_staff()));
create policy "Insert own addresses" on public.customer_addresses for insert to authenticated
  with check (customer_id in (select id from public.customers where user_id = (select auth.uid())));
create policy "Update own addresses" on public.customer_addresses for update to authenticated
  using (customer_id in (select id from public.customers where user_id = (select auth.uid())))
  with check (customer_id in (select id from public.customers where user_id = (select auth.uid())));
create policy "Delete own addresses" on public.customer_addresses for delete to authenticated
  using (customer_id in (select id from public.customers where user_id = (select auth.uid())));

-- ───────── Orders ─────────
create sequence public.order_number_seq start 1001;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint not null unique default nextval('public.order_number_seq'),
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_type public.order_type not null,
  table_number int,
  delivery_address text,
  customer_name text not null,
  customer_phone text not null default '',
  payment_method public.payment_method not null default 'cash',
  note text not null default '' check (char_length(note) <= 300),
  subtotal numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  status public.order_status not null default 'pending',
  points_awarded int not null default 0,
  decided_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_customer_idx on public.orders (customer_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);
create index orders_created_idx on public.orders (created_at desc);
grant select on public.orders to authenticated;
grant all on public.orders to service_role;
grant usage on sequence public.order_number_seq to service_role;
alter table public.orders enable row level security;
create policy "Read own orders or staff" on public.orders for select to authenticated
  using (customer_id in (select id from public.customers where user_id = (select auth.uid())) or (select public.is_staff()));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity between 1 and 50),
  line_total numeric(10,2) not null,
  unique (order_id, product_id)
);
create index order_items_product_idx on public.order_items (product_id);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "Read items of visible orders" on public.order_items for select to authenticated
  using (order_id in (select id from public.orders));

-- ───────── Loyalty ─────────
create table public.loyalty_accounts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null unique references public.customers(id) on delete cascade,
  balance int not null default 0 check (balance >= 0),
  lifetime_points int not null default 0 check (lifetime_points >= 0),
  updated_at timestamptz not null default now()
);
create table public.point_claim_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  amount numeric(10,2) not null check (amount > 0),
  expected_points int not null check (expected_points >= 0),
  status public.request_status not null default 'pending',
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index point_claims_one_pending on public.point_claim_requests (customer_id) where status = 'pending';
create index point_claims_status_idx on public.point_claim_requests (status, created_at desc);
create index point_claims_customer_idx on public.point_claim_requests (customer_id, created_at desc);
create table public.reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  reward_id uuid references public.rewards(id) on delete set null,
  reward_name text not null,
  points_cost int not null check (points_cost > 0),
  status public.request_status not null default 'pending',
  decided_by uuid,
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index redemptions_one_pending on public.reward_redemptions (customer_id) where status = 'pending';
create index redemptions_status_idx on public.reward_redemptions (status, created_at desc);
create index redemptions_customer_idx on public.reward_redemptions (customer_id, created_at desc);
create index redemptions_reward_idx on public.reward_redemptions (reward_id);
create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  kind public.loyalty_kind not null,
  points int not null check (points <> 0),
  balance_after int not null check (balance_after >= 0),
  order_id uuid unique references public.orders(id) on delete restrict,
  claim_id uuid unique references public.point_claim_requests(id) on delete restrict,
  redemption_id uuid unique references public.reward_redemptions(id) on delete restrict,
  note text not null default '',
  created_by uuid,
  created_at timestamptz not null default now()
);
create index loyalty_tx_customer_idx on public.loyalty_transactions (customer_id, created_at desc);
create index loyalty_tx_created_idx on public.loyalty_transactions (created_at desc);

do $$
declare t text;
begin
  foreach t in array array['loyalty_accounts','point_claim_requests','reward_redemptions','loyalty_transactions'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Read own rows or staff" on public.%I for select to authenticated using (customer_id in (select id from public.customers where user_id = (select auth.uid())) or (select public.is_staff()))', t);
  end loop;
end $$;

-- ───────── Protected operations ─────────
create or replace function public.points_for_amount(_amount numeric)
returns int language sql stable security definer set search_path = public as $$
  select greatest(0, floor(_amount / coalesce((select (value #>> '{}')::numeric from public.application_settings where key = 'tl_per_point'), 10)))::int
$$;

-- Internal: the only place that changes a balance. Always writes a history row.
create or replace function public._apply_points(_customer_id uuid, _points int, _kind public.loyalty_kind,
  _order_id uuid, _claim_id uuid, _redemption_id uuid, _note text)
returns int language plpgsql security definer set search_path = public as $$
declare _bal int;
begin
  if _points = 0 then return null; end if;
  insert into public.loyalty_accounts (customer_id) values (_customer_id) on conflict (customer_id) do nothing;
  select balance into _bal from public.loyalty_accounts where customer_id = _customer_id for update;
  if _bal + _points < 0 then raise exception 'INSUFFICIENT_POINTS'; end if;
  _bal := _bal + _points;
  insert into public.loyalty_transactions (customer_id, kind, points, balance_after, order_id, claim_id, redemption_id, note, created_by)
    values (_customer_id, _kind, _points, _bal, _order_id, _claim_id, _redemption_id, coalesce(_note,''), auth.uid());
  update public.loyalty_accounts
    set balance = _bal, lifetime_points = lifetime_points + greatest(_points, 0), updated_at = now()
    where customer_id = _customer_id;
  return _bal;
end $$;
revoke execute on function public._apply_points(uuid, int, public.loyalty_kind, uuid, uuid, uuid, text) from public, anon, authenticated;

create or replace function public.register_customer(_full_name text)
returns public.customers language plpgsql security definer set search_path = public as $$
declare _c public.customers; _phone text; _name text := btrim(coalesce(_full_name,''));
begin
  if auth.uid() is null then raise exception 'UNAUTHORIZED'; end if;
  if char_length(_name) < 2 or char_length(_name) > 80 then raise exception 'INVALID_NAME'; end if;
  select coalesce(phone, '') into _phone from auth.users where id = auth.uid();
  insert into public.customers (user_id, full_name, phone) values (auth.uid(), _name, coalesce(_phone,''))
    on conflict (user_id) do update set full_name = excluded.full_name, phone = excluded.phone, updated_at = now()
    returning * into _c;
  insert into public.loyalty_accounts (customer_id) values (_c.id) on conflict (customer_id) do nothing;
  insert into public.profiles (id, full_name) values (auth.uid(), _name)
    on conflict (id) do update set full_name = excluded.full_name, updated_at = now();
  return _c;
end $$;

create or replace function public.place_order(_order_type public.order_type, _items jsonb,
  _table_number int default null, _address_id uuid default null,
  _payment_method public.payment_method default 'cash', _note text default '')
returns uuid language plpgsql security definer set search_path = public as $$
declare _c public.customers; _order_id uuid; _addr text; _total numeric(10,2); _it record; _n int;
begin
  select * into _c from public.customers where user_id = auth.uid();
  if not found then raise exception 'CUSTOMER_REQUIRED'; end if;
  if _items is null or jsonb_typeof(_items) <> 'array' or jsonb_array_length(_items) = 0 or jsonb_array_length(_items) > 60 then
    raise exception 'EMPTY_CART';
  end if;
  if (select count(*) from public.orders where customer_id = _c.id and status = 'pending') >= 5 then
    raise exception 'TOO_MANY_PENDING';
  end if;
  if _order_type = 'table' then
    if _table_number is null or not exists (select 1 from public.restaurant_tables where number = _table_number and is_active) then
      raise exception 'INVALID_TABLE';
    end if;
  else
    _table_number := null;
  end if;
  if _order_type = 'delivery' then
    select address_line || case when details <> '' then ' — ' || details else '' end into _addr
      from public.customer_addresses where id = _address_id and customer_id = _c.id;
    if _addr is null then raise exception 'ADDRESS_REQUIRED'; end if;
  end if;
  insert into public.orders (customer_id, order_type, table_number, delivery_address, customer_name, customer_phone, payment_method, note)
    values (_c.id, _order_type, _table_number, _addr, _c.full_name, _c.phone, _payment_method, left(btrim(coalesce(_note,'')), 300))
    returning id into _order_id;
  for _it in
    select (e->>'product_id')::uuid as pid, sum((e->>'quantity')::int)::int as qty
    from jsonb_array_elements(_items) e group by 1
  loop
    if _it.qty is null or _it.qty < 1 or _it.qty > 50 then raise exception 'INVALID_QUANTITY'; end if;
    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
      select _order_id, p.id, p.name, p.price, _it.qty, p.price * _it.qty
      from public.products p join public.categories c on c.id = p.category_id
      where p.id = _it.pid and p.is_active and p.is_available and c.is_active;
    get diagnostics _n = row_count;
    if _n = 0 then raise exception 'PRODUCT_UNAVAILABLE'; end if;
  end loop;
  select sum(line_total) into _total from public.order_items where order_id = _order_id;
  update public.orders set subtotal = _total, total = _total where id = _order_id;
  return _order_id;
end $$;

create or replace function public.set_order_status(_order_id uuid, _status public.order_status)
returns public.orders language plpgsql security definer set search_path = public as $$
declare _o public.orders; _pts int := 0;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  select * into _o from public.orders where id = _order_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if not (
       (_o.status = 'pending'   and _status in ('approved','rejected'))
    or (_o.status = 'approved'  and _status in ('preparing','ready','delivered','rejected'))
    or (_o.status = 'preparing' and _status in ('ready','delivered'))
    or (_o.status = 'ready'     and _status = 'delivered')
  ) then raise exception 'INVALID_TRANSITION'; end if;
  if _status = 'delivered' then
    _pts := public.points_for_amount(_o.total);
    if _pts > 0 then
      perform public._apply_points(_o.customer_id, _pts, 'order', _o.id, null, null, 'Sipariş #' || _o.order_number);
    end if;
  end if;
  update public.orders set status = _status, points_awarded = _pts, decided_by = auth.uid(), updated_at = now()
    where id = _order_id returning * into _o;
  return _o;
end $$;

create or replace function public.request_point_claim(_amount numeric)
returns public.point_claim_requests language plpgsql security definer set search_path = public as $$
declare _c public.customers; _r public.point_claim_requests; _max numeric;
begin
  select * into _c from public.customers where user_id = auth.uid();
  if not found then raise exception 'CUSTOMER_REQUIRED'; end if;
  select coalesce((select (value #>> '{}')::numeric from public.application_settings where key = 'max_claim_amount'), 5000) into _max;
  if _amount is null or _amount <= 0 or _amount > _max then raise exception 'INVALID_AMOUNT'; end if;
  if exists (select 1 from public.point_claim_requests where customer_id = _c.id and status = 'pending') then
    raise exception 'CLAIM_PENDING';
  end if;
  insert into public.point_claim_requests (customer_id, amount, expected_points)
    values (_c.id, round(_amount, 2), public.points_for_amount(_amount)) returning * into _r;
  return _r;
end $$;

create or replace function public.decide_point_claim(_claim_id uuid, _approve boolean)
returns public.point_claim_requests language plpgsql security definer set search_path = public as $$
declare _r public.point_claim_requests;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  select * into _r from public.point_claim_requests where id = _claim_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if _r.status <> 'pending' then raise exception 'ALREADY_DECIDED'; end if;
  if _approve and _r.expected_points > 0 then
    perform public._apply_points(_r.customer_id, _r.expected_points, 'claim', null, _r.id, null, 'Kasa alışverişi');
  end if;
  update public.point_claim_requests
    set status = case when _approve then 'approved' else 'rejected' end::public.request_status, decided_by = auth.uid(), decided_at = now()
    where id = _claim_id returning * into _r;
  return _r;
end $$;

create or replace function public.request_reward(_reward_id uuid)
returns public.reward_redemptions language plpgsql security definer set search_path = public as $$
declare _c public.customers; _w public.rewards; _r public.reward_redemptions; _bal int;
begin
  select * into _c from public.customers where user_id = auth.uid();
  if not found then raise exception 'CUSTOMER_REQUIRED'; end if;
  select * into _w from public.rewards where id = _reward_id and is_active;
  if not found then raise exception 'REWARD_UNAVAILABLE'; end if;
  select coalesce((select balance from public.loyalty_accounts where customer_id = _c.id), 0) into _bal;
  if _bal < _w.points_cost then raise exception 'INSUFFICIENT_POINTS'; end if;
  if exists (select 1 from public.reward_redemptions where customer_id = _c.id and status = 'pending') then
    raise exception 'REDEMPTION_PENDING';
  end if;
  insert into public.reward_redemptions (customer_id, reward_id, reward_name, points_cost)
    values (_c.id, _w.id, _w.name, _w.points_cost) returning * into _r;
  return _r;
end $$;

create or replace function public.decide_redemption(_redemption_id uuid, _approve boolean)
returns public.reward_redemptions language plpgsql security definer set search_path = public as $$
declare _r public.reward_redemptions;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  select * into _r from public.reward_redemptions where id = _redemption_id for update;
  if not found then raise exception 'NOT_FOUND'; end if;
  if _r.status <> 'pending' then raise exception 'ALREADY_DECIDED'; end if;
  if _approve then
    perform public._apply_points(_r.customer_id, -_r.points_cost, 'redemption', null, null, _r.id, 'Ödül: ' || _r.reward_name);
  end if;
  update public.reward_redemptions
    set status = case when _approve then 'approved' else 'rejected' end::public.request_status, decided_by = auth.uid(), decided_at = now()
    where id = _redemption_id returning * into _r;
  return _r;
end $$;

-- Staff redeems a reward for a customer at the counter (created and approved in one step).
create or replace function public.redeem_reward_for_customer(_customer_id uuid, _reward_id uuid)
returns public.reward_redemptions language plpgsql security definer set search_path = public as $$
declare _w public.rewards; _r public.reward_redemptions;
begin
  if not public.is_staff() then raise exception 'FORBIDDEN'; end if;
  select * into _w from public.rewards where id = _reward_id and is_active;
  if not found then raise exception 'REWARD_UNAVAILABLE'; end if;
  if not exists (select 1 from public.customers where id = _customer_id) then raise exception 'NOT_FOUND'; end if;
  if exists (select 1 from public.reward_redemptions where customer_id = _customer_id and status = 'pending') then
    raise exception 'REDEMPTION_PENDING';
  end if;
  insert into public.reward_redemptions (customer_id, reward_id, reward_name, points_cost, status, decided_by, decided_at)
    values (_customer_id, _w.id, _w.name, _w.points_cost, 'approved', auth.uid(), now()) returning * into _r;
  perform public._apply_points(_customer_id, -_w.points_cost, 'redemption', null, null, _r.id, 'Ödül: ' || _w.name);
  return _r;
end $$;

create or replace function public.claim_staff_role()
returns text language plpgsql security definer set search_path = public as $$
declare _email text; _role public.app_role;
begin
  if auth.uid() is null then return null; end if;
  select lower(email) into _email from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if _email is not null then
    select role into _role from public.staff_invites where email = _email;
    if found then
      insert into public.user_roles (user_id, role) values (auth.uid(), _role) on conflict (user_id, role) do nothing;
    end if;
  end if;
  return (select role::text from public.user_roles where user_id = auth.uid() order by role limit 1);
end $$;

create or replace function public.remove_staff(_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
  if lower(_email) = (select lower(email) from auth.users where id = auth.uid()) then raise exception 'CANNOT_REMOVE_SELF'; end if;
  delete from public.user_roles where user_id in (select id from auth.users where lower(email) = lower(_email));
  delete from public.staff_invites where email = lower(_email);
end $$;

create or replace function public.owner_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare _start timestamptz := date_trunc('day', now() at time zone 'Europe/Istanbul') at time zone 'Europe/Istanbul';
  _rate numeric; _rev numeric; _direct_rev numeric;
begin
  if not public.is_owner() then raise exception 'FORBIDDEN'; end if;
  select coalesce((select (value #>> '{}')::numeric from public.application_settings where key = 'commission_rate'), 35) into _rate;
  select coalesce(sum(total), 0) into _rev from public.orders where status = 'delivered' and created_at >= _start;
  select coalesce(sum(total), 0) into _direct_rev from public.orders where status = 'delivered';
  return jsonb_build_object(
    'customers', (select count(*) from public.customers),
    'points_today', (select coalesce(sum(points), 0) from public.loyalty_transactions where points > 0 and created_at >= _start),
    'orders_today', (select count(*) from public.orders where created_at >= _start),
    'revenue_today', _rev,
    'direct_orders', (select count(*) from public.orders where status = 'delivered'),
    'direct_revenue', _direct_rev,
    'commission_rate', _rate,
    'estimated_savings', round(_direct_rev * _rate / 100, 2)
  );
end $$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.points_for_amount(numeric)',
    'public.register_customer(text)',
    'public.place_order(public.order_type, jsonb, int, uuid, public.payment_method, text)',
    'public.set_order_status(uuid, public.order_status)',
    'public.request_point_claim(numeric)',
    'public.decide_point_claim(uuid, boolean)',
    'public.request_reward(uuid)',
    'public.decide_redemption(uuid, boolean)',
    'public.redeem_reward_for_customer(uuid, uuid)',
    'public.claim_staff_role()',
    'public.remove_staff(text)',
    'public.owner_stats()'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end $$;

-- ───────── Live updates ─────────
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.point_claim_requests;
alter publication supabase_realtime add table public.reward_redemptions;
alter publication supabase_realtime add table public.loyalty_transactions;

-- ───────── Demo data (sample values to replace from the owner panel) ─────────
insert into public.application_settings (key, value, is_public) values
  ('tl_per_point', '10', true),
  ('max_claim_amount', '5000', true),
  ('loyalty_rules', '"Her 10 ₺ harcamaya 1 puan. Puanlar sipariş teslim edildiğinde veya kasada onaylandığında eklenir."', true),
  ('commission_rate', '35', false);

insert into public.restaurant_tables (number) select generate_series(1, 12);

insert into public.categories (slug, name, sort_order) values
  ('yemekler', 'Yemekler', 1), ('corbalar', 'Çorbalar', 2), ('yan-urunler', 'Yan Ürünler', 3),
  ('tatlilar', 'Tatlılar', 4), ('icecekler', 'İçecekler', 5);

insert into public.products (category_id, name, description, price, image_url, tag, allergens, sort_order)
select c.id, v.name, v.description, v.price, v.image_url, v.tag, v.allergens, v.sort_order
from (values
  ('yemekler','Karışık Tabak','Tavuk, et, nohut, pilav ve salata — doyurucu tabak.',230,'/images/karisik-tabak.webp','Şefin önerisi',array['Süt'],1),
  ('yemekler','Tavuk Sote Menü','Tavuk sote, tereyağlı pilav, çorba ve ayran bir arada.',220,'/images/tavuk-sote-menu.webp','Menü',array['Süt'],2),
  ('yemekler','Tavuk Çökertme','Çıtır patates üstünde soslu tavuk, yanında pul biberli yoğurt.',220,'/images/tavuk-cokertme.webp',null,array['Süt'],3),
  ('yemekler','Kremalı Tavuk','Kremalı soslu tavuk, çıtır patates ve kızarmış lavaş.',210,'/images/kremali-tavuk.webp',null,array['Süt','Gluten'],4),
  ('yemekler','Soya Soslu Tavuk','Wok usulü soya soslu tavuk, mısır ve domates.',200,'/images/soya-soslu-tavuk.webp',null,array['Soya','Gluten'],5),
  ('yemekler','Soslu Tavuk Pilav','Mısır ve biberle pişen soslu tavuk, tereyağlı pilav.',190,'/images/soslu-tavuk.webp',null,array['Süt'],6),
  ('yemekler','Et Sote','Biberle sotelenmiş dana et, pilav ve salatalık.',260,'/images/et-sote.webp',null,array['Süt'],7),
  ('yemekler','Tavuk Izgara','Izgara tavuk göğsü ve tereyağlı pilav.',210,'/images/tavuk-izgara.webp',null,array['Süt'],8),
  ('yemekler','Izgara Tavuk Menü','Izgara tavuk göğsü, kuskus, patates kızartması ve sarımsaklı ekmek.',240,'/images/izgara-tavuk-menu.webp',null,array['Gluten'],9),
  ('yemekler','Ton Balıklı Bowl','Pilav, ton balığı, mısır, fasulye, havuç ve turşu.',220,'/images/ton-balikli-bowl.webp',null,array['Balık'],10),
  ('corbalar','Mercimek Çorbası','Kırmızı mercimek, tereyağlı pul biber, limon.',70,'/images/mercimek.webp',null,array['Süt'],1),
  ('corbalar','Ezogelin Çorbası','Bulgur, mercimek ve nane ile geleneksel tarif.',75,'/images/ezogelin.webp',null,array['Gluten'],2),
  ('corbalar','Yayla Çorbası','Yoğurt, pirinç ve tereyağında kızdırılmış nane.',70,'/images/yayla.webp',null,array['Süt','Yumurta'],3),
  ('corbalar','Tavuk Suyu Çorbası','Didiklenmiş tavuk, şehriye, limon ve karabiber.',75,'/images/tavuk-suyu.webp',null,array['Gluten'],4),
  ('yan-urunler','Cacık','Süzme yoğurt, salatalık, nane ve zeytinyağı.',50,'/images/cacik.webp',null,array['Süt'],1),
  ('yan-urunler','Közlenmiş Biber','Odun ateşinde közlenmiş sivri biber.',45,'/images/kozbiber.webp',null,array[]::text[],2),
  ('yan-urunler','Turşu','Ev yapımı karışık turşu.',35,'/images/tursu.webp',null,array[]::text[],3),
  ('yan-urunler','Mevsim Salata','Taze yeşillik, domates, salatalık, nar ekşisi.',70,'/images/salata.webp',null,array[]::text[],4),
  ('tatlilar','Sütlaç','Toprak kapta fırın sütlaç ve tarçın.',90,'/images/sutlac.webp',null,array['Süt'],1),
  ('tatlilar','Kazandibi','Karamelize tabanlı, ipeksi sütlü tatlı.',95,'/images/kazandibi.webp',null,array['Süt'],2),
  ('tatlilar','Künefe','Sıcak servis, uzayan peynir ve Antep fıstığı.',140,'/images/kunefe.webp','Sıcak',array['Süt','Gluten','Kuruyemiş'],3),
  ('icecekler','Ayran','Soğuk, köpüklü ayran — bardakta ya da kapalı kapta.',30,'/images/ayran-bardak.webp',null,array['Süt'],1),
  ('icecekler','Su','50 cl pet şişe.',15,'/images/su.webp',null,array[]::text[],2),
  ('icecekler','Coca-Cola','33 cl kutu, buz gibi.',55,'/images/coca-cola.webp',null,array[]::text[],3),
  ('icecekler','Fanta','Portakallı gazoz, 33 cl kutu.',55,'/images/fanta.webp',null,array[]::text[],4),
  ('icecekler','Sprite','Limon aromalı gazoz, 33 cl kutu.',55,'/images/sprite.webp',null,array[]::text[],5),
  ('icecekler','Şalgam','Acılı ya da acısız, buz gibi.',35,'/images/salgam.webp',null,array[]::text[],6),
  ('icecekler','Maden Suyu','Doğal mineralli soda, 20 cl şişe.',25,'/images/maden-suyu.webp',null,array[]::text[],7),
  ('icecekler','Limonata','Ev yapımı, taze nane ve limonla.',60,'/images/limonata.webp',null,array[]::text[],8),
  ('icecekler','Çay','İnce belli bardakta demli çay.',20,'/images/cay.webp',null,array[]::text[],9),
  ('icecekler','Türk Kahvesi','Lokum ve su eşliğinde.',55,'/images/turk-kahvesi.webp',null,array[]::text[],10)
) as v(slug, name, description, price, image_url, tag, allergens, sort_order)
join public.categories c on c.slug = v.slug;

insert into public.promotions (title, description, image_url, promo_price, sort_order) values
  ('Tavuk Sote Menü + Ayran', 'Tavuk sote, tereyağlı pilav, çorba ve ayran — bugüne özel fiyat.', '/images/tavuk-sote-menu.webp', 220, 1),
  ('Öğrenci Menüsü: Soslu Tavuk Pilav + Ayran', 'Öğrenci kimliğini göster, menüyü indirimli al.', '/images/soslu-tavuk.webp', 190, 2);

insert into public.rewards (name, description, points_cost, sort_order) values
  ('Ücretsiz Ayran', 'Bir bardak soğuk ayran bizden.', 30, 1),
  ('Ücretsiz Soslu Tavuk Pilav', 'Bir porsiyon soslu tavuk pilav hediye.', 100, 2);
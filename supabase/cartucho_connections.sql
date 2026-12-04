create table if not exists public.cartucho_connections (
  user_id uuid primary key references auth.users(id) on delete cascade,
  token_hash text not null unique,
  device_name text,
  connected_at timestamptz not null default now(),
  last_synced_at timestamptz,
  game_count integer not null default 0
);

alter table public.cartucho_connections enable row level security;

create policy "Users can view own cartucho connection"
  on public.cartucho_connections for select
  using (auth.uid() = user_id);

create policy "Users can delete own cartucho connection"
  on public.cartucho_connections for delete
  using (auth.uid() = user_id);

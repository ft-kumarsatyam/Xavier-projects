-- Teams
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- Memberships
create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  user_id uuid not null,
  role text not null check (role in ('admin','member','sdr','viewer')),
  created_at timestamptz default now()
);

-- SDR mapping (per team)
create table if not exists public.sdr_mappings (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  lead_email text,
  lead_domain text,
  slack_user_id text,
  created_at timestamptz default now()
);

-- Campaign configs (per team)
create table if not exists public.campaign_configs (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  instantly_campaign_ids text[],
  slack_channel text,
  sheet_id text,
  notion_db_id text,
  created_at timestamptz default now()
);

-- Metrics / log table (per team)
create table if not exists public.metrics_log (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  category text,
  campaign_name text,
  lead_email text,
  payload jsonb,
  timestamp timestamptz default now()
);

-- RLS
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.sdr_mappings enable row level security;
alter table public.campaign_configs enable row level security;
alter table public.metrics_log enable row level security;

-- Policies: membership required
create policy if not exists "teams view" on public.teams
  for select using (exists (select 1 from public.team_members m where m.team_id = id and m.user_id = auth.uid()));

create policy if not exists "team_members self" on public.team_members
  for select using (user_id = auth.uid());

create policy if not exists "sdr_mappings team scope" on public.sdr_mappings
  for select using (exists (select 1 from public.team_members m where m.team_id = team_id and m.user_id = auth.uid()));

create policy if not exists "campaign_configs team scope" on public.campaign_configs
  for select using (exists (select 1 from public.team_members m where m.team_id = team_id and m.user_id = auth.uid()));

create policy if not exists "metrics_log team scope" on public.metrics_log
  for select using (exists (select 1 from public.team_members m where m.team_id = team_id and m.user_id = auth.uid()));

-- Writes: admin only for configs
create policy if not exists "campaign_configs admin write" on public.campaign_configs
  for insert with check (exists (select 1 from public.team_members m where m.team_id = campaign_configs.team_id and m.user_id = auth.uid() and m.role = 'admin'));
create policy if not exists "campaign_configs admin update" on public.campaign_configs
  for update using (exists (select 1 from public.team_members m where m.team_id = campaign_configs.team_id and m.user_id = auth.uid() and m.role = 'admin'));

-- SDRs can write metrics
create policy if not exists "metrics_log write members" on public.metrics_log
  for insert with check (exists (select 1 from public.team_members m where m.team_id = metrics_log.team_id and m.user_id = auth.uid()));


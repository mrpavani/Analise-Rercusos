-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Projects Table (Groups everything)
create table public.projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users(id) not null,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for Projects
alter table public.projects enable row level security;

create policy "Users can view their own projects"
  on public.projects for select
  using (auth.uid() = user_id);

create policy "Users can insert their own projects"
  on public.projects for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own projects"
  on public.projects for update
  using (auth.uid() = user_id);

create policy "Users can delete their own projects"
  on public.projects for delete
  using (auth.uid() = user_id);


-- Pricing Configs Table
create table public.pricing_configs (
  project_id uuid references public.projects(id) on delete cascade primary key,
  tax_rate numeric not null default 14.25,
  admin_overhead numeric not null default 10,
  target_margin numeric not null default 20,
  monthly_hours numeric not null default 168
);

-- RLS for Pricing Configs
alter table public.pricing_configs enable row level security;

create policy "Users can view configs of their projects"
  on public.pricing_configs for select
  using (exists (
    select 1 from public.projects
    where projects.id = pricing_configs.project_id
    and projects.user_id = auth.uid()
  ));

create policy "Users can insert configs for their projects"
  on public.pricing_configs for insert
  with check (exists (
    select 1 from public.projects
    where projects.id = pricing_configs.project_id
    and projects.user_id = auth.uid()
  ));

create policy "Users can update configs of their projects"
  on public.pricing_configs for update
  using (exists (
    select 1 from public.projects
    where projects.id = pricing_configs.project_id
    and projects.user_id = auth.uid()
  ));


-- Role Definitions Table
create table public.role_definitions (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  name text not null,
  type text not null,
  default_seniority text not null
);

-- RLS for Role Definitions
alter table public.role_definitions enable row level security;

create policy "Users can manage roles of their projects"
  on public.role_definitions for all
  using (exists (
    select 1 from public.projects
    where projects.id = role_definitions.project_id
    and projects.user_id = auth.uid()
  ));


-- Squad Members Table
create table public.squad_members (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  role text not null,
  specialty text not null,
  seniority text not null,
  contract_type text not null,
  base_rate numeric not null,
  allocation numeric not null,
  squad_id text -- keeping this as text for now to match frontend if not relationed
);

-- RLS for Squad Members
alter table public.squad_members enable row level security;

create policy "Users can manage squad members of their projects"
  on public.squad_members for all
  using (exists (
    select 1 from public.projects
    where projects.id = squad_members.project_id
    and projects.user_id = auth.uid()
  ));


-- Allocation Items Table
create table public.allocation_items (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references public.projects(id) on delete cascade not null,
  name text not null,
  role text not null,
  specialty text not null,
  seniority text not null,
  monthly_cost numeric not null,
  monthly_price numeric not null
);

-- RLS for Allocation Items
alter table public.allocation_items enable row level security;

create policy "Users can manage allocation items of their projects"
  on public.allocation_items for all
  using (exists (
    select 1 from public.projects
    where projects.id = allocation_items.project_id
    and projects.user_id = auth.uid()
  ));

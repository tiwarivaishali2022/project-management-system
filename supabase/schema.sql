-- Run once in the Supabase SQL editor. Safe to re-run.
-- Every row belongs to the signed-in user (owner_id) and row-level security
-- lets users see and change only their own rows. The browser/anon key can
-- therefore never read another user's data.

create table if not exists members (
  id text primary key,
  name text not null check (char_length(name) between 1 and 32),
  email text not null check (char_length(email) <= 100),
  role text not null check (char_length(role) between 1 and 50),
  color text not null,
  created_at timestamptz not null default now()
);
create table if not exists projects (
  id text primary key,
  name text not null check (char_length(name) between 1 and 50),
  description text not null default '' check (char_length(description) <= 250),
  status text not null check (status in ('planning','active','on_hold','completed')),
  priority text not null check (priority in ('low','medium','high','urgent')),
  start_date date not null,
  due_date date not null,
  created_at timestamptz not null default now()
);
create table if not exists project_members (
  project_id text not null references projects(id) on delete cascade,
  member_id text not null references members(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (project_id, member_id)
);
create table if not exists tasks (
  id text primary key,
  project_id text not null references projects(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 50),
  description text not null default '' check (char_length(description) <= 250),
  status text not null check (status in ('todo','in_progress','review','done')),
  priority text not null check (priority in ('low','medium','high','urgent')),
  due_date date not null,
  assignee_id text references members(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Ownership column on every table (defaults to the signed-in user)
alter table members add column if not exists owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table projects add column if not exists owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table project_members add column if not exists owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade;
alter table tasks add column if not exists owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade;

-- Emails are unique per user, not across the whole table
drop index if exists members_email_key;
create unique index if not exists members_owner_email_key on members (owner_id, lower(email));

-- Settings become one row per user (replaces the old single shared row)
drop table if exists settings;
create table settings (
  owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  user_name text not null default '' check (char_length(user_name) <= 32),
  user_email text not null default '' check (char_length(user_email) <= 100),
  theme text not null default 'light' check (theme in ('light','dark'))
);

alter table members enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table tasks enable row level security;
alter table settings enable row level security;

do $$
declare t text;
begin
  foreach t in array array['members','projects','project_members','tasks','settings'] loop
    execute format('drop policy if exists "%1$s_owner" on %1$s', t);
    execute format(
      'create policy "%1$s_owner" on %1$s for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid())',
      t);
  end loop;
end $$;

-- Let signed-in users use the tables (row-level security above still limits them to their own rows).
-- The anon role gets nothing, so signed-out visitors can never touch the data.
grant usage on schema public to authenticated;
grant select, insert, update, delete on members, projects, project_members, tasks, settings to authenticated;

-- Make the new tables visible to the API immediately
notify pgrst, 'reload schema';

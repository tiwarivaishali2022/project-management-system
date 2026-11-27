-- Run this once in the Supabase SQL editor.
-- RLS is enabled with no policies: the anon key can read/write nothing.
-- The app talks to these tables only from server route handlers using the service role key.

create table if not exists members (
  id text primary key,
  name text not null check (char_length(name) between 1 and 32),
  email text not null check (char_length(email) <= 100),
  role text not null check (char_length(role) between 1 and 50),
  color text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists members_email_key on members (lower(email));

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

create table if not exists settings (
  id int primary key check (id = 1),
  user_name text not null default '' check (char_length(user_name) <= 32),
  user_email text not null default '' check (char_length(user_email) <= 100),
  theme text not null default 'light' check (theme in ('light','dark'))
);
insert into settings (id) values (1) on conflict do nothing;

alter table members enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table tasks enable row level security;
alter table settings enable row level security;

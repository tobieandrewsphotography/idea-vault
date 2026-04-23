create table ideas (
  id uuid primary key default gen_random_uuid(),
  title text,
  content text not null,
  category text not null default 'general' check (category in ('idea','goal','learning','client','general')),
  pinned boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  idea_id uuid references ideas(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  created_at timestamptz default now()
);

create index idx_ideas_category on ideas(category);
create index idx_ideas_created_at on ideas(created_at desc);
create index idx_messages_idea_id on messages(idea_id);

alter table ideas enable row level security;
alter table messages enable row level security;

create policy "Allow all" on ideas for all using (true) with check (true);
create policy "Allow all" on messages for all using (true) with check (true);

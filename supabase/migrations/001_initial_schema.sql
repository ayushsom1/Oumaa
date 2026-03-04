-- Enable pgvector extension
create extension if not exists vector;

-- =============================================
-- USERS (Extended from Supabase Auth)
-- =============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  display_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Auto-create profile on signup
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- SUBSCRIPTIONS
-- =============================================
create type room_type as enum ('me', 'us', 'coach');
create type subscription_status as enum ('active', 'cancelled', 'expired', 'paused', 'trial');

create table subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  room_type room_type not null,
  price_cents int not null,
  billing_interval text default 'monthly',
  stripe_price_id text,
  features jsonb default '{}',
  is_active boolean default true,
  created_at timestamptz default now()
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  plan_id uuid references subscription_plans(id) not null,
  stripe_subscription_id text,
  stripe_customer_id text,
  status subscription_status default 'active',
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  cancelled_at timestamptz,
  created_at timestamptz default now()
);

create index idx_subscriptions_user on subscriptions(user_id, status);

-- =============================================
-- ROOMS
-- =============================================
create type room_status as enum ('active', 'archived', 'suspended');
create type member_role as enum ('owner', 'admin', 'member', 'coach');

create table rooms (
  id uuid primary key default gen_random_uuid(),
  type room_type not null,
  name text,
  description text,
  created_by uuid references public.profiles(id) not null,
  status room_status default 'active',
  settings jsonb default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table room_members (
  room_id uuid references rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role member_role default 'member',
  joined_at timestamptz default now(),
  primary key (room_id, user_id)
);

create table room_invitations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade not null,
  invited_by uuid references public.profiles(id) not null,
  invited_email text not null,
  token text unique not null,
  status text default 'pending',
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- =============================================
-- MESSAGES
-- =============================================
create table messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) on delete cascade not null,
  user_id uuid references public.profiles(id),
  content text not null,
  is_ai_response boolean default false,
  ai_model_used text,
  ai_tokens_used int,
  response_time_ms int,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index idx_messages_room on messages(room_id, created_at desc);

-- Enable realtime for messages (Us/Coach rooms)
alter publication supabase_realtime add table messages;

-- =============================================
-- KNOWLEDGE BASE (pgvector)
-- =============================================
create table knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source_type text not null,
  source_url text,
  file_path text,
  chunk_count int default 0,
  status text default 'processing',
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

create table knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references knowledge_documents(id) on delete cascade,
  content text not null,
  embedding vector(1536),
  chunk_index int,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

create index idx_chunks_embedding on knowledge_chunks
using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- =============================================
-- SYSTEM PROMPT
-- =============================================
create table system_prompts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  prompt_text text not null,
  is_active boolean default false,
  version int default 1,
  created_at timestamptz default now()
);

-- =============================================
-- COACHES
-- =============================================
create table coaches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) unique not null,
  specializations text[],
  bio text,
  is_available boolean default true,
  max_concurrent_sessions int default 5,
  created_at timestamptz default now()
);

create table coach_assignments (
  id uuid primary key default gen_random_uuid(),
  room_id uuid references rooms(id) unique not null,
  coach_id uuid references coaches(id) not null,
  assigned_at timestamptz default now(),
  ended_at timestamptz
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================
alter table profiles enable row level security;
alter table subscriptions enable row level security;
alter table rooms enable row level security;
alter table room_members enable row level security;
alter table messages enable row level security;
alter table room_invitations enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Users can view own subscriptions" on subscriptions
  for select using (auth.uid() = user_id);

create policy "Users can view their rooms" on rooms
  for select using (
    exists (select 1 from room_members where room_id = rooms.id and user_id = auth.uid())
  );
create policy "Users can create rooms" on rooms
  for insert with check (auth.uid() = created_by);

create policy "View room members" on room_members
  for select using (
    exists (select 1 from room_members rm where rm.room_id = room_members.room_id and rm.user_id = auth.uid())
  );

create policy "Members can insert messages" on messages
  for insert with check (
    exists (select 1 from room_members where room_id = messages.room_id and user_id = auth.uid())
  );

-- =============================================
-- SEED DATA
-- =============================================
insert into subscription_plans (name, room_type, price_cents) values
  ('Me Room Monthly', 'me', 999),
  ('Us Room Monthly', 'us', 1999),
  ('Coach Room Monthly', 'coach', 4999);

insert into system_prompts (name, prompt_text, is_active) values
  ('Default', 'You are a helpful assistant. Only answer questions based on the provided knowledge base context. If you cannot find relevant information in the context, say so honestly.', true);

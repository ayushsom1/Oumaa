# CLAUDE.md - Multi-Room AI Chat Application

## Project Overview

A subscription-based chat application with three distinct room types, RAG-powered AI, and real-time messaging. Built with FastAPI (Python) backend and Next.js frontend, using **Supabase** for database, auth, real-time, and vector search (pgvector).

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js 14)                        │
│         React + TypeScript + Tailwind + Supabase Client         │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┴───────────────┐
              ▼                               ▼
┌─────────────────────────┐      ┌─────────────────────────────────┐
│   Backend (FastAPI)     │      │         Supabase                │
│   - RAG Service         │      │   - PostgreSQL (data)           │
│   - AI Integration      │      │   - pgvector (embeddings)       │
│   - Business Logic      │      │   - Auth (JWT)                  │
│                         │      │   - Realtime (WebSocket)        │
│                         │      │   - Storage (documents)         │
└─────────────────────────┘      └─────────────────────────────────┘
              │                               │
              └───────────────┬───────────────┘
                              ▼
                    ┌─────────────────┐
                    │     Redis       │
                    │ (Session Context│
                    │   Only)         │
                    └─────────────────┘
```

## Why Supabase?

| Feature | Before (Multiple Services) | Now (Supabase) |
|---------|---------------------------|----------------|
| Database | AWS RDS PostgreSQL | Supabase PostgreSQL |
| Vector DB | Pinecone ($$$) | pgvector (included free) |
| Auth | Custom JWT | Supabase Auth |
| Real-time | Custom WebSocket | Supabase Realtime |
| File Storage | AWS S3 | Supabase Storage |
| Cost | ~$200+/month | ~$25/month (Pro) |

## Three Room Types

| Room | Description | Real-time Method | AI Behavior |
|------|-------------|------------------|-------------|
| **Me Room** | 1:1 user with AI | REST API | Always responds |
| **Us Room** | Group chat + AI | Supabase Realtime | Responds on `@ai` mention |
| **Coach Room** | User + human coach | Supabase Realtime | No AI (human only) |

## Key Business Rules

1. **Subscription Gating**: Each room type requires separate paid subscription
2. **RAG Constraint**: AI must ONLY answer from client's knowledge base
3. **Session Context**: AI remembers current conversation (Redis, TTL 2 hours)
4. **Chat Storage**: All messages saved to Supabase for client analytics (NOT shown to users)
5. **Vector Search**: Knowledge base stored in pgvector (same Supabase DB)

## Tech Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Database**: Supabase PostgreSQL
- **Vector Search**: pgvector (Supabase extension)
- **Auth**: Supabase Auth
- **Session Cache**: Redis (Upstash serverless)
- **AI**: OpenRouter API (model-agnostic, swap models via config)
- **Embeddings**: OpenAI text-embedding-3-small
- **Payments**: Stripe

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State**: Zustand + React Query
- **Real-time**: Supabase Realtime Client
- **Auth**: Supabase Auth UI

### Infrastructure
- **Database/Vector/Auth/Realtime/Storage**: Supabase
- **Backend API**: Railway / Render
- **Redis**: Upstash (serverless)
- **Frontend**: Vercel

## Project Structure

```
chatapp-mvp/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth.py           # Supabase auth verification
│   │   │   ├── rooms.py          # Room CRUD + Me Room messages
│   │   │   ├── subscriptions.py  # Stripe integration
│   │   │   └── knowledge.py      # RAG document upload
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── supabase.py       # Supabase client
│   │   │   └── redis.py          # Redis for sessions
│   │   ├── services/
│   │   │   ├── session_context.py
│   │   │   ├── subscription_service.py
│   │   │   └── room_service.py
│   │   ├── rag/
│   │   │   ├── embeddings.py     # OpenAI embeddings
│   │   │   ├── vector_store.py   # pgvector operations
│   │   │   └── rag_service.py    # RAG pipeline
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client
│   │   └── api.ts                # Backend API client
│   └── package.json
├── supabase/
│   └── migrations/               # SQL migrations
└── CLAUDE.md
```

## Supabase Database Schema

```sql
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
-- MESSAGES (For Analytics - Not shown to users)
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
  embedding vector(1536),  -- OpenAI text-embedding-3-small dimension
  chunk_index int,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

-- Vector similarity search index (IVFFlat for performance)
create index idx_chunks_embedding on knowledge_chunks 
using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- =============================================
-- SYSTEM PROMPT (Client-provided)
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

-- Profiles: Users can read/update their own
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Subscriptions: Users can view their own
create policy "Users can view own subscriptions" on subscriptions
  for select using (auth.uid() = user_id);

-- Rooms: Users can view rooms they're members of
create policy "Users can view their rooms" on rooms
  for select using (
    exists (select 1 from room_members where room_id = rooms.id and user_id = auth.uid())
  );
create policy "Users can create rooms" on rooms
  for insert with check (auth.uid() = created_by);

-- Room members: Can view members of rooms they belong to
create policy "View room members" on room_members
  for select using (
    exists (select 1 from room_members rm where rm.room_id = room_members.room_id and rm.user_id = auth.uid())
  );

-- Messages: Members can insert, view disabled (analytics only via service role)
create policy "Members can insert messages" on messages
  for insert with check (
    exists (select 1 from room_members where room_id = messages.room_id and user_id = auth.uid())
  );
```

## Vector Search Function

```sql
-- Function to search knowledge base using cosine similarity
create or replace function search_knowledge(
  query_embedding vector(1536),
  match_count int default 5,
  match_threshold float default 0.7
)
returns table (
  id uuid,
  content text,
  document_id uuid,
  similarity float
)
language plpgsql
as $$
begin
  return query
  select
    knowledge_chunks.id,
    knowledge_chunks.content,
    knowledge_chunks.document_id,
    1 - (knowledge_chunks.embedding <=> query_embedding) as similarity
  from knowledge_chunks
  where 1 - (knowledge_chunks.embedding <=> query_embedding) > match_threshold
  order by knowledge_chunks.embedding <=> query_embedding
  limit match_count;
end;
$$;
```

## Environment Variables

```bash
# Supabase
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_ANON_KEY=eyJxxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJxxxxx  # Backend only, never expose

# Redis (Upstash recommended)
REDIS_URL=rediss://default:xxxxx@xxxxx.upstash.io:6379
SESSION_TTL_HOURS=2

# AI (OpenRouter - supports Claude, GPT, Gemini, Llama, etc.)
OPENROUTER_API_KEY=sk-or-v1-xxx
OPENROUTER_MODEL=anthropic/claude-3.5-sonnet  # Switch models anytime
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENAI_API_KEY=sk-xxx  # For embeddings only

# Payments
STRIPE_SECRET_KEY=sk_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# App
FRONTEND_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000
```

## Backend: Supabase Client Setup

```python
# backend/app/core/supabase.py
from supabase import create_client, Client
from app.core.config import settings

def get_supabase_client() -> Client:
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY
    )

supabase = get_supabase_client()
```

## Backend: Vector Store with pgvector

```python
# backend/app/rag/vector_store.py
from openai import AsyncOpenAI
from app.core.supabase import supabase
from app.core.config import settings

class VectorStore:
    def __init__(self):
        self.openai = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    
    async def embed_text(self, text: str) -> list[float]:
        response = await self.openai.embeddings.create(
            model="text-embedding-3-small",
            input=text
        )
        return response.data[0].embedding
    
    async def search(self, query: str, top_k: int = 5) -> list[dict]:
        embedding = await self.embed_text(query)
        
        result = supabase.rpc(
            'search_knowledge',
            {
                'query_embedding': embedding,
                'match_count': top_k,
                'match_threshold': 0.7
            }
        ).execute()
        
        return result.data
    
    async def add_chunk(self, content: str, document_id: str, chunk_index: int):
        embedding = await self.embed_text(content)
        
        supabase.table('knowledge_chunks').insert({
            'document_id': document_id,
            'content': content,
            'embedding': embedding,
            'chunk_index': chunk_index
        }).execute()
```

## Frontend: Supabase Setup

```typescript
// frontend/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Auth helpers
export const signIn = (email: string, password: string) =>
  supabase.auth.signInWithPassword({ email, password });

export const signUp = (email: string, password: string) =>
  supabase.auth.signUp({ email, password });

export const signOut = () => supabase.auth.signOut();
```

## Frontend: Realtime Chat Hook

```typescript
// frontend/hooks/useRealtimeMessages.ts
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useRealtimeMessages(roomId: string) {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    // Subscribe to new messages
    const channel = supabase
      .channel(`room:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  return { messages, setMessages };
}
```

## API Endpoints

```
# Auth (mostly handled by Supabase client)
POST   /api/v1/auth/verify        # Verify Supabase JWT

# Rooms
GET    /api/v1/rooms
POST   /api/v1/rooms/me
POST   /api/v1/rooms/us  
POST   /api/v1/rooms/coach
GET    /api/v1/rooms/{id}
GET    /api/v1/rooms/{id}/members

# Me Room Chat (REST - AI always responds)
POST   /api/v1/rooms/me/{id}/messages
POST   /api/v1/rooms/me/{id}/new-chat
GET    /api/v1/rooms/me/{id}/session

# Us Room (Uses Supabase Realtime for messages)
POST   /api/v1/rooms/us/{id}/message      # Save message + check for @ai
POST   /api/v1/rooms/us/{id}/invite

# Subscriptions
GET    /api/v1/subscriptions/plans
POST   /api/v1/subscriptions/checkout
GET    /api/v1/subscriptions/status/{room_type}
POST   /api/v1/webhooks/stripe

# Knowledge Base (Admin)
POST   /api/v1/knowledge/upload
GET    /api/v1/knowledge/documents
DELETE /api/v1/knowledge/{id}
```

## Session Context Flow

```
User sends message
       │
       ▼
┌─────────────────────────────────────────────┐
│ 1. Get session context from Redis           │
│    (last 20 messages of current chat)       │
├─────────────────────────────────────────────┤
│ 2. Embed query + search pgvector            │
│    (knowledge base chunks from Supabase)    │
├─────────────────────────────────────────────┤
│ 3. Build prompt:                            │
│    - Client system prompt                   │
│    - Knowledge context from pgvector        │
│    - Session history from Redis             │
│    - Current user message                   │
├─────────────────────────────────────────────┤
│ 4. Call OpenRouter API (any model)           │
├─────────────────────────────────────────────┤
│ 5. Update Redis session                     │
├─────────────────────────────────────────────┤
│ 6. Save to Supabase messages table          │
│    (triggers Realtime for Us/Coach rooms)   │
└─────────────────────────────────────────────┘
```

## Commands

### Supabase Setup
```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push

# Generate TypeScript types
supabase gen types typescript --project-id your-project-ref > frontend/types/database.ts
```

### Development
```bash
# Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Fill in keys
uvicorn app.main:app --reload

# Frontend
cd frontend
npm install
npm run dev
```

### Seed Data
```bash
# Run from Supabase SQL editor or via migration
insert into subscription_plans (name, room_type, price_cents) values
  ('Me Room Monthly', 'me', 999),
  ('Us Room Monthly', 'us', 1999),
  ('Coach Room Monthly', 'coach', 4999);

insert into system_prompts (name, prompt_text, is_active) values
  ('Default', 'You are a helpful assistant...', true);
```

## Deployment

### Recommended Stack (MVP)
| Service | Provider | Cost |
|---------|----------|------|
| Database + Vector + Auth + Realtime | Supabase Pro | $25/mo |
| Backend API | Railway | ~$5/mo |
| Redis | Upstash | Free tier |
| Frontend | Vercel | Free tier |
| **Total** | | **~$30/mo** |

### Steps
1. Create Supabase project → Run SQL migrations
2. Create Upstash Redis database
3. Deploy backend to Railway
4. Deploy frontend to Vercel
5. Configure Stripe products + webhook
6. Upload knowledge base documents

## TODO / Remaining Work

### High Priority
- [ ] Complete frontend pages
- [ ] Knowledge base upload endpoint with chunking
- [ ] Test Supabase RLS policies
- [ ] Stripe webhook integration

### Medium Priority  
- [ ] Admin analytics dashboard
- [ ] Coach availability calendar
- [ ] Email notifications (Supabase Edge Functions)

### Low Priority
- [ ] Rate limiting
- [ ] Export chat analytics
- [ ] Multi-language support

## Key Files Reference

| File | Purpose |
|------|---------|
| `backend/app/rag/rag_service.py` | AI response generation with RAG |
| `backend/app/rag/vector_store.py` | pgvector search operations |
| `backend/app/services/session_context.py` | Redis session management |
| `backend/app/core/supabase.py` | Supabase client setup |
| `frontend/lib/supabase.ts` | Frontend Supabase client |
| `frontend/hooks/useRealtimeMessages.ts` | Real-time message subscription |
| `supabase/migrations/*.sql` | Database schema |
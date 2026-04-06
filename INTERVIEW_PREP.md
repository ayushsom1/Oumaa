# Interview Prep: Oumaa - Multi-Room AI Chat Application

## 1. The 30-Second Elevator Pitch

> "Oumaa is a subscription-based SaaS platform with three distinct chat room types — a 1:1 AI room, a group chat room with AI on-demand, and a human coaching room. It uses RAG (Retrieval-Augmented Generation) so the AI only answers from the client's uploaded knowledge base, preventing hallucination. Built with Next.js, FastAPI, and Supabase — which consolidates the database, vector search, auth, and real-time into one platform, cutting infrastructure cost from ~$200/mo to ~$30/mo."

---

## 2. Key Concepts You MUST Understand

### What is RAG? (You'll get asked this 100%)

**Simple explanation:** Instead of letting the AI make up answers, we first *search* our knowledge base for relevant information, then give that information to the AI as context, and tell it: "only answer based on this."

**Your actual flow (from `rag_service.py`):**
1. User sends a message
2. We convert the message into a **vector embedding** (a list of 1536 numbers that represent the meaning)
3. We search pgvector for knowledge chunks with **similar** embeddings (cosine similarity > 0.3)
4. We stuff those chunks into the system prompt as context
5. The LLM generates a response using only that context

**Why RAG over fine-tuning?**
- Knowledge base can be updated without retraining
- Cheaper — no GPU costs for training
- Auditable — you can see exactly which chunks the AI used
- Client can swap/update documents anytime

### What are Embeddings?

An embedding converts text into a list of numbers (a vector) that captures its *meaning*. Similar meanings = similar vectors. Your app uses OpenAI's `text-embedding-3-small` which produces 1536-dimensional vectors.

**Example:** "How do I reset my password?" and "I forgot my login" would have very similar embeddings, even though they share no words.

### What is pgvector / Cosine Similarity?

- **pgvector** is a PostgreSQL extension that lets you store and search vectors directly in your database
- **Cosine similarity** measures the angle between two vectors (1.0 = identical meaning, 0.0 = unrelated)
- Your search function: `1 - (embedding <=> query_embedding)` — the `<=>` operator computes cosine distance
- You use an **IVFFlat index** for performance (clusters vectors into 100 lists, searches only nearest clusters instead of all rows)

### What is Chunking? (from `knowledge.py`)

Documents are too long to embed as one piece. You split them:
- **Chunk size:** 1000 characters
- **Overlap:** 200 characters (so context isn't lost at boundaries)
- A 5000-char document -> ~6 chunks, each embedded separately

---

## 3. Architecture Questions & Answers

### "Why Supabase instead of separate services?"

> "We consolidated 5 services into one platform. PostgreSQL for data, pgvector for embeddings (no separate Pinecone), Supabase Auth for JWT, Realtime for WebSocket-like messaging, and Storage for files. This cut infrastructure costs from ~$200/mo to ~$30/mo and reduced operational complexity — one dashboard, one SDK, one billing."

### "Why OpenRouter instead of calling OpenAI/Anthropic directly?"

> "OpenRouter is a proxy that gives us model-agnostic access. We can swap between Claude, GPT-4, Llama, Gemini by changing one config variable (`OPENROUTER_MODEL`). No code changes needed. This is important for a SaaS — if one model gets expensive or goes down, we switch instantly."

### "Why Redis for session context and not just the database?"

> "Session context is ephemeral — it's the last 20 messages of the current conversation with a 2-hour TTL. Redis is ~100x faster than PostgreSQL for this read/write pattern. We don't need durability here — if Redis loses data, the user just starts a fresh conversation. Persistent message history goes to Supabase for analytics."

### "Why SSE instead of WebSockets?"

> "Server-Sent Events are simpler for our use case — we only need server-to-client streaming (AI tokens flowing to the user). SSE works over regular HTTP, no special proxy config needed, and has built-in browser reconnection. WebSockets would be overkill since we don't need bidirectional streaming."

### "How do the three room types differ technically?"

| | Me Room | Us Room | Coach Room |
|---|---|---|---|
| **Context source** | Redis (per-user session) | Database (last 30 msgs from ALL users) | Supabase Realtime |
| **AI triggers** | Every message | Only on `@ai` mention | Never (human coach only) |
| **Real-time** | REST + streaming | SSE broadcast to all members | SSE broadcast |
| **Session** | Per-user, 2hr TTL | Shared room context | N/A |

---

## 4. Code Deep-Dive Questions

### "Walk me through what happens when a user sends a message in the Me Room"

1. **Frontend** (`useChat.ts`): POST to `/api/v1/rooms/me/{id}/messages/stream`
2. **Auth** (`deps.py`): JWT from Supabase verified, user extracted
3. **RAG Service** (`rag_service.py:175-248`):
   - Get room type (cached 10 min)
   - **In parallel** (`asyncio.gather`): fetch Redis session + vector search knowledge base
   - Build prompt: system prompt + knowledge context + session history + user message
   - Call OpenRouter with `stream=True`
   - Yield tokens one by one as SSE events
4. **Fire-and-forget** (`asyncio.create_task`): Update Redis session + save messages to Supabase (non-blocking so user isn't waiting)
5. **Frontend**: Renders tokens as they arrive (~200ms to first token vs 3-5s for full response)

### "How does the vector search work?"

1. User query -> `embed_text()` -> 1536-float vector
2. Call Supabase RPC function `search_knowledge`
3. SQL computes `1 - (embedding <=> query_embedding)` for all chunks
4. Filter by `similarity > 0.3` threshold
5. Return top 5 most similar chunks
6. These chunks are injected into the system prompt

### "How do you handle concurrent users in Us Room?"

- Each connected user opens an SSE connection to `/rooms/us/{id}/stream`
- `ws_manager.py` maintains asyncio Queues per subscriber
- When any user sends a message, it's broadcast to all queues
- If `@ai` is in the message, RAG generates a response and broadcasts that too
- Context comes from DB (last 30 messages from all users), not Redis

### "What's the fire-and-forget pattern?"

```python
asyncio.create_task(_persist())  # runs in background, doesn't block response
```

We use this for non-critical operations (saving messages to DB, updating Redis). If these fail, the user already has their AI response — analytics data is best-effort. The `try/except: pass` is intentional.

---

## 5. Database & Security Questions

### "Explain your RLS (Row Level Security) strategy"

> "Every table has RLS enabled. Users can only read/update their own profile. They can only see rooms they're members of (checked via `room_members` join). Subscriptions are scoped to the user. Messages are insert-only for members — reads are blocked because messages are analytics-only, accessed via the service role key on the backend."

### "How does auth work?"

> "Supabase Auth handles signup/login with passwordless OTP (email magic code). The frontend gets a JWT. Every backend request includes this JWT in the Authorization header. The `deps.py` middleware decodes it using Supabase's JWT secret, extracts the user ID, and fetches the profile. Admin endpoints have an additional `require_admin` check on the `role` column."

### "How do you prevent the AI from hallucinating?"

Three layers:
1. **System prompt**: "Only answer based on the provided knowledge base context"
2. **RAG constraint**: Only relevant chunks are provided as context
3. **Similarity threshold**: Chunks below 0.3 cosine similarity are filtered out — if nothing is relevant, the AI gets no context and should say "I don't have information about that"

---

## 6. Scalability & Trade-off Questions

### "What are the limitations of your current architecture?"

Be honest — interviewers love self-awareness:
- **Chunking is naive**: Fixed 1000-char windows don't respect sentence/paragraph boundaries. A better approach would be semantic chunking.
- **No PDF support**: Only UTF-8 text files. Would need a parsing library like `pypdf` or `unstructured`.
- **IVFFlat index**: Good for ~100K chunks, but for millions you'd switch to HNSW index.
- **Single-region**: Supabase runs in one region. For global low-latency, you'd need edge caching or multi-region.
- **No observability**: No structured logging, tracing, or error monitoring (would add Sentry + structured logs).

### "How would you scale this to 10,000 concurrent users?"

- **Frontend**: Already on Vercel (CDN + edge, scales automatically)
- **Backend**: Horizontal scaling on Railway/Render (stateless — all state is in Redis/Supabase)
- **Redis**: Upstash scales automatically (serverless)
- **Database**: Supabase Pro supports connection pooling (PgBouncer built-in). For heavy load, add read replicas.
- **Vector search**: Switch from IVFFlat to HNSW index, or move to a dedicated vector DB if pgvector becomes the bottleneck.

---

## 7. Behavioral / "Why" Questions

### "Why did you build this?"

> "It's a B2B SaaS for businesses that want AI-powered customer engagement with different interaction models — self-serve AI, group AI, and human coaching. The key differentiator is the RAG constraint: the AI only uses the client's knowledge base, making it safe for businesses to deploy without worrying about hallucinated answers."

### "What was the hardest technical challenge?"

Good options to pick:
1. **Streaming + fire-and-forget**: Getting SSE streaming to work while persisting data in the background without blocking the response
2. **Us Room context**: Mixing multi-user conversation history with RAG — the AI needs context from all users, not just one
3. **Cost optimization**: Consolidating 5 services into Supabase — had to learn pgvector, RLS policies, and Supabase Realtime

### "What would you do differently?"

- Use semantic chunking instead of fixed-size windows
- Add structured logging from day one
- Build end-to-end tests for the subscription flow
- Consider using LangChain or LlamaIndex for the RAG pipeline (more battle-tested chunking/retrieval strategies)

---

## 8. Quick-Fire Technical Terms Cheat Sheet

| Term | What It Means In Your App |
|------|--------------------------|
| **RAG** | Search knowledge base -> inject into prompt -> generate response |
| **Embedding** | Text -> 1536 numbers representing meaning |
| **pgvector** | PostgreSQL extension for storing/searching vectors |
| **Cosine similarity** | Measures how similar two embeddings are (0-1) |
| **IVFFlat** | Index that clusters vectors for faster search |
| **SSE** | Server-Sent Events — one-way server->client streaming over HTTP |
| **Fire-and-forget** | `asyncio.create_task()` — run in background, don't wait |
| **RLS** | Row Level Security — database-level access control |
| **Service role key** | Supabase admin key that bypasses RLS (backend only) |
| **OpenRouter** | LLM proxy — one API, access to any model |
| **Chunking** | Splitting documents into small pieces for embedding |

---

## 9. Numbers to Remember

- **1536**: Embedding dimension (text-embedding-3-small)
- **0.3**: Cosine similarity threshold for knowledge search
- **1000/200**: Chunk size / overlap in characters
- **20**: Max messages kept in Redis session
- **2 hours**: Session TTL
- **30**: Us Room context message limit
- **10 MB**: Max file upload size
- **~$30/mo**: Total infrastructure cost
- **~9,800 lines**: Total codebase (7,600 frontend + 2,200 backend)

---

Practice explaining the RAG flow and the "message lifecycle" out loud until you can do it without hesitation — those are the two things interviewers will probe deepest on.

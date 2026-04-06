# Oumaa — Testing Documentation

## Overview

| Area | Framework | Tests | Status |
|------|-----------|-------|--------|
| **Backend** (FastAPI/Python) | pytest + pytest-asyncio + httpx | 236 | All passing |
| **Frontend** (Next.js/React) | Jest + React Testing Library | 163 | All passing |
| **Total** | | **399** | **All passing** |

---

## How to Run Tests

### Backend

```bash
cd backend
source venv/bin/activate
python -m pytest tests/ -v          # verbose output
python -m pytest tests/ -q          # quiet summary
python -m pytest tests/test_rag.py  # single file
```

### Frontend

```bash
npm test                    # run all tests
npm run test:watch          # watch mode
npx jest src/lib            # run specific directory
```

---

## Backend Test Architecture

### Test Infrastructure

| File | Purpose |
|------|---------|
| `backend/pytest.ini` | pytest configuration (asyncio_mode=auto, test paths) |
| `backend/tests/conftest.py` | Shared fixtures, mock singletons, auth overrides |
| `backend/tests/test_smoke.py` | Infrastructure smoke tests (20 tests) |

### Mocking Strategy

All external services are mocked at the module level **before** any app imports:

- **Supabase** — Fluent query builder chain mock (`.table().select().eq().execute()`)
- **Redis** — AsyncMock for all async operations (`get`, `set`, `setex`, `delete`, `keys`)
- **OpenRouter/OpenAI** — Mock for chat completions and embeddings
- **Stripe** — Module-level API key set; individual tests patch as needed
- **Resend** — Module-level mock; individual tests patch `send_otp_email` / `send_invitation_email`

The `conftest.py` provides:
- `mock_supabase` — The mocked Supabase client fixture
- `mock_redis` — The mocked async Redis client fixture
- `mock_openrouter` — The mocked OpenRouter client fixture
- `mock_embeddings` — The mocked embeddings client fixture
- `auth_user` — Overrides `get_current_user` with a regular user
- `auth_admin` — Overrides `get_current_user` + `require_admin` with an admin
- `client` — httpx AsyncClient for API endpoint testing
- `configure_supabase_chain()` — Helper to set return data on the mock chain
- `make_supabase_response()` — Helper to create mock `.execute()` results

An `autouse` fixture (`reset_mocks`) runs before each test to reset all mock state and clear the in-memory cache.

### Test Files

| File | Tests | What's Tested |
|------|-------|---------------|
| `test_smoke.py` | 20 | Infrastructure verification: health endpoint, auth fixtures, mock chains, isolation |
| `test_core_cache.py` | 13 | In-memory TTL cache: get/set/delete, expiry, prefix invalidation |
| `test_core_config.py` | 8 | Pydantic settings: env var loading, defaults |
| `test_services_session.py` | 10 | Redis session context: key format, get/update/reset session, TTL, message trimming |
| `test_services_ws_manager.py` | 17 | SSE event managers: subscribe/unsubscribe, broadcast, online users, dedup, user notifications |
| `test_services_email.py` | 8 | Resend email: invitation email, OTP email, success/failure, content validation |
| `test_services_subscription.py` | 12 | Subscription service: get plans, caching, free Me Room, status checks, activate/cancel |
| `test_services_room.py` | 15 | Room service: CRUD, membership, get-or-create, invitations, pending/accept/cancel |
| `test_api_deps.py` | 11 | JWT auth: token decode (HS256), expiry, audience, algorithm whitelist, role caching, verify_token |
| `test_api_auth.py` | 14 | Auth endpoints: verify, /me, MFA send/verify OTP, status, toggle (admin) |
| `test_api_subscriptions.py` | 9 | Subscription endpoints: list plans, status, checkout, Stripe webhook |
| `test_api_knowledge.py` | 9 | Knowledge endpoints: chunk_text utility, upload, list, delete (admin-only) |
| `test_api_rooms.py` | 54 | Room endpoints: list, enter, get, members, Me/Us/Coach chat, invitations, admin CRUD, analytics |
| `test_main.py` | 10 | App setup: health, CORS, GZip middleware, rate limiting, router registration |
| `test_rag.py` | 11 | RAG pipeline: embeddings, vector search, chunk insertion, system prompt, generate_response |

### Key Testing Patterns

**Service-level tests** patch `app.services.*.supabase` directly with fresh mock chains:
```python
def test_example(self):
    with patch("app.services.room_service.supabase") as sb:
        sb.table.return_value = _mock_chain(data=[{"id": "1"}])
        result = RoomService().get_user_rooms("user-1")
```

**API endpoint tests** patch service objects via `patch("app.api.rooms.room_service")`:
```python
async def test_list_rooms(self, client, auth_user):
    with patch("app.api.rooms.room_service") as mock_rs:
        mock_rs.get_user_rooms.return_value = [SAMPLE_ROOM_ME]
        response = await client.get("/api/v1/rooms")
        assert response.status_code == 200
```

---

## Frontend Test Architecture

### Test Infrastructure

| File | Purpose |
|------|---------|
| `jest.config.mjs` | Jest config with next/jest, jsdom, path aliases |
| `jest.setup.ts` | Global mocks: Supabase, next/navigation, next/image, next/link, fetch |

### Mocking Strategy

- **Supabase** — `@supabase/ssr` and `@/lib/supabase` are mocked globally in `jest.setup.ts`
- **Next.js** — `next/navigation` (useRouter, usePathname, etc.), `next/image`, `next/link` all mocked
- **fetch** — Global mock with configurable responses per test

### Test Files

| File | Tests | What's Tested |
|------|-------|---------------|
| `src/lib/__tests__/store.test.ts` | 12 | Zustand store: initial state, setUser, setAppRole, setSubscribedRoomTypes, addNotification (dedup), removeNotification |
| `src/lib/__tests__/api.test.ts` | 15 | API client: URL construction, auth headers, error handling, api.get/post/put/delete, **auth token race condition fix** (awaits session, includes Authorization on sign-in, clears on sign-out, session promise resolves before first fetch) |
| `src/lib/__tests__/providers.test.ts` | 14 | **React Query retry logic**: retries 401/auth errors twice, retries 500/502/503 twice, stops retrying client errors (400/403/404) after one attempt, exponential backoff capped at 5s |
| `src/app/(auth)/__tests__/login.test.tsx` | 27 | Unified login page: email step, existing user flow, new user flow (terms toggle) |
| `src/app/(auth)/__tests__/verify-otp.test.tsx` | 18 | OTP verification: code input, verifyOtp, fallback to signup type, resend, sign out |
| `src/app/(app)/__tests__/subscriptions.test.tsx` | 8 | **Subscription page states**: loading spinner, **error state with reload button**, success with plans, empty state |
| `src/hooks/__tests__/useChat.test.ts` | 8 | **useChat hook**: fetches session, **falls back to api.post when token is null** (no streaming), attempts streaming when token available, optimistic user message, resetChat |
| `src/hooks/__tests__/useRealtimeMessages.test.ts` | 17 | **useRealtimeMessages hook**: initial state, creates EventSource with token, **retries SSE connection when token not ready**, **sets loading=false after exhausting retries**, message dedup via addMessage, cleanup on unmount |
| `src/components/__tests__/ChatInput.test.tsx` | 9 | ChatInput: render, placeholder, onSend click/Enter, Shift+Enter, clear after send, disabled, empty guard |
| `src/components/__tests__/MessageBubble.test.tsx` | 9 | MessageBubble: user/AI content, styling, avatar, whitespace, alignment |
| `src/components/__tests__/RoomCard.test.tsx` | 11 | RoomCard: name, description, type labels, colors, link, date |
| `src/components/__tests__/PlanCard.test.tsx` | 15 | PlanCard: name, USD/INR/free pricing, interval, features, active badge, CTAs |
| `src/components/__tests__/Navbar.test.tsx` | 10 | Navbar: brand, nav links, login, mobile menu, hrefs |

---

## What's Covered

### Backend Coverage by Feature

| Feature | Tested? | Key Tests |
|---------|---------|-----------|
| Health check | Yes | `test_main.py` |
| JWT authentication (HS256/RS256/ES256) | Yes | `test_api_deps.py` |
| Role-based access (user/admin) | Yes | `test_api_auth.py`, `test_api_rooms.py` (admin endpoints) |
| MFA (OTP send/verify/toggle) | Yes | `test_api_auth.py` |
| Room CRUD (Me/Us/Coach) | Yes | `test_api_rooms.py`, `test_services_room.py` |
| Subscription gating (free Me Room) | Yes | `test_services_subscription.py`, `test_api_rooms.py` |
| Stripe checkout + webhook | Yes | `test_api_subscriptions.py` |
| Redis session context | Yes | `test_services_session.py` |
| In-memory TTL cache | Yes | `test_core_cache.py` |
| RAG pipeline (embed, search, generate) | Yes | `test_rag.py` |
| Knowledge base upload/chunking | Yes | `test_api_knowledge.py` |
| SSE event managers | Yes | `test_services_ws_manager.py` |
| Email sending (invitation + OTP) | Yes | `test_services_email.py` |
| Us Room invitations | Yes | `test_api_rooms.py`, `test_services_room.py` |
| Admin: users, analytics, prompts | Yes | `test_api_rooms.py` |
| CORS/GZip/Rate limiting | Yes | `test_main.py` |

### Frontend Coverage by Feature

| Feature | Tested? | Key Tests |
|---------|---------|-----------|
| Zustand global state | Yes | `store.test.ts` |
| API client + auth headers | Yes | `api.test.ts` |
| Auth token race condition fix | Yes | `api.test.ts` — awaits session, token lifecycle |
| React Query smart retry logic | Yes | `providers.test.ts` — 401/500/502/503 retries, backoff |
| Login (passwordless OTP) | Yes | `login.test.tsx` — existing user path |
| Signup (terms + account creation) | Yes | `login.test.tsx` — new user path (unified) |
| OTP verification (with fallback) | Yes | `verify-otp.test.tsx` |
| Subscription page (load/error/data) | Yes | `subscriptions.test.tsx` — loading, error with reload, plans |
| Chat hook (token fallback) | Yes | `useChat.test.ts` — falls back to api.post when no token |
| Realtime messages (SSE retry) | Yes | `useRealtimeMessages.test.ts` — retries 3x, gives up gracefully |
| Chat input UX | Yes | `ChatInput.test.tsx` |
| Message rendering | Yes | `MessageBubble.test.tsx` |
| Room cards | Yes | `RoomCard.test.tsx` |
| Subscription plan cards | Yes | `PlanCard.test.tsx` |
| Navigation bar | Yes | `Navbar.test.tsx` |

---

## Adding New Tests

### Backend

1. Create `backend/tests/test_<module>.py`
2. Import fixtures from `tests.conftest`
3. Use `auth_user` / `auth_admin` fixtures for authenticated endpoints
4. Patch service-level dependencies with `unittest.mock.patch`
5. Run: `cd backend && python -m pytest tests/test_<module>.py -v`

### Frontend

1. Create `src/<path>/__tests__/<Component>.test.tsx`
2. Import from `@testing-library/react`
3. Mock any needed modules with `jest.mock()`
4. Run: `npx jest src/<path>/__tests__/<Component>.test.tsx`

---

## CI Integration

Add to your CI pipeline:

```yaml
# Backend
- name: Backend Tests
  run: |
    cd backend
    pip install -r requirements.txt
    pip install pytest pytest-asyncio
    python -m pytest tests/ -q --tb=short

# Frontend
- name: Frontend Tests
  run: |
    npm ci
    npm test -- --passWithNoTests --ci
```

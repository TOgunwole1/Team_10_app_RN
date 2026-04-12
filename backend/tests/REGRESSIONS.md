# Regression Log

Maintained by the **qa-test-engineer**. Every bug caught during a QA pass lands here
with the commit that introduced it, the owning agent, and the test added to prevent
recurrence. Newest entries on top.

---

## 2026-04-12 — Post six-agent integration pass

Run matrix:

| Command                                    | Result         |
|--------------------------------------------|----------------|
| `cd backend && npm test` (3x)              | 45/45 passed   |
| `cd backend && npx eslint .`               | 159 errors — ALL from jest globals (`test`/`expect`/`describe` not defined) under `tests/`. Not regressions; missing `env: { jest: true }` in backend eslint config. Pre-existing shape. |
| repo-root `npm test -- --passWithNoTests`  | 8/8 mobile tests pass; 5 backend suites FAIL when run via root jest because root jest picks up `backend/tests/**` and can't resolve `sequelize`. Pre-existing config gap; `cd backend && npm test` is the supported path. |
| repo-root `npx eslint src/ app/`           | 1 error (pre-existing `expo-secure-store` unresolved in `src/utils/api.js:2`, excluded per mission). 10 warnings, none new-looking. No new errors from fyp-client-engineer's `FYPScreen.jsx` or `_layout.jsx` rewrites. |
| `cd backend && npm audit --production`     | 2 high severity (`tar` / `@mapbox/node-pre-gyp`). Transitive, not introduced by the six agents — flagged for follow-up but not a blocker for this phase. |

### Integration sanity checks — all PASS

- `backend/models/index.js` exports `TrailerImpression, UserTrailerState, Follow, AuthSession, Report, ModerationAction` — confirmed.
- 4 new migrations exist at timestamps `20260102000001..000004`, each with `async up` **and** `async down`, and each creates disjoint tables (`trailer_impressions`, `user_trailer_state`, `follows`, `auth_sessions`, `reports`, `moderation_actions`) plus additive column changes on `trailers`. No CREATE TABLE collisions.
- `backend/server.js` mounts `/api/trailers` (trailerRoutes), `/api/games` (for trailer init/complete nested routes), `/api` (reportRoutes — exposes `/api/reports`, `/api/admin/reports`, `/api/admin/trailers/:id/moderate`, `/api/admin/users/:id/ban`), `/api/feed`, and `/api/auth`.
- `backend/controllers/feedController.js` — no `literal('RANDOM()')` remains. Randomness now flows through the seeded ranker in `services/ranking/`.
- `src/screens/fyp/FYPScreen.jsx` — no `expo-av` import.
- `app/_layout.jsx` wraps children in `QueryClientProvider`.

### New tests

- `backend/tests/integration.test.js` — end-to-end "golden path": register (creator + viewer) → create game → init trailer → complete → worker stub publishes → feed returns trailer → impressions (accepted + idempotency-dupe) → interaction (liked_at persisted) → refresh rotation → reuse-detection 401 + family revoked → re-login → report trailer → GDPR delete. **11/11 green, stable across 3 runs.**

### Bugs found

**None.** No regressions detected in this pass — all 34 prior tests + 11 new integration tests green (45/45 total), stable across 3 consecutive runs.

### Follow-ups (non-blocking, not regressions)

1. **eslint jest env** — `backend/.eslintrc*` should add `env: { jest: true }` (or an overrides block for `tests/**`) so `npx eslint .` stops reporting 159 noise errors. Owner: foundations-engineer.
2. **root jest project config** — repo-root `npm test` should either exclude `backend/tests/**` via `testPathIgnorePatterns` or use a `projects:` split, so the root suite doesn't try to load `backend/node_modules/sequelize` under the mobile transform. Owner: foundations-engineer.
3. **`npm audit` high-severity** — `tar` <= 7.5.10 / `@mapbox/node-pre-gyp` transitive chain, 6 advisories. `npm audit fix` is non-breaking per npm's resolution. Owner: foundations-engineer.

### Coverage observations (qualitative — no formal `--coverage` run this pass)

Well-covered by existing + new tests:
- Auth: register, login, refresh rotation, reuse detection, logout, logout-all, argon2 rehash, GDPR delete.
- Feed: ranking candidates/score/diversify, cursor pagination basics, impressions batch + idempotency, interactions (liked state), saved list.
- Trailers: init → complete → worker stub → published, public GET visibility, creator auth.
- Reports: user create, admin list, non-admin 403.

Under-covered surface area (call-outs, not failures):
- **Feed "following" tab path** — `Follow` model and `fetchFollowing` candidate pool have no dedicated test that actually creates a follow row and asserts it surfaces in `?tab=following`.
- **Moderation actions** — `POST /api/admin/trailers/:id/moderate` and `POST /api/admin/users/:id/ban` routes exist but are exercised only indirectly. No test asserts a `moderation_actions` row is written.
- **`/api/auth/sessions` list** and **`PATCH /api/auth/me/settings`** (settings column) — endpoints exist with no direct test.
- **Rate limiter** — `perUserLimiter` is disabled in test env, so the 300/min cap has zero coverage. Consider a dedicated test that sets `NODE_ENV != 'test'` around a small supertest call or factors the limit.
- **S3 storage driver** — only the `local` driver is exercised; S3 path is stubbed behind env gating with no mocked AWS client test.
- **BullMQ transcode worker** — in-process stub is covered; Redis-backed path is not.
- **Mobile** — `FYPScreen.jsx`, `GoogleSignInButton.jsx`, `AuthContext.jsx`, and `UploadTrailerScreen.jsx` have NO client tests. Mission step explicitly noted "no client tests exist yet"; this remains open for a mobile-testing pass with `@testing-library/react-native`.

### Ship verdict per phase

| Phase                        | Owner                       | Verdict       |
|------------------------------|-----------------------------|---------------|
| foundations (driver/logger/CI/migrations) | foundations-engineer      | Ready to ship |
| feed split + ranker + impressions         | backend-feed-engineer     | Ready to ship |
| media pipeline + trailer lifecycle        | media-pipeline-engineer   | Ready to ship |
| auth rotation + reports + GDPR            | auth-security-engineer    | Ready to ship |
| FYP client rewrite                        | fyp-client-engineer       | Ready to ship (backend contract green; **needs mobile test pass** before client-only regressions can be detected automatically) |

Overall: **GREEN**. 45/45 backend tests passing, no new lint errors attributable to the six agents, no new audit findings, all integration sanity checks pass. Merge unblocked.

---

## 2026-04-12 — Post-FYP integration QA pass (qa-test-engineer)

Scope: verify FYP feature + supporting work (rotating refresh tokens, trailer upload/transcode pipeline, feed ranking, bottom-nav integration, global BackButton, real-auth LoginScreen) end-to-end against the running dev stack (backend :5001 SQLite, Metro :8081).

### Phase 1 — Backend automated suite
- `cd backend && npm test` → **45/45 passing**, 6 suites, ~7s. Re-run in Phase 3 → **45/45 passing** again. No flakes.
- Route coverage audit (routes → test presence):
  - `routes/auth.js`: /register, /login, /refresh, /logout, /logout-all, /me (GET), DELETE /me → **covered**. Gaps: **GET /sessions, PATCH /me/settings, POST /google** → **NO direct test**.
  - `routes/feed.js`: GET /, POST /impressions, POST /interactions, GET /saved → **covered**.
  - `routes/trailers.js`: GET /:id (published + hidden) → **covered**.
  - `routes/games.js`: GET list, POST create, POST /:id/trailers/init, POST complete → **covered** via integration.test.js. Gaps: **PUT /:id, DELETE /:id, and several POST sub-routes (lines 66/75/88/100)** → **no direct assertions**.
  - `routes/profiles.js`: GET /:userId, PUT /, POST /avatar → **NONE covered**.
  - `routes/reports.js`: POST /reports → **covered**. GET /admin/reports → **covered** (auth.rotation). Gaps: **POST /admin/trailers/:id/moderate, POST /admin/users/:id/ban** → not directly asserted.

### Phase 2 — Live-HTTP smoke test (curl vs :5001)
All 16 probes passed on second run (first run hit an environment bug with bash readonly `UID` + reused demo user whose in-memory seen-cache was warm; fresh QA user gave clean results):

| # | Probe | Expected | Actual |
|---|---|---|---|
| a | GET /health | 200 {status:ok} | **200** |
| b | POST /api/auth/register (fresh) | 201 user+AT+RT | **201** (keys: accessToken,refreshToken,sessionId,user) |
| c | POST /api/auth/login (good) | 200 | **200** |
| d | POST /api/auth/login (wrong pw) | 401 | **401** |
| e | GET /api/auth/me (bearer) | 200 user | **200** |
| f | GET /api/auth/me (no bearer) | 401 | **401** |
| g | POST /api/auth/refresh (valid RT) | 200, new RT | **200**, rotated (new != old) |
| h | POST /api/auth/refresh (reused RT) | 401 | **401** (reuse detection OK) |
| i | GET /api/feed (bearer) | 200 feed ≥1 | **200**, feed_len=5 |
| j | GET /api/feed?tab=following | 200 | **200** |
| k | POST /api/feed/impressions (first) | 200 accepted:1 | **200 {accepted:1,duplicates:0}** |
| l | POST /api/feed/impressions (dup key) | 200 duplicates:1 | **200 {accepted:0,duplicates:1}** |
| m | POST /api/feed/interactions liked:true | 200 | **201** (returns interaction row; minor shape drift — 201 vs 200 — acceptable for resource-create semantics) |
| n | GET /api/trailers/:id (seeded) | 200 | **200** |
| o | POST /api/reports | 201 | **201** |
| p | GET /api/does-not-exist | 404 | **404** |

Note: tokens redacted in logs. Observation: GET /api/feed relies on an in-memory "seen" cache keyed by userId with 24h TTL. On a fresh user the seeded 5 trailers surface correctly, but a user who has already been paged through the full set during a previous dev session will receive an empty feed until the cache expires or the process restarts. Not a new regression — flagging for visibility.

### Phase 3 — Backend regression + ranking sanity
- Second `npm test` run → 45/45 passing, same wall time. Zero flakiness.
- `backend/services/ranking/score.js` weights: completion 1.2, like 1.0, save 1.4, freshness 0.8, tag 1.5, creator 1.0, skip -1.5, creator_saturation -0.6, cold_start 0.5. All finite, no NaN. Division by `views` is guarded (`views > 0 ? x/views : 0`). Freshness uses a 3-day half-life with `Date.now() - createdAt` and clamps future-dated rows to 1. Tanh smoothing on affinity keeps feature magnitudes bounded. **Sane.**
- `backend/migrations/` has **9** files (20260101000001..20260102000004). Grep for `up ... down` multiline pattern → **9/9 files** have both `up` and `down`. **OK.**

### Phase 4 — Mobile static checks
- `npx eslint src/ app/` → **0 errors, 10 pre-existing warnings** (unused vars in CartScreen, HelpScreen, AIHelperChat, SuccessNotification hook dep, unused `isAndroid` in _layout, unused `e` catch in BottomNav). No regressions.
- `grep "Continue as demo\|handleDemoLogin" src/ app/` → **no matches**. Clean.
- `src/components/BottomNav.jsx`: For You tab (`key:"fyp", icon:"whatshot"`) registered for **customer (line 57), creator (66), admin (73)**; navigation handler at line 204 routes to `/fyp`. **OK.**
- `app/_layout.jsx`: imports `BackButton` (line 10) and mounts `<BackButton />` (line 115) **unconditionally inside the Stack provider**. `src/components/BackButton.jsx` internally uses `HIDDEN_ROUTES = new Set(["/", "/login", "/signup", "/home"])` and returns null on those paths (line 14). **OK.**
- `src/screens/fyp/FYPScreen.jsx`: **zero** `expo-av` references, imports `BottomNav` from `../../components/BottomNav` (line 32), renders `<BottomNav activeTab="fyp" />` (line 328). **OK.**
- `src/screens/auth/LoginScreen.jsx`: imports `useAuth` (line 21), destructures `signInWithEmail, signUpWithEmail` (28), calls `signInWithEmail` (68) and `signUpWithEmail` (74), no `handleDemoLogin` / demo button, redirects `router.replace({ pathname: "/home", params: { role } })` (112). **OK.**

### Phase 5 — Metro bundle integrity
- Metro running at :8081 (`/status` → 200).
- iOS bundle fetch → **HTTP 200, size 14,217,299 bytes (~14.2 MB)** — above the 10 MB threshold.
- Symbol presence in bundle: FYPScreen=76, useVideoPool=9, useImpressionQueue=8, BackButton=82, whatshot=6. **All > 0.**

### Bug list (prioritized)
1. **P3 — Coverage gap (auth):** `GET /api/auth/sessions`, `PATCH /api/auth/me/settings`, `POST /api/auth/google` have no direct test. Recommend adding unit tests next pass.
2. **P3 — Coverage gap (profiles):** `routes/profiles.js` (GET /:userId, PUT /, POST /avatar) has no test file at all. Add `tests/profiles.test.js`.
3. **P3 — Coverage gap (admin moderation):** `POST /api/admin/trailers/:id/moderate` and `POST /api/admin/users/:id/ban` not directly asserted. Add an admin-moderation test.
4. **P3 — Coverage gap (games):** `PUT /api/games/:id`, `DELETE /api/games/:id`, and several of the `router.post` sub-routes in `routes/games.js` (lines 66/75/88/100) lack direct assertions.
5. **P4 — UX/operational note:** `feedController.getFeed` persists "seen" trailers in an in-memory LRU for 24h. On a small seed set a returning user can see an empty FYP across server restarts until the cache ages out. Not a contract bug; flagging for observability.
6. **P4 — Minor contract drift:** `POST /api/feed/interactions` returns **201** (with the created interaction row) while the QA spec predicted 200. Semantically correct for a create; documenting so FE contract tests align.
7. **P4 — Lint hygiene:** 10 pre-existing ESLint warnings (unused vars, one react-hooks/exhaustive-deps). Non-blocking.

No **P0/P1/P2** bugs found.

### Verdict
**SHIP.** Backend 45/45 green twice, all 16 live smoke probes pass, ranking weights sane, 9/9 migrations reversible, Metro bundle builds and contains all FYP symbols, mobile static checks pass, no regressions vs the previous QA baseline. The items above are coverage gaps and polish — queue them for the next iteration but do not block the commit+push for this phase.


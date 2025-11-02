# Secure HTTPS Server – Phase 1 + Phase 2

## 1. Setup
- Requirements: Node 22+, MongoDB running, OpenSSL, Git
- Clone, install:
  npm i
- Create `cert/`:
  openssl req -newkey rsa:2048 -nodes -keyout cert/key.pem -x509 -days 365 -out cert/cert.pem
- Create `.env` from `.env.example` and set:
  - MONGO_URI
  - JWT_ACCESS_SECRET / JWT_REFRESH_SECRET
  - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_CALLBACK_URL (https://localhost:3001/auth/google/callback)
- Start:
  npm run dev
- Open: https://localhost:3001 (accept self-signed cert)

## 2. Authentication Mechanisms
- Local: bcrypt-hashed password + JWT (access + refresh) in HttpOnly Secure cookies
- Google OAuth 2.0: `passport-google-oauth20` with `session:false` (stateless)
- No `express-session`, no `passport.session()` — pure JWT

## 3. Session Management (Cookies & Tokens)
- Cookies set with: HttpOnly, Secure, SameSite=Lax, Path=/
- Access token TTL: 15m (configurable)
- Refresh token TTL: 14d (configurable)
- `/auth/refresh` rotates access using refresh cookie
- Logout clears both cookies with matching attributes (+ expires=epoch)

## 4. RBAC & Protected Routes
- Roles: User, Admin (stored on user document & JWT)
- Middleware: `verifyAccess` (JWT) + `requireRole('Admin')`
- Routes:
  - /profile (User)
  - /dashboard (User/Admin; response changes by role)
  - /admin (Admin only)
- Role promote script:
  node scripts/make-admin.js email@example.com

## 5. Security Risks & Mitigations
- HTTPS only (self-signed for dev)
- Cookies: HttpOnly + Secure + SameSite=Lax
- JWTs: short-lived access, long-lived refresh
- Rate limiting on /auth/login (brute force mitigation)
- No server sessions → no session fixation; Google is stateless
- CSRF: reduced via SameSite=Lax; if adding state-changing form posts, add `/csrf-token` + `x-csrf-token` for /mutate/* endpoints

## 6. Testing & Debugging
- Browser Test UI in /public (buttons call endpoints with `credentials:'include'`)
- DevTools → Network to verify Set-Cookie on login/refresh/logout
- cURL examples (see below)
- Common fixes:
  - Use **https://localhost:3001** (not http)
  - Accept browser warning for self-signed cert
  - If cookies don’t clear, ensure clear flags match set flags

## 7. cURL Quick Tests
# Register
curl -k -i -c cookies.txt -H "Content-Type: application/json" \
  -d "{\"email\":\"you@example.com\",\"password\":\"Passw0rd!\",\"name\":\"You\"}" \
  https://localhost:3001/auth/register

# Me
curl -k -i -b cookies.txt https://localhost:3001/auth/me

# Dashboard
curl -k -i -b cookies.txt https://localhost:3001/dashboard

# Refresh
curl -k -i -b cookies.txt -X POST https://localhost:3001/auth/refresh

# Logout
curl -k -i -b cookies.txt -X POST https://localhost:3001/auth/logout

## 8. Lessons Learned
- Stateless Passport avoids session crashes (`req.session.regenerate` issues)
- Exact cookie flags on set/clear are crucial
- CSP can break inline scripts; moved UI JS into external `public/app.js`
- Rate limiter balances UX with brute-force protection

## 9. Video
- Demo login, logout, protected routes, Google SSO, refresh, RBAC
- Link to Brightspace + repo link

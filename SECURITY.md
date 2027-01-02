# Security Architecture — Omnitron Tasks

## 1. Authentication & Credential Protection
- Managed via **Firebase Authentication (Email/Password)**.
- Passwords are never stored in plain text or handled by custom hashing code; Firebase Auth uses scrypt with per-user salts over HTTPS/TLS.
- Sessions persist securely via Firebase Auth browser persistence until explicit sign-out or token expiration.
- Unauthenticated visitors are gated at the root component (`App.tsx`) and cannot mount list views or initiate Firestore listeners.

## 2. Per-User Data Isolation (IDOR Prevention)
- All user data is strictly partitioned under `users/{userId}/lists/{listId}` and `users/{userId}/items/{itemId}`.
- Server-side `firestore.rules` enforce:
  - **Default deny-all** for every unmatched path (`match /{document=**} { allow read, write: if false; }`).
  - **Path-based ownership** (`request.auth != null && request.auth.uid == userId`) on every `read`, `create`, `update`, and `delete`.
  - **Schema & size bounds** via `hasOnly`/`hasAll`, string length limits (1–100 chars for list names, 1–500 chars for items), and `YYYY-MM-DD` due-date regex validation.
  - **Immutable fields** (`createdAt`, `listId`) locked against modification on update.
  - **Referential integrity** requiring parent list existence under the same `userId` on item creation.

## 3. Transport, Headers & Secret Hygiene
- Hosted over public **HTTPS** via Firebase Hosting with `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- Environment configuration is loaded from `.env.local` (git-ignored); only `.env.example` placeholders are committed.

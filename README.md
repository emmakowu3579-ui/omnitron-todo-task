# Omnitron Tasks — ATF Warm-Up To-Do List Web App

Built by **Team Omnitron AI** for the ATF AI Challenge Warm-Up Exercise.

## What Was Built

A secure, responsive, cloud-synced To-Do List web application with user accounts:

- **Authentication:** Email/password sign-up, login, logout, persistent sessions across page refreshes, protected workspace (signed-out visitors are routed directly to sign-in with zero data loaded), and clear validation/error messages for empty fields, wrong credentials, and duplicate accounts.
- **Lists:** Create, rename, and delete lists (with a native `<dialog>` confirmation modal) and live **open item count** badges on every list.
- **Items:** Add, edit, toggle done/not done, and delete items. Completed items are visually struck through, muted, and sorted below open items.
- **Stretch Goals Implemented:**
  - **Due dates** on items with automatic **overdue** highlighting
  - **Filter bar** (`All`, `Open`, `Done`) + **Clear completed** action
  - **Dark mode** (follows system preference by default with a persistent light/dark toggle)
  - **Keyboard & screen-reader accessibility** (skip links, semantic landmarks, native `<dialog>`, ARIA labels)
  - **Automated tests & GitHub Actions CI** (`vitest` + Testing Library + lint + build on every push/PR)

## Tech Stack & Hosting

- **Frontend:** React 19, TypeScript, Vite, Lucide Icons
- **Authentication:** Firebase Authentication (Email/Password — passwords are salted and hashed by Firebase Auth, never stored in plain text)
- **Database & Security:** Cloud Firestore (`users/{userId}/lists` and `users/{userId}/items`) protected by strict server-side `firestore.rules` enforcing path-based per-user isolation, schema validation, immutable fields, and default deny-all
- **Hosting:** Firebase Hosting (public HTTPS URL)
- **Testing & CI:** Vitest, React Testing Library, GitHub Actions

## Live URL & Judge Test Account

- **Live URL:** `<ADD_YOUR_FIREBASE_HOSTING_URL_HERE>`
- **Test Account Email:** `<ADD_TEST_ACCOUNT_EMAIL_HERE>`
- **Test Account Password:** `<ADD_TEST_ACCOUNT_PASSWORD_HERE>`

## Running Locally

### Prerequisites
- Node.js 20+ and npm
- A Firebase project with **Authentication (Email/Password)** and **Cloud Firestore** enabled

### Setup Steps
1. Clone the repository and install dependencies:
   ```bash
   git clone <YOUR_REPO_URL>
   cd omnitron-todo
   npm install
   ```
2. Configure environment variables (never commit `.env.local`):
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Firebase Web App credentials in `.env.local` (from Firebase Console → Project Settings → Your apps).
3. Start the local dev server:
   ```bash
   npm run dev
   ```
4. Run lint, automated tests, and production build:
   ```bash
   npm run lint
   npm test
   npm run build
   ```

## Deploying to Firebase Hosting

1. Log in to Firebase CLI and select your project:
   ```bash
   npx firebase-tools@latest login
   npx firebase-tools@latest use --add
   ```
2. Deploy Firestore security rules, Auth config, and Hosting:
   ```bash
   npm run build
   npx firebase-tools@latest deploy --only firestore:rules,hosting
   ```

## Team Git Workflow (`main` & `development`)

This repository follows a structured branching workflow:
- `main`: Production-ready code deployed to the live URL.
- `development`: Integration branch where feature branches (`feat/auth-and-routing`, `feat/lists-and-items`, `feat/ui-darkmode-a11y`, `feat/security-rules-and-ci`) are reviewed and merged before releasing to `main`.

## Known Issues & Limitations

- Password reset by email and drag-and-drop reordering were deferred to keep the core app focused and reliable.
- Requires Firebase environment variables in `.env.local` (or CI build secrets) before building for production.

# Omnitron Tasks

A multi-user to-do list web app built by **Team Omnitron** for the ATF Warm-Up Exercise. Users can create private accounts, manage multiple lists, track open and completed tasks, set due dates, and sync changes across devices in real time.

## Live App & Test Account

- **Live URL:** `https://omnitron-todo-task.web.app` *(update once deployed)*
- **Test Account Email:** *(added after deployment)*
- **Test Account Password:** *(added after deployment)*

## Features

- **Accounts & Auth:** Email/password sign-up, sign-in, sign-out, session persistence across refreshes, and clear inline errors for empty inputs, wrong credentials, and duplicate emails. Signed-out visitors are redirected to the sign-in screen and cannot read any list data.
- **Lists:** Create, rename, and delete lists (with a confirmation dialog). Every list shows a live count of open items.
- **Tasks:** Add, edit, toggle done/not done, and delete tasks. Completed tasks are struck through and moved below open items.
- **Due Dates & Filters:** Optional due dates with overdue highlighting, `All / Open / Done` filters, and a one-click `Clear completed` button.
- **Theme & Accessibility:** Respects system light/dark mode with a manual toggle, keyboard-navigable controls, semantic landmarks, and responsive mobile/desktop layout.

## Stack & Hosting

- **Frontend:** React 19, TypeScript, Vite, Lucide Icons
- **Auth & Database:** Firebase Authentication (Email/Password) and Cloud Firestore
- **Security:** Per-user Firestore rules under `users/{userId}/lists` and `users/{userId}/items` with default deny-all, field validation, and immutable timestamps (`firestore.rules`). Passwords are handled and hashed by Firebase Auth; secrets are kept in `.env.local` (git-ignored).
- **Hosting:** Firebase Hosting (HTTPS)
- **Testing & CI:** Vitest, React Testing Library, Oxlint, GitHub Actions

## Running Locally

### Requirements
- Node.js 20+ and npm
- A Firebase project with **Email/Password Authentication** and **Cloud Firestore** enabled

### Setup
```bash
git clone https://github.com/emmakowu3579-ui/omnitron-todo-task.git
cd omnitron-todo-task
npm install
```

Copy the environment template and add your Firebase Web App credentials:
```bash
cp .env.example .env.local
```

Start the dev server:
```bash
npm run dev
```

### Checks & Build
```bash
npm run lint
npm test
npm run build
```

## Deployment (Firebase Hosting)

```bash
npx firebase-tools@latest login
npx firebase-tools@latest use omnitron-todo-task
npm run build
npx firebase-tools@latest deploy --only firestore:rules,hosting
```

## Branching Workflow

- `main` — stable production branch deployed to Firebase Hosting
- `development` — integration branch where team feature branches are reviewed and merged via Pull Requests before releasing to `main`

## Known Issues

- Drag-and-drop reordering and email password reset are not included in v1.
- A valid `.env.local` file with Firebase Web App keys is required for authentication and Firestore sync to work locally.

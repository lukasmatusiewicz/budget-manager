# Budget Manager

![Tests and Linting](https://github.com/lukasmatusiewicz/budget-manager/actions/workflows/test.yml/badge.svg)

A personal finance tracking web application built with **React 19**, **Vite**, **Redux Toolkit**, and **Firebase** (Authentication, Realtime Database, and Hosting).

---

## Live Demo

- **[Budget Manager on Firebase Hosting](https://budget-manager-e11d2.web.app/)**

---

## Key Features

- **Dashboard:** Displays net balance, monthly income, expenses, budget-limit warnings, recent activity, and skeleton loading states.
- **Transactions & Filtering:** Add/remove transactions, search by description, and filter by date range, min/max amount, and categories.
- **CSV & JSON Export:** Export filtered transactions to CSV (RFC 4180 quoting with formula-injection neutralization) or JSON.
- **Analytics Views:** Category breakdowns, daily/monthly spending trends, income vs. expense, savings rate, and top merchants rendered with **Recharts**.
- **Internationalization (i18n):** Bundled translations for English (`en`), Polish (`pl`), German (`de`), and French (`fr`) via **i18next**.
- **Theming & Accessibility:** Light/dark mode, accent color selection, high-contrast mode, font-size scaling (`13px` / `15px` / `17px`), and reduced-motion support.
- **Cloud Sync:** Email/password authentication with debounced (`300ms`) per-user synchronization to Firebase Realtime Database.

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Redux Toolkit, React Router v7, Framer Motion, Recharts, i18next, Vanilla CSS with CSS custom properties
- **Backend / Hosting:** Firebase Authentication, Firebase Realtime Database, Firebase Hosting
- **Testing & Tooling:** Vitest, React Testing Library, `@vitest/coverage-v8`, ESLint 9, GitHub Actions (Node.js 24)

---

## Architecture Overview

- **Component Structure:** UI components are organized under `src/components/` into `atoms/`, `molecules/`, and `organisms/`, composed by page-level views in `src/views/`.
- **State & Sync Pipeline:** Redux slices (`auth`, `transactions`, `theme`, `accessibility`) hold client state. `useAuth` hydrates user data from RTDB on sign-in, `useFirebaseSync` persists changes via atomic `update()` calls, and `useUIEffects` applies theme/accessibility classes and CSS variables to `<html>`.

---

## Quality Assurance & Testing

Unit and component tests are written with Vitest and React Testing Library using `jsdom` and mocked Firebase/Recharts boundaries where appropriate.

Latest verified run (`npm run test:coverage`):
- **Test Suites:** 53 passed (`53` files)
- **Tests:** 194 passed (`194` assertions/cases)
- **V8 Coverage (`src/**/*.{js,jsx}` excluding tests and `src/main.jsx`):**
  - **Statements:** `92.08%`
  - **Branches:** `81.73%`
  - **Functions:** `86.95%`
  - **Lines:** `93.23%`

CI workflows in `.github/workflows/test.yml` run `npm run lint`, `npm run test:coverage`, and `npm run build` on pushes and pull requests to `main`.

---

## Demo Scope & Known Limitations

- **Portfolio / Demo Application:** This repository is a demonstration project and is not intended as a production financial product or accounting system.
- **RTDB Rules Verification:** `database.rules.json` is versioned in the repository and defines per-user `auth.uid` isolation and validation rules, but it is validated as JSON rather than tested against a live Firebase Emulator in CI.
- **Client-Side Analytics:** All totals, recurring approximations, and chart aggregations are computed client-side in Redux selectors from the loaded user dataset.

---

## Privacy & Data Controls

- **Authentication & Cloud Storage:** User data is stored in Firebase Realtime Database under `users/$uid` (transactions, preferences, budget limits, recurring items, theme, accessibility, and onboarding state) and associated with a Firebase Auth account.
- **Local Browser Cache:** Authenticated user metadata is cached in `localStorage` (`user` key) and cleared on logout.
- **Exports:** CSV and JSON exports are generated client-side from filtered transactions; CSV cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` are prefixed with `'` to mitigate spreadsheet formula injection.
- **Data Deletion:** Users can clear transaction history in Settings (`DangerZone`) or permanently delete both their RTDB user node (`users/$uid`) and Firebase Auth account after password re-authentication.
- **Legal Page:** The `/legal` view displays neutral demo maintainer placeholders (`demo@example.com`).

---

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy the example environment template and fill in your Firebase project values:
   ```bash
   cp .env.example .env
   ```
   Required keys: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_DATABASE_URL`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.

3. **Available scripts:**
   ```bash
   # Start local development server
   npm run dev

   # Run ESLint
   npm run lint

   # Run unit/component tests
   npm test

   # Run tests with V8 coverage report
   npm run test:coverage

   # Build production bundle
   npm run build

   # Preview production build locally
   npm run preview
   ```

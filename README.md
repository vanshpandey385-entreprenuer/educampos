# Efficht v13 — School Management (separate frontend and backend)

```
efficht/
  frontend/   The website (Next.js): pages, screens, styles. Never touches the database.
  backend/    The API server (Node): login, rules, database, file storage.
  shared/     Types and tiny helpers both sides use (domain.ts, school.ts, date.ts, credentials.ts).
  docs/       ARCHITECTURE.md
```

The browser only talks to the frontend. The frontend passes every `/api/...` request on to the backend
(`BACKEND_URL`, see `frontend/next.config.js`), so the login cookie stays on one site.

## Run it

```bash
npm run install:all                      # installs root, backend and frontend
cp backend/.env.example backend/.env     # optional: DATABASE_URL, SESSION_SECRET
cp frontend/.env.example frontend/.env.local
npm run dev                              # backend on :4000 and frontend on :3000
```

Open http://localhost:3000 and click **Fill demo credentials** on the login page.
(Without `DATABASE_URL` the backend saves to `backend/.data/efficht.json`. Add `DB_DRIVER=memory` to keep it in RAM only.)

| Command (from `efficht/`) | What it does                                   |
| ------------------------- | ---------------------------------------------- |
| `npm run dev`             | Run backend and frontend in development mode   |
| `npm run build`           | Build both for production                      |
| `npm start`               | Run both production builds                     |
| `npm run typecheck`       | Type-check both                                |

Each side also runs alone: `npm run dev --prefix backend`, `npm run dev --prefix frontend`.

## Folder map

```
frontend/src/
  app/            Next.js routes. One folder per page: (app)/students/page.tsx = /students
  features/       One folder per feature (students, fees, attendance, ...): components/, hooks/, utils/, config/
  shared/         components/ (buttons, cards, charts), layout/ (Shell), lib/ (CSV, money), routing/
  store/          Browser-side data store and the fetch wrapper
  config/         Menus per role, page titles, page addresses
  styles/         tokens.css = colours. Other CSS files are split by area
frontend/tools/   Browser tests (Playwright)
backend/src/
  index.ts        Starts the server
  app.ts          The list of API addresses (one line each)
  routes/         What each address does: auth.ts, data.ts, files.ts
  auth/           Login check + signed cookie
  data/           Who can see what (scope.ts), who can change what (rules.ts, applyPatch.ts)
  db/             Database drivers (postgres, file, memory) + demo seed data
  files/          Homework PDF storage
  http/           Request cookies and JSON answers
  config/         Environment settings
backend/tools/    API tests
shared/           domain.ts, school.ts, date.ts, credentials.ts
```

Rule: `frontend/` never imports from `backend/`, and `backend/` never imports from `frontend/`. Both may import `shared/`.

## Where do I change...

| I want to...                         | Edit this                                                     |
| ------------------------------------ | ------------------------------------------------------------- |
| Change colours                       | `frontend/src/styles/tokens.css`                              |
| Add or rename a menu item            | `frontend/src/config/navigation.ts`                           |
| Make a menu item open a page         | `frontend/src/app/(app)/<page>/page.tsx`                      |
| Change page titles                   | `frontend/src/config/pageInfo.ts`                             |
| Add an API address                   | `backend/src/routes/*.ts` and one line in `backend/src/app.ts`|
| Change who may edit what             | `backend/src/data/rules.ts`                                   |
| Change who may see what              | `backend/src/data/scope.ts`                                   |
| Change demo schools / students       | `backend/src/db/seed.ts`                                      |
| Change login wording                 | `frontend/src/features/auth/config/loginCopy.ts`              |
| Change classes, sections, subjects   | `shared/school.ts`                                            |
| Add a data shape                     | `shared/domain.ts`                                            |

## Features added in this version

* **Admin, Classes:** add a new class or section (for example 6 D), with optional teachers per subject.
* **Homework PDFs:** students add a PDF of their written homework. The teacher is notified, opens the file,
  and approves it or marks it not approved with a remark. The student is notified of the decision.

* **Page addresses:** every page has its own URL, like a normal website (`/dashboard`, `/students`, `/fees` …).
  The back button works, `/login` shows when signed out, and unknown `/api/...` addresses return 404.
  Each page is a real Next.js route (`frontend/src/app/(app)/<page>/page.tsx`); menu ids map to addresses in `frontend/src/config/paths.ts`.
* **Feature control (Super Admin):** pick a school, then one of three buttons (Parents / Students, Teachers, Admins)
  to see that role's features and switch each on or off. Switches are saved in the school's `off` list as
  `"Role:pageId"` (for example `"Teacher:resources"`). Rules: `frontend/src/config/featureAccess.ts`.
* **Fee structure (Admin, Fees page):** the admin sets the fee for each class (Class 1 to 12, not each section).
  *Monthly* is the amount in the parent's month schedule. *Term* is the amount on unpaid fee records; saving it
  updates unpaid records of that class, and paid records never change. Server checks: `backend/src/data/feeRules.ts`.
* **Student profile from any name (Admin):** a student's name is a link wherever it appears in the Admin screens
  (Students, Fees, Attendance, Library, Transport, Leaves, Analytics). Code: `StudentProfileProvider.tsx`.
* **Admin menu:** the Homework item was removed from the Admin menu (teachers and students still use it).
* **Phones:** the bell lists and counts every notice, pop-ups scroll instead of being cut, and wide tables
  scroll sideways inside their card. Phone rules are at the end of `frontend/src/styles/responsive.css`.

## Design system

The look is teal. All colours live in `frontend/src/styles/tokens.css` (light values and dark values side by side),
so changing a colour there changes the whole app in both modes.

| Token          | Colour    | Used for                          |
| -------------- | --------- | --------------------------------- |
| Primary teal   | `#147F7A` | Buttons, active items, charts     |
| Deep teal      | `#105C59` | Sidebar, headings, welcome banner |
| Mint           | `#BDE9DC` | Soft backgrounds, highlights      |
| Lemon          | `#E9D85B` | Small highlights only             |
| Background     | `#F4F8F7` | App background                    |
| Slate          | `#354B50` | Text and labels                   |
| Border         | `#E5ECEA` | Dividers and card borders         |

* **Light / dark mode:** the sun/moon button in the top bar. The choice is remembered in the browser.
* **Collapsible sidebar:** the arrow button next to the logo (desktop). On phones the menu is a drawer.
* **Reusable pieces** (`frontend/src/shared/components`): `Card`, `Stat`, `Pill`, `Progress`, `Modal`, `ConfirmDialog`
  (with the `useConfirm` hook), `Pager`, `SearchBox`, `Empty`, `LoadingState`, `ErrorState`, and the charts
  `ColumnChart`, `DonutChart`, `StackedBar` (plain SVG and CSS, no chart library).

## Dashboards (one per role)

Each dashboard is a small component that only draws; the numbers come from a hook that reads the real data.

| Role          | Screen (`frontend/src/features/dashboard/components/`) | Numbers come from (`hooks/`) |
| ------------- | ---------------------------------------------- | ----------------------------- |
| Super Admin   | `SuperOverview.tsx` + `super/`                 | `useSuperDashboard.ts`        |
| School Admin  | `AdminOverview.tsx` + `admin/`                 | `useAdminDashboard.ts`        |
| Teacher       | `TeacherOverview.tsx` + `teacher/`             | `useTeacherDashboard.ts`      |
| Student       | `StudentOverview.tsx` + `family/`              | `useFamilyDashboard.ts`       |
| Parent        | `ParentOverview.tsx` + `family/`               | `useFamilyDashboard.ts`       |

There is no "Principal" role in the backend. The Admin dashboard shows the school-wide view.

## Testing tools

Start both servers (see "Run it"), then run with `BASE=http://localhost:3000` (the frontend address; the tests reach the
backend through it). Use a fresh database for `api-test.js` and `qa-changes.js`. These need Playwright (`npm i -g playwright`).

| Command                                  | What it checks                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| `node backend/tools/api-test.js`         | Backend rules and permissions                                             |
| `node backend/tools/qa-changes.js`       | Feature control, fee structure rules (fresh database)                     |
| `node frontend/tools/qa-routes.js`       | Page addresses: direct URL, refresh, back/forward, 404, redirects, role guards |
| `node frontend/tools/smoke.js`           | Every role signs in and opens every page                                  |
| `node frontend/tools/smoke-features.js`  | Add class and the homework PDF flow in a real browser                     |
| `node frontend/tools/qa-layout.js`       | Every page, every role, phone and desktop, light and dark: errors, overflow |
| `node frontend/tools/qa-confirm.js`      | Confirm dialog: cancel keeps, remove deletes, no browser popup            |
| `SHOTS=/folder node frontend/tools/qa-phone.js` | Every page at 390 px wide: sideways overflow                      |
| `OUT=/folder node frontend/tools/screenshots.js` | Screenshots of key screens                                       |

## Database (PostgreSQL / Neon)

Set `DATABASE_URL` and the app saves everything in PostgreSQL. The table is created for you, and the
demo data is added the first time the app starts.

1. Create a free project at https://neon.com and copy its connection string (Dashboard, **Connect**).
2. Local: put it in `backend/.env` (or export it) as `DATABASE_URL=...` and run `npm run dev`.
3. Hosting: deploy `backend/` to any Node host (Render, Railway, Fly) with `DATABASE_URL` and `SESSION_SECRET` set,
   and deploy `frontend/` (for example on Vercel) with `BACKEND_URL` pointing at the backend.

Without `DATABASE_URL`: the backend saves to `backend/.data/efficht.json`.

Several backend copies can share one database: before each request the app checks which
collections changed and downloads only those. If two people edit the same collection at the same
instant, the last save wins.

## Security notes

* Logins are checked on the server. Student and parent passwords are verified. Teacher, admin and
  platform accounts only need to exist (demo behaviour). Add real passwords before real use.
* The login cookie is signed (HMAC) and `httpOnly`. Set a long random `SESSION_SECRET` in production.
* The server only sends each person the rows they may see, and rejects changes they may not make.
* Remove the `/api/demo-login` route (`demoLogin` in `backend/src/routes/data.ts` and its line in `backend/src/app.ts`) before real use.

## Push to GitHub

The repository root is the `efficht/` folder (it holds `frontend/`, `backend/`, `shared/`, `docs/`). Then:

```bash
git add -A
git commit -m "Efficht v13: frontend and backend split"
git push
```

# JIHC Portal — Frontend

Unified digital platform of Jambyl Innovation High College: schedule, grades,
attendance, announcements, Grade Sync for teachers, and an admin overview.

Stack: React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Motion,
Lucide, Recharts, React Hook Form + Zod.

## Run

Requires Node.js 20+.

```bash
cd frontend
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
npm run dev               # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server with HMR |
| `npm run build` | type check + production build into `dist/` |
| `npm run preview` | serve the production build locally |
| `npm run lint` | oxlint |

## Environment

| Variable | Default | Meaning |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | backend base URL |
| `VITE_USE_MOCKS` | `true` | `true` = demo data in the browser, `false` = real backend |

## Demo access

On `/login`, pick **Student**, **Teacher** or **Administration** under *Demo Access*.
Demo sessions use fictional test data only; real permissions are decided by the backend.
For presentations, demo sessions pretend it is 10:35 today so the current lesson
is highlighted (toggle in *Settings*).

Mock email login also works: `azkhar.saparova@demo.jihc.kz` (student), `erlan.zhumabekov@demo.jihc.kz` (teacher),
`dinara.abdieva@demo.jihc.kz` (admin) with the password `demo1234`.

EduPage and SmartNation integrations are **demo only**: no grades are sent anywhere
and no third-party credentials are collected. On the platforms step of Grade Sync you can
simulate a SmartNation failure to see partial success and retry.

## Structure

```
src/
  components/   ui kit (Button, Card, Modal, Tabs…), shared, navigation
  features/     domain blocks: auth, landing, dashboard, schedule, integrations/gradeSync, admin…
  pages/        route screens (student/, teacher/, admin/)
  services/     API layer: one http + one mock implementation per domain
  mocks/        fictional demo data (used only by services)
  locales/      ru / kz / en
  styles/       design tokens and base styles
  types/        API contracts shared with the backend
```

The UI calls only `services/*`. Switching `VITE_USE_MOCKS` swaps the implementation
without touching components. The backend contract is described in
[API_REQUIREMENTS.md](API_REQUIREMENTS.md).

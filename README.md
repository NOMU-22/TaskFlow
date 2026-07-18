# TaskFlow — Premium Full-Stack Task Management

A production-ready, multi-user task management application built with **React + Vite + Tailwind CSS** on the frontend and **Supabase (Postgres + RLS + Auth)** as the backend. Deployable to Vercel in minutes.

> **Note on stack:** The original spec called for Node/Express + MongoDB Atlas. This environment runs a Vite + Supabase stack, so the backend is implemented with Supabase Postgres, Row Level Security, and Supabase Auth — delivering the same features (per-user isolation, JWT sessions, password reset, secure storage) with less operational overhead. The frontend architecture (controllers → services → hooks → components) remains clean and scalable.

## Features

### Authentication
- Email/password signup, login, logout
- Forgot password + reset password via email
- Sessions persist across refreshes
- Protected routes + session expiration handling
- bcrypt-equivalent hashing (Supabase Auth)
- JWT-based sessions

### User Profile
- Full name, email, join date, last login
- Avatar upload (Supabase Storage)
- Editable profile
- Live stats: total / completed / pending / productivity score

### Task Management
- Full CRUD with per-user isolation (RLS enforced)
- Fields: title, description, due date, priority (low/medium/high/critical), category, status, tags, color label, attachment URL, recurrence
- Status: pending, in progress, completed, archived
- Duplicate, archive, restore, delete permanently
- Bulk delete / complete / archive
- Search (title, description, category, tags)
- Filters: pending, completed, high priority, today, tomorrow, this week, overdue, archived
- Sorting: newest, oldest, priority, alphabetical, due date
- Pagination

### Dashboard
- Stat cards (total, completed, pending, overdue, today, completion %)
- Productivity score (animated SVG ring)
- Charts (Chart.js): completion pie, tasks per category, weekly progress, 6-month productivity trend
- Upcoming deadlines list
- Built-in Pomodoro timer

### Kanban Board
- Drag & drop between To Do / In Progress / Completed / Archived
- Reorder within columns

### Calendar
- Monthly calendar view with tasks on dates
- Click a date to see its tasks

### Premium Features
- Recurring tasks (daily / weekly / monthly / yearly)
- Reminders: browser notifications for overdue, toasts for today/tomorrow
- Subtasks (checklist) — see task detail
- Notes per task — see task detail
- Activity log per task
- Pomodoro timer (25 min focus / 5 min break)
- Focus mode (one task at a time)
- Export tasks to CSV
- Import tasks from CSV
- Keyboard shortcuts (N, /, D, T, K, C, F, P)
- Dark mode (remembered)
- Responsive (mobile bottom nav, desktop sidebar)
- Glassmorphism, gradients, skeleton loading, empty states, 404 page

## Tech Stack
- **Frontend:** React 18, Vite 5, TypeScript, Tailwind CSS, React Router, React Hook Form, Framer Motion, React Hot Toast, Lucide React, Chart.js + react-chartjs-2, @dnd-kit, date-fns
- **Backend:** Supabase (Postgres + Row Level Security + Auth + Storage)

## Getting Started

### Prerequisites
- Node.js 18+
- A Supabase project (URL + anon key)

### Install
```bash
npm install
```

### Environment
Create `.env`:
```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Develop
```bash
npm run dev
```

### Build
```bash
npm run build
npm run preview
```

### Typecheck & Lint
```bash
npm run typecheck
npm run lint
```

## Database Schema

Managed via Supabase migrations (applied through the Supabase MCP `apply_migration` tool). Tables:

- `profiles` — extends `auth.users` (full_name, avatar_url, created_at, last_login_at)
- `tasks` — owner-scoped tasks with priority/status/due_date/tags/recurrence
- `subtasks` — checklist items per task
- `task_notes` — free-form notes per task
- `task_activity` — immutable activity log per task

All tables have RLS enabled with owner-scoped policies (`auth.uid() = user_id`). Child tables are scoped via `EXISTS` subqueries against the parent `tasks` table.

## API Architecture

The frontend talks to Supabase directly through a typed service layer:
- `src/lib/supabaseClient.ts` — singleton client
- `src/lib/taskService.ts` — task/subtask/note/activity CRUD
- `src/hooks/useTasks.ts` — React state + toasts
- `src/context/AuthContext.tsx` — session, profile, auth methods

## Deployment

### Frontend (Vercel)
1. Push this repo to GitHub
2. Import into Vercel
3. Set env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
4. Build command: `npm run build` • Output: `dist`

### Database (Supabase)
1. Create a Supabase project
2. Apply the migration (schema + RLS) via the Supabase MCP or dashboard SQL editor
3. Create a public Storage bucket named `avatars` for profile uploads

## Folder Structure
```
src/
  components/      # Reusable UI (TaskCard, modals, layout, timers)
  context/         # Auth + Theme providers
  hooks/           # useTasks, useReminders, useKeyboardShortcuts
  lib/             # supabaseClient, taskService, utils
  pages/           # Route-level pages
  types/           # Shared TypeScript types
public/            # favicon, PWA manifest
```

## Future Improvements
- Admin panel (architecture is ready — add an `is_admin` claim and admin routes)
- Real-time collaboration via Supabase channels
- Email notifications via Supabase Edge Functions
- Native mobile app via React Native (reuse the service layer)
- Task templates and recurring task auto-generation
- Full offline sync with conflict resolution

## Screenshots
Add screenshots here after deployment:
- Dashboard
- Kanban board
- Calendar view
- Focus mode
- Dark mode
# TaskFlow
# TaskFlow
# TaskFlow

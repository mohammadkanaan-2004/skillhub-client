# SkillHub Frontend

React + Vite single-page application for the SkillHub Training Academy platform.

## Tech Stack

- **Framework:** React 19
- **Router:** React Router DOM 7
- **Build tool:** Vite 6 with SWC
- **Styling:** Pure CSS with custom design tokens (no CSS-in-JS, no Tailwind)

## Prerequisites

- Node.js 18+
- A running instance of [skillhub-server](https://github.com/mohammadkanaan-2004/skillhub-server)

## Setup

```bash
# 1. Clone the repository
git clone https://github.com/mohammadkanaan-2004/skillhub-client.git
cd skillhub-client

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.sample .env
# Edit .env — set VITE_API_BASE to point at your running backend

# 4. Start the dev server
npm run dev
```

## Environment Variables

| Variable         | Description                     | Example                         |
|------------------|---------------------------------|---------------------------------|
| `VITE_API_BASE`   | Base URL of the backend API     | `http://localhost:5000/api`     |
| `VITE_ADVICE_API` | Advice Slip API URL (optional)  | `https://api.adviceslip.com/advice` |

## Build for Production

```bash
npm run build    # outputs to dist/
npm run preview  # preview the production build locally
```

## Project Structure

```
skillhub-client/
├── public/
├── src/
│   ├── api/               One file per backend domain (http.js + per-resource)
│   ├── auth/              Session helpers + RequireRole route guard
│   ├── components/
│   │   ├── common/        Shared UI: StatCard, SectionCard, PageHeader, PrimaryButton, Tabs
│   │   ├── form/          TextInput, SelectInput, FormCard
│   │   ├── navigation/    AdminSidebar, StudentSidebar
│   │   ├── admin/         CoursesTable, EnrolledStudentsTable
│   │   ├── student/       CourseCard, ProgressBar
│   │   └── profile/       ProfileCard
│   ├── layouts/           AdminLayout, StudentLayout, CourseViewLayout
│   ├── pages/
│   │   ├── landing/       Public marketing page
│   │   ├── auth/          Login, Signup
│   │   ├── admin/         Dashboard, Courses, Students, Enrollments
│   │   └── student/       Dashboard, Courses, MyCourses, CourseView, Profile
│   ├── routes/            AppRoutes.jsx — all routes in one file
│   ├── services/          adviceService.js
│   └── styles/            tokens.css (design tokens), globals.css
├── index.html
└── vite.config.js
```

## User Roles & Routes

| Role    | Protected Routes                                                    |
|---------|---------------------------------------------------------------------|
| Admin   | /admin/dashboard, /admin/courses, /admin/students, /admin/enrollments |
| Student | /student/dashboard, /student/courses, /student/my-courses, /student/profile |

## Auth Flow

1. User submits login form → `POST /api/auth/login`
2. Backend returns `{ ok, token, user: { id, role, studentId, email } }`
3. Session stored in `localStorage` under key `skillhub_session_v1`
4. `RequireRole` component guards each section — redirects to `/login` if not authenticated or wrong role

## Design Tokens

Primary color: `#4F46E5` (Indigo). All colors, spacing, shadows, and border radii are defined as CSS custom properties in `src/styles/tokens.css`.

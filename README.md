# SkillHub Frontend

React + Vite frontend for the SkillHub Training Academy platform.

## Tech Stack
- React 19
- React Router DOM 7
- Vite
- Pure CSS (design tokens + global styles)

## Setup

```bash
cp .env.sample .env
# Edit .env — set VITE_API_BASE=http://localhost:5000/api
npm install
npm run dev
```

## Folder Structure

```
src/
  api/            HTTP abstraction layer (one file per domain)
  auth/           Session management + route guard
  components/
    common/       PageHeader, StatCard, SectionCard, PrimaryButton, Tabs
    form/         TextInput, SelectInput, FormCard
    navigation/   AdminSidebar, StudentSidebar
    admin/        CoursesTable, EnrolledStudentsTable
    student/      CourseCard, ProgressBar
    profile/      ProfileCard
  layouts/        AdminLayout, StudentLayout
  pages/
    landing/      Public marketing page
    auth/         Login, Signup
    admin/        Dashboard, Courses, Students
    student/      Dashboard, Courses, MyCourses, CourseView, Profile
  routes/         AppRoutes.jsx (all routes in one file)
  styles/         tokens.css, globals.css
```

## Roles & Routes

| Role    | Routes |
|---------|--------|
| Admin   | /admin/dashboard, /admin/courses, /admin/students |
| Student | /student/dashboard, /student/courses, /student/my-courses, /student/profile |

## Auth Flow
1. Login → POST /api/auth/login → returns `{ ok, user: { id, role, studentId } }`
2. Session stored in localStorage under key `skillhub_session_v1`
3. `RequireRole` HOC guards routes — redirects to /login if not authenticated

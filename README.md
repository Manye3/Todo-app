# Next.js + Strapi Todo App

A full-stack Todo application built for the authentication and private task management assignment. Users can sign up, sign in, and manage their own todos. The frontend is built with Next.js 14 App Router and Tailwind CSS. The backend is Strapi v5 with a custom Todo controller that enforces per-user ownership from the JWT.

## Features

- User registration with username, email, and password
- User login using Strapi Users & Permissions auth
- JWT stored in a cookie named `token`
- Protected dashboard route using Next.js middleware
- Redirect logged-in users away from `/signin` and `/signup`
- Create, read, update, and delete todos
- Toggle todos between `Pending` and `Completed`
- Completed todos use line-through and reduced opacity styling
- Loading and error states for auth and todo actions
- API calls separated from UI components in `lib/api.js`
- Backend ownership protection using `ctx.state.user`

## Tech Stack

- Frontend: Next.js 14, React, Tailwind CSS
- Backend: Strapi v5, SQLite, Users & Permissions plugin
- Auth: Strapi JWT stored in browser cookies

## Project Structure

```text
app/
  signup/page.js       Sign up page
  signin/page.js       Sign in page
  dashboard/page.js    Protected Todo dashboard
  layout.js            Root layout and AuthProvider
context/
  AuthContext.js       Global auth state and cookie session restore
lib/
  api.js               All frontend API calls
middleware.js          Route protection
backend/
  src/api/todo/        Strapi Todo content type, routes, service, controller
  src/index.js         Authenticated role Todo permissions bootstrap
```

## Backend Setup

Install dependencies:

```bash
cd backend
npm install
```

Create backend environment variables:

```bash
copy .env.example .env
```

Start Strapi:

```bash
npm run develop
```

Open the Strapi admin panel:

```text
http://localhost:1337/admin
```

On first launch, create a Strapi admin user. This admin user is only for managing the backend. Todo app users are created from the frontend signup page.

## Frontend Setup

Install dependencies from the project root:

```bash
npm install
```

Create frontend environment variables:

```bash
copy .env.example .env.local
```

Start Next.js:

```bash
npm run dev
```

Open the app:

```text
http://localhost:3000
```

## Demo Flow

1. Start Strapi on `http://localhost:1337`.
2. Start Next.js on `http://localhost:3000`.
3. Visit `/signup` and create a user.
4. Sign in with the new account.
5. Add a todo from the dashboard.
6. Click the todo to toggle it between pending and completed.
7. Delete a todo.
8. Log out and confirm `/dashboard` redirects to `/signin`.

## Security Notes

The frontend sends the current user ID in the create and fetch requests because the assignment includes that API shape. The backend does not trust that value.

The custom Strapi controller at `backend/src/api/todo/controllers/todo.js` uses `ctx.state.user`, which comes from the JWT, to:

- assign the todo owner during create
- filter todos during find
- block findOne, update, and delete for todos owned by another user

This prevents a user from accessing another user's todos by manually changing API calls.

## Important API Routes

```text
POST   /api/auth/local/register
POST   /api/auth/local
GET    /api/users/me
GET    /api/todos?filters[user][id][$eq]=<USER_ID>&populate=*
POST   /api/todos
PUT    /api/todos/<TODO_DOCUMENT_ID>
DELETE /api/todos/<TODO_DOCUMENT_ID>
```

All Todo API requests include:

```text
Authorization: Bearer <JWT>
```

## Scripts

Frontend scripts from the project root:

```bash
npm run dev
npm run build
npm run start
```

Backend scripts from `backend/`:

```bash
npm run develop
npm run build
npm run start
```

## Requirement Checklist

- Next.js 14 App Router frontend: done
- Tailwind CSS styling: done
- Strapi v5 backend: done
- Todo collection type: done
- User has many Todos relation: done
- Authenticated Todo permissions: done
- Signup and signin: done
- JWT cookie auth: done
- Middleware route protection: done
- Todo CRUD: done
- Modular API layer: done
- Loading and error states: done
- Strict backend ownership policy: done

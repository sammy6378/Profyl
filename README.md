# Profyl

Profyl is a full-stack career profile platform for creating professional profiles, building and publishing resumes, writing cover letters, tracking job applications, and monitoring career activity.

## Features

- Profile management for personal details, experience, education, skills, projects, and certifications
- Resume builder with reusable templates and drag-and-drop ordering
- Public, shareable resume pages
- Cover letter editor and public share links
- Kanban-style job application tracker
- Public profile and document analytics
- Email verification and password reset
- Free, Pro, and Enterprise subscription plans
- Stripe and M-Pesa billing integrations
- Coupon and student verification support

## Tech Stack

**Client**

- React 19
- TypeScript
- Vite
- React Router
- TanStack Query
- Zustand
- Tailwind CSS
- Radix UI
- Framer Motion
- Recharts
- Stripe Elements

**Server**

- NestJS 11
- TypeScript
- Prisma 7
- PostgreSQL
- Passport and JWT
- Stripe
- M-Pesa
- Nodemailer

## Project Structure

```text
Profyl/
├── client/   # React and Vite web application
└── server/   # NestJS API and Prisma database layer
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL

### Server

```bash
cd server
npm install
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

Create `server/.env` with the required configuration:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE"
PORT=8000

JWT_ACCESS_SECRET="replace-with-a-secure-secret"
JWT_ACCESS_EXPIRATION_TIME="15m"
JWT_REFRESH_SECRET="replace-with-a-secure-secret"
JWT_REFRESH_EXPIRATION_TIME="7d"

APP_URL="http://localhost:8000"

SMTP_SERVER="smtp.example.com"
SMTP_HOST="smtp.example.com"
SMTP_PORT=587
SMTP_LOGIN="your-smtp-user"
SMTP_PASSWORD="your-smtp-password"
SMTP_EMAIL="noreply@example.com"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

MPESA_CONSUMER_KEY="..."
MPESA_CONSUMER_SECRET="..."
MPESA_SHORTCODE="..."
MPESA_PASSKEY="..."
MPESA_KES_PER_USD="..."
```

The API uses `http://localhost:8000/api` by default.

### Client

```bash
cd client
npm install
npm run dev
```

Create `client/.env` if you need to override the default API or Stripe settings:

```env
VITE_API_BASE_URL="http://localhost:8000/api"
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

The Vite development server is available at `http://localhost:5173`.

## Scripts

### Client

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

### Server

```bash
npm run start:dev
npm run build
npm run start:prod
npm run test
npm run test:e2e
npm run lint
```

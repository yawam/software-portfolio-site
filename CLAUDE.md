# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server (Next.js)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
npx prisma studio         # Open Prisma GUI to inspect/edit database
npx prisma db push        # Push schema changes to database
npx prisma generate       # Regenerate Prisma client after schema changes
```

## Architecture

**Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + PostgreSQL (Render)

**Authentication:** NextAuth with Google OAuth. Admin access is email-gated — `src/lib/authOptions.ts` checks if the logged-in email exists in the `Admin` table via `isAdmin()`.

**Data layer:** All Prisma queries go through `src/lib/dbCalls.ts`. The Prisma singleton is in `src/lib/prisma.ts` to prevent dev-mode connection leaks. API routes handle mutations; `dbCalls.ts` functions are used for server-side reads in page components.

**Database models:** `Project`, `Clone`, `Recommendation`, `Admin` — defined in `prisma/schema.prisma`.

**API routes** live in `src/app/api/`:
- `projects/` and `clones/` — CRUD, admin-only for writes
- `recommendations/[id]/(approve|decline|edit|delete)` — admin recommendation workflow
- `chat/` — OpenAI GPT-4o-mini endpoint; system prompt loaded from `src/app/api/chat/prompt.md`
- `email/` — Resend API
- `uploadthing/` — file upload handling (images for projects)

**Path alias:** `@/*` maps to `./src/*`

**Image domains allowed** (next.config.mjs): `utfs.io`, `axl8uyhwd5.ufs.sh`, `lh3.googleusercontent.com`

## Key Patterns

- **Rich text:** Project descriptions use React Quill for editing (`ProjectRichTextEditor`) and `RichTextPreview` for display. Quill styles are injected globally in `globals.css`.
- **File uploads:** `ImageUpload` component wraps Uploadthing; images are stored on Uploadthing CDN.
- **Toasts:** `react-hot-toast` is set up globally in the root layout — use `toast.success()` / `toast.error()` anywhere.
- **Dark theme:** Global gradient background (`from-gray-800 via-gray-900 to-black`) defined in `globals.css`. Use the CSS variable-based color tokens from the Tailwind config for consistency.
- **Mobile nav:** The navbar switches between a top nav (desktop) and a bottom nav (mobile) — both live in `src/components/navbar.tsx`.

## Environment Variables

Required in `.env`:
```
DATABASE_URL          # PostgreSQL connection string
GOOGLE_CLIENT_ID      # Google OAuth
GOOGLE_CLIENT_SECRET
NEXTAUTH_URL          # e.g. http://localhost:3000
NEXTAUTH_SECRET
OPENAI_API_KEY        # For /aiassistant chat
UPLOADTHING_TOKEN     # For image uploads
RESEND_API_KEY        # For email
```

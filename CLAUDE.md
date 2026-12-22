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

**Stack:** Next.js 14 (App Router) + TypeScript + Tailwind CSS + Prisma + PostgreSQL (Supabase, accessed only through Prisma)

**Authentication:** NextAuth with Google OAuth. Admin access is email-gated — `src/lib/authOptions.ts` checks if the logged-in email exists in the `Admin` table via `isAdmin()`.

**Data layer:** All Prisma queries go through `src/lib/dbCalls.ts`. The Prisma singleton is in `src/lib/prisma.ts` to prevent dev-mode connection leaks. API routes handle mutations; `dbCalls.ts` functions are used for server-side reads in page components.

**Database models:** `Project`, `Clone`, `Recommendation`, `Admin`, `ChatUsage` (per-user daily AI assistant usage) — defined in `prisma/schema.prisma`.

**API routes** live in `src/app/api/`:
- `projects/` and `clones/` — CRUD, admin-only for writes
- `recommendations/` — POST requires sign-in and a photo; recommender email comes from the session
- `recommendations/[id]/(approve|decline|delete|request-photo)` and `recommendations/request-photos` — admin only; `edit` — the recommender only
- `chat/` — Claude Haiku 5.5 (Anthropic SDK) endpoint, signed-in users only, daily caps in `src/lib/chatLimits.ts`; system prompt loaded from `src/app/api/chat/prompt.md`
- `uploadthing/` — file upload handling (images for projects)

**Path alias:** `@/*` maps to `./src/*`

**Image domains allowed** (next.config.mjs): `utfs.io`, `axl8uyhwd5.ufs.sh`, `lh3.googleusercontent.com`

## Key Patterns

- **Database:** a daily Vercel cron (`vercel.json`) calls `/api/test-db` so the free Supabase project doesn't pause from inactivity. Don't enable Supabase's Data API or add `NEXT_PUBLIC_SUPABASE_*` keys; all access goes through Prisma on the server.

- **Email:** sent only from server code via `src/lib/email.ts` (Resend). Never add a public API route that sends email with caller-supplied recipients or content; escape user text with `escapeHtml`.
- **Privacy:** never pass `recommender_email` (or other emails) into client component props; compute flags like `isOwner` on the server.

- **Rich text:** Project descriptions use React Quill for editing (`ProjectRichTextEditor`) and `RichTextPreview` for display. Quill styles are injected globally in `globals.css`.
- **File uploads:** `ImageUpload` component wraps Uploadthing; images are stored on Uploadthing CDN.
- **Toasts:** `react-hot-toast` is set up globally in the root layout — use `toast.success()` / `toast.error()` anywhere.
- **Dark theme:** Global gradient background (`from-gray-800 via-gray-900 to-black`) defined in `globals.css`. Use the CSS variable-based color tokens from the Tailwind config for consistency.
- **Mobile nav:** The navbar switches between a top nav (desktop) and a bottom nav (mobile) — both live in `src/components/navbar.tsx`.

## Environment Variables

Required in `.env`:
```
DATABASE_URL          # Supabase transaction pooler (port 6543); MUST end with ?pgbouncer=true&connection_limit=1
DIRECT_URL            # Supabase session pooler (port 5432); used by prisma db push / migrations
GOOGLE_CLIENT_ID      # Google OAuth
GOOGLE_CLIENT_SECRET
NEXTAUTH_URL          # e.g. http://localhost:3000
NEXTAUTH_SECRET
ANTHROPIC_API_KEY     # For /aiassistant chat (Claude)
UPLOADTHING_TOKEN     # For image uploads
RESEND_API_KEY        # For email
```

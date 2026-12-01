# JobFitTracker — Multi-User Career Journal & Application Manager

> *"Your Job Search. Organized. Your Next Opportunity. Closer."*

JobFitTracker is a multi-user SaaS job application management platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase PostgreSQL**, **Supabase Auth**, **Supabase Storage**, **Recharts**, **Framer Motion**, and **@dnd-kit**.

## Supabase Setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. In `.env.local` (for local development) and Vercel Project Environment Variables (for production), set:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
   ```
3. Run the SQL migrations in order inside the **Supabase SQL Editor**:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_storage_resumes.sql`
4. In **Supabase Authentication → URL Configuration**, add:
   - **Site URL**: `https://your-production-domain.vercel.app` (or `http://localhost:3000` locally)
   - **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://your-production-domain.vercel.app/auth/callback`

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the public landing page.

## Production Build & Vercel Deployment

- **Framework Preset**: Next.js
- **Root Directory**: `Chapter_6_Branding_and_Profile_building_with_AI_Agent/JobFItTracker`
- **Build Command**: `npm run build`
- **Install Command**: `npm install`
- **Required Env Vars**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

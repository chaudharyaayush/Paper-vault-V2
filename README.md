# PaperVault

A React + Vite academic archive for browsing previous-year question papers by department, course, semester, and subject. Paper PDFs are stored in Supabase Storage; catalogue and paper metadata are read from Supabase.

## Local development

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and browser-safe publishable (or legacy anon) key.
4. Install dependencies and start Vite:

```bash
npm ci
npm run dev
```

## Production build

```bash
npm ci
npm run build
npm run preview
```

The build output is `dist/`. GitHub Actions runs the production build on pull requests and pushes to the maintained branches.

## Deploy to Vercel

- Import this GitHub repository into Vercel.
- Framework preset: **Vite**.
- Build command: `npm run build`.
- Output directory: `dist`.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Vercel project environment settings.
- Redeploy after setting or changing environment variables.

The included `vercel.json` rewrites app routes to `index.html`, so refreshing nested React Router routes does not return a 404.

## Supabase configuration

Required browser environment variables:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

These values are delivered to the browser. **Never** put a Supabase service-role or secret key in a `VITE_*` variable or commit it to this repository.

The frontend expects the following catalogue tables: `departments`, `courses`, `semesters`, `subjects`, and `papers`. PDF objects use the Storage bucket named `papers`. The papers flow creates signed download URLs, so Storage policies must permit the intended read flow.

## Administrator access

The admin interface accepts only a Supabase Auth user whose trusted `app_metadata.role` is `admin`. Assign this claim using the Supabase Admin API from a trusted server or secure administrative environment, never from frontend code or user-editable metadata:

```js
await supabase.auth.admin.updateUserById(userId, {
  app_metadata: { role: "admin" }
});
```

The service-role key used for this operation must remain server-side.

**Production security gate:** client-side role checks are not a security boundary. Enable and verify Row Level Security on all relevant tables and policies on the `papers` Storage bucket. Public visitors should have only the intended catalogue and published-paper read access. Restrict paper insert/update/delete and file upload/delete to administrators with the trusted role claim. Confirm actual schema, bucket settings, and policies in the target Supabase project, then test with both an ordinary user and an administrator before enabling uploads in production.

## Main flows

- Browse departments → courses → semesters → subjects → papers.
- Search/filter paper listings and open/download PDFs.
- Admin sign-in, upload PDF metadata and file, and view recent uploads.

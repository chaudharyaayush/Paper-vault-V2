# PaperVault Frontend

A complete React/Vite frontend redesign for PaperVault, based on the supplied visual references and preserving the existing academic archive flows.

## Included

- React + Vite
- React Router
- Tailwind CSS
- Responsive desktop/mobile navigation
- Editorial/brutalist visual system
- Department → Course → Semester → Subject → Papers navigation
- Search by subject name/code
- Year filters
- PDF preview modal
- PDF download wiring ready for real storage URLs
- Admin login UI
- Admin upload workflow
- Recent upload queue
- Delete upload
- LocalStorage prototype persistence
- Netlify SPA redirect configuration
- Accessible focus states
- Reduced-motion support

## Run

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
npm run preview
```

## Demo admin

Create `.env` from `.env.example` and set:

```env
VITE_DEMO_ADMIN_PASSWORD=demo
```

This is intentionally temporary. It is not secure because Vite `VITE_*` variables are public in the browser.

## Production roadmap

1. Replace demo authentication with Supabase Auth.
2. Move subjects/papers to PostgreSQL.
3. Move PDFs to Supabase Storage.
4. Add Row Level Security.
5. Connect upload/delete actions to authenticated APIs.
6. Add real paper URLs and PDF previews.
7. Add analytics and request-missing-paper flow.


## Production deployment (Vercel)

This is a Vite single-page application. Configure the Vercel project with:
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`

Set the production URL in Supabase Authentication → URL Configuration and add the deployed origin to the allowed redirect URLs. Never add a Supabase service-role/secret key to a `VITE_*` variable.

## Administrator access (required before launch)

The admin UI now accepts only a Supabase Auth user whose trusted `app_metadata.role` equals `admin`. Assign that claim from a trusted server-side/admin environment (never from the browser and never from user-editable metadata). Example using the Supabase Admin API from a secure server environment:

```js
await supabase.auth.admin.updateUserById(userId, {
  app_metadata: { role: "admin" }
});
```

Do not expose the Admin API or service-role key in this frontend.

**Important:** The UI role check is not a database security boundary. Before production, enable and verify Row Level Security on all tables and Storage policies. Public users should have read-only access to the academic catalogue and published paper metadata. Only authenticated users with the trusted admin claim should be able to insert/update/delete paper records and upload/delete objects in the `papers` Storage bucket. Confirm the actual table names, columns, bucket configuration, and existing policies in the target Supabase project before applying SQL. Do not deploy admin upload functionality until these policies have been tested with both an ordinary user and the administrator account.

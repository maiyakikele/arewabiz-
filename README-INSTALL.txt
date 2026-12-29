# ArewaBiz Administrator Dashboard — Stage 1

## Files
- `admin.html` — dashboard page
- `admin.js` — authentication, statistics, registration list, approve/reject actions
- `admin.css` — responsive styling
- `admin-policies.sql` — Supabase RLS policies required by the dashboard

## Install in your existing project
1. Keep your existing `config.js`, `login.html`, and current site files.
2. Add `admin.html`, `admin.js`, and `admin.css` to the same root folder as `index.html` and `config.js`.
3. Open Supabase Dashboard > SQL Editor.
4. Review `admin-policies.sql` against your existing policies/schema, then run it. Do not disable RLS.
5. In Supabase > Authentication > Users, copy the UUID belonging to your own account.
6. Uncomment the final UPDATE statement in the SQL file, replace the placeholder with your UUID, and run that statement separately. Do not assign the admin role to a vendor account.
7. Open your deployed website at `/admin.html`.

## Expected existing database fields
`profiles`: `id`, `role`
`businesses`: `id`, `business_name`, `category_name_input`, `town`, `state`, `phone`, `status`, `created_at`

The dashboard uses only fields already indicated by the existing ArewaBiz registration flow and README. If your live SQL schema differs, do not run the migration until the column names and existing policies have been checked.

## Important
- The dashboard does not create or modify product, payment, or payout tables.
- Never put a Supabase service-role key in browser files.
- The dashboard is not proof of payment or a production-ready marketplace payment system.
- If `admin.html` still returns 404 after deployment, check that it was committed to the same deployed project/root directory and that the Cloudflare Pages/Workers asset deployment includes it.

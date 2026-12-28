# ArewaBiz — Supabase-connected MVP

## Included
- Responsive public directory homepage
- Live directory query (approved businesses only)
- Search, category and location filters
- Business account sign-up/sign-in
- Business submission form (pending approval)
- Supabase SQL schema with Row Level Security policies

## 1. Database setup
1. Open the ArewaBiz project in Supabase.
2. Open SQL Editor > New query.
3. Paste and run all contents of `sql/setup.sql`.
4. Do not disable RLS.

## 2. Frontend configuration
`js/config.js` is already populated with the Project URL and publishable key you supplied.
The publishable key is safe to use in browser code. Never put a `service_role` or secret key in this project.

## 3. Run the site
For local testing, serve this folder with a local static web server (for example VS Code Live Server). Do not rely on opening the HTML file directly.

## 4. Create the first administrator
1. Open `login.html` and create your own account.
2. Confirm your email if email confirmation is enabled.
3. In Supabase Dashboard > Authentication > Users, copy your account UUID.
4. In SQL Editor run:
   `update public.profiles set role = 'admin' where id = 'PASTE-YOUR-USER-UUID';`
5. Admin approval can then be performed from the Supabase Table Editor by changing a business `status` from `pending` to `approved`. A dedicated admin dashboard is the next development stage.

## Notes
- No real businesses are preloaded; the directory starts empty until listings are submitted and approved.
- The business form currently accepts a category name as text. The next iteration can map categories to the `categories` table and add image uploads.
- Configure Supabase Auth > URL Configuration with your eventual deployed website URL and localhost development URL.
- Review email confirmation and password policies before launch.
- Add an explicit privacy policy, terms, spam protection, and admin dashboard before public production launch.

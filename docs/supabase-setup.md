# Connecting Saathi to Supabase

About 20 minutes. You need a Supabase account (signing in with GitHub is fine) and this code in a GitHub repository.

## 1. Create the organization and project

1. On the Supabase dashboard, click **New organization**. Name it (for example your college or team name), pick the **Free** plan, and create it.
2. Click **New project**:
   - Name: `saathi`
   - Database password: click **Generate a password** and save it in a password manager.
   - Region: **South Asia (Mumbai)**, closest to Indian users.
3. Wait about 2 minutes for the project to start.

## 2. Create the database tables

Pick one of these. Both run `supabase/migrations/20261212000000_init.sql`.

**A. Through your GitHub link (recommended)**
1. Project → **Project Settings → Integrations → GitHub** → **Authorize** and choose the Saathi repository.
2. Set **Supabase directory** to `supabase` and turn on deploying to production from your `main` branch.
3. Push to `main`. Supabase applies every file in `supabase/migrations` automatically, now and on every later push.
4. If that option is not offered for your plan, use B.

**B. By hand**
1. Project → **SQL Editor** → **New query**.
2. Paste the whole contents of `supabase/migrations/20261212000000_init.sql` and click **Run**.

Check: **Table Editor** lists `participants`, `assessments`, `task_logs` and 8 other tables, each marked as protected by row-level security.

## 3. Set up sign-in

Project → **Authentication**:
1. **Sign In / Providers → Email**: keep it enabled and keep **Confirm email** on.
2. **URL Configuration**:
   - **Site URL**: where the app will live, for example `https://YOUR-USERNAME.github.io/saathi/`.
   - **Redirect URLs**: add the same address and `http://localhost:5173`.
3. **Policies / password strength**: minimum length 8, to match the app.

The free plan sends only a few emails per hour, which is fine for testing. For the pilot with 40 students, add your own email sender under **Authentication → Emails → SMTP Settings**. The free tier of Resend or Brevo is enough.

## 4. Connect the app

1. Project → **Connect** (top bar), or **Project Settings → API Keys**.
2. Copy the **Project URL** and the **publishable** key (older projects call it the `anon` key). Never use the `service_role` or secret key in the app.
3. In the project folder, copy `.env.example` to `.env.local` and paste both values:
   ```
   VITE_SUPABASE_URL=https://abcdefghijkl.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
4. `npm run dev`, open http://localhost:5173, agree to the consent, create an account, confirm the email, and sign in. The badge at the top should say **Saved to your account**, and your rows should appear in the Table Editor.

## 5. Make yourself a researcher

Sign up in the app first, then run this in the SQL Editor with your own email:

```sql
insert into public.researchers (user_id)
select id from auth.users where email = 'you@example.com';
```

Sign out and in again. A **Research** tab appears with participant counts, score changes, engagement, open risk flags and CSV exports. It shows participant codes only.

## 6. Safety alerts to the clinical advisor

1. Create a free account at resend.com and get an API key. To send to any address you must verify a domain; for testing, Resend can send to your own address.
2. Deploy the function. Either it deploys with your GitHub link, or from the project folder run:
   ```
   npx supabase login
   npx supabase link --project-ref YOUR-PROJECT-REF
   npx supabase functions deploy risk-alert
   ```
3. Project → **Edge Functions → Secrets**, add:
   | Name | Value |
   | --- | --- |
   | `RISK_WEBHOOK_SECRET` | a long random string |
   | `RESEND_API_KEY` | your Resend key |
   | `ALERT_FROM` | `Saathi <alerts@your-verified-domain>` |
   | `ADVISOR_EMAIL` | the advisor's email (comma-separate several) |
4. Project → **Database → Webhooks → Create a new hook**:
   - Table `risk_flags`, event **Insert**.
   - Type **Supabase Edge Functions**, function `risk-alert`, method POST.
   - Add the HTTP header `x-webhook-secret` with the same random string.
5. Test: in the app, answer the last PHQ-9 question above "Not at all" with the advisor-contact box ticked. The advisor should get an email naming the participant code only.

## 7. Put the app online

The repository includes `.github/workflows/deploy.yml`, which publishes the app to GitHub Pages:

1. GitHub repository → **Settings → Pages** → Source: **GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. Push to `main`. The site appears at `https://YOUR-USERNAME.github.io/REPO-NAME/`. Put that address in step 3's Site URL and Redirect URLs.

## Troubleshooting

| What you see | Fix |
| --- | --- |
| Badge says **Could not save to your account** | Click it to see the error. "relation does not exist" means step 2 was not run. |
| Confirmation link opens the wrong site | Fix the Site URL and Redirect URLs in step 3. |
| "Email rate limit exceeded" | Wait an hour, or add your own SMTP sender (step 3). |
| Research tab missing | Run step 5 with the exact email you signed up with, then sign out and in. |
| No alert email | Edge Functions → `risk-alert` → Logs. "unauthorised" means the webhook header and secret differ. |

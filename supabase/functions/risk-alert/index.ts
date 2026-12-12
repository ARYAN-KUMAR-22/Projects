// Safety alert: emails the study's clinical advisor when a risk flag is created.
//
// Trigger: a Database Webhook on INSERT into public.risk_flags that calls this function
// (Dashboard → Database → Webhooks → type "Supabase Edge Functions"), with the HTTP header
// x-webhook-secret set to the same value as the RISK_WEBHOOK_SECRET secret.
//
// Secrets (Dashboard → Edge Functions → Secrets):
//   RISK_WEBHOOK_SECRET  random string shared with the webhook
//   RESEND_API_KEY       API key from resend.com (free tier is enough)
//   ALERT_FROM           sender, e.g. "Saathi <alerts@your-verified-domain>"
//   ADVISOR_EMAIL        clinical advisor's address (comma-separate several)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
//
// The email names the participant code only, never the participant's name or email.

import { handler } from './handler.ts';

Deno.serve(handler);

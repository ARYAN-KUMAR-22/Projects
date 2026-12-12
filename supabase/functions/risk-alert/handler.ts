// Request handler for the safety alert (see index.ts for setup).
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

import { createClient } from 'npm:@supabase/supabase-js@2';

interface RiskRecord { id: string; user_id: string; reasons: string[]; created_at: string }
interface WebhookPayload { type: string; table: string; schema: string; record: RiskRecord | null }

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/** Constant-time comparison so the secret cannot be guessed from response timing. */
function sameSecret(a: string, b: string): boolean {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function alertText(code: string, rec: RiskRecord): string {
  return [
    `A Saathi safety flag was raised for participant ${code}.`,
    '',
    `Time: ${new Date(rec.created_at).toUTCString()}`,
    `Reason: ${rec.reasons.join('; ')}`,
    '',
    'The participant agreed to be contacted by the clinical advisor.',
    'Please follow the study safety protocol: contact the participant through the principal investigator within 24 hours,',
    'then mark the flag as handled on the research dashboard.',
    '',
    'The participant has already been shown Tele-MANAS (14416), 112 and the college counsellor\'s contact.',
  ].join('\n');
}

export async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'method not allowed' }, 405);

  const secret = Deno.env.get('RISK_WEBHOOK_SECRET');
  if (!secret || !sameSecret(req.headers.get('x-webhook-secret') ?? '', secret)) {
    return json({ error: 'unauthorised' }, 401);
  }

  let payload: WebhookPayload;
  try { payload = await req.json(); } catch { return json({ error: 'invalid JSON' }, 400); }
  if (payload.type !== 'INSERT' || payload.table !== 'risk_flags' || !payload.record) {
    return json({ skipped: 'not a risk flag insert' });
  }
  const rec = payload.record;

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { data: p, error } = await admin
    .from('participants')
    .select('participant_code, advisor_alert_consent')
    .eq('id', rec.user_id)
    .maybeSingle();
  if (error) return json({ error: error.message }, 500);
  if (!p) return json({ skipped: 'participant not found' });
  if (!p.advisor_alert_consent) return json({ skipped: 'participant did not consent to advisor alerts' });

  const to = (Deno.env.get('ADVISOR_EMAIL') ?? '').split(',').map(s => s.trim()).filter(Boolean);
  const from = Deno.env.get('ALERT_FROM');
  const key = Deno.env.get('RESEND_API_KEY');
  if (!to.length || !from || !key) return json({ error: 'email secrets are not configured' }, 500);

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from, to,
      subject: `Saathi safety flag: ${p.participant_code}`,
      text: alertText(p.participant_code, rec),
    }),
  });
  if (!res.ok) return json({ error: `email failed: ${res.status} ${await res.text()}` }, 502);
  return json({ sent: true, participant: p.participant_code });
}

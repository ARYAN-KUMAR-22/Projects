// Run: deno test --allow-env supabase/functions/risk-alert/
import { assertEquals, assertStringIncludes } from 'jsr:@std/assert@1';
import { handler } from './handler.ts';

const REC = { id: 'f1', user_id: 'u1', reasons: ['PHQ-9 item 9 answered above "Not at all"'], created_at: '2026-12-12T20:00:00Z' };
const body = (over: Record<string, unknown> = {}) => JSON.stringify({ type: 'INSERT', table: 'risk_flags', schema: 'public', record: REC, ...over });
const post = (b: string, secret = 's3cret') => new Request('http://x/', { method: 'POST', headers: { 'x-webhook-secret': secret }, body: b });

function setup(participant: unknown) {
  for (const [k, v] of Object.entries({ RISK_WEBHOOK_SECRET: 's3cret', RESEND_API_KEY: 're_test', ALERT_FROM: 'Saathi <a@b.org>',
    ADVISOR_EMAIL: 'advisor@college.edu', SUPABASE_URL: 'https://proj.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'service' })) Deno.env.set(k, v);
  const sent: { url: string; body: string }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith('https://proj.supabase.co/rest/v1/participants')) {
      return new Response(JSON.stringify(participant ? [participant] : []), { status: 200, headers: { 'content-type': 'application/json', 'content-range': '0-0/1' } });
    }
    if (url === 'https://api.resend.com/emails') { sent.push({ url, body: String(init?.body) }); return new Response('{"id":"e1"}', { status: 200 }); }
    return new Response('unexpected ' + url, { status: 500 });
  }) as typeof fetch;
  return sent;
}

Deno.test('rejects a wrong secret', async () => {
  setup({ participant_code: 'P-AAAAA', advisor_alert_consent: true });
  assertEquals((await handler(post(body(), 'nope'))).status, 401);
});

Deno.test('emails the advisor with the code only when consent was given', async () => {
  const sent = setup({ participant_code: 'P-AAAAA', advisor_alert_consent: true });
  const res = await handler(post(body()));
  assertEquals(res.status, 200);
  assertEquals(sent.length, 1);
  const mail = JSON.parse(sent[0].body);
  assertEquals(mail.to, ['advisor@college.edu']);
  assertEquals(mail.subject, 'Saathi safety flag: P-AAAAA');
  assertStringIncludes(mail.text, 'PHQ-9 item 9');
});

Deno.test('does not email without consent', async () => {
  const sent = setup({ participant_code: 'P-AAAAA', advisor_alert_consent: false });
  const res = await handler(post(body()));
  assertEquals(res.status, 200);
  assertEquals(sent.length, 0);
});

Deno.test('ignores other events', async () => {
  const sent = setup({ participant_code: 'P-AAAAA', advisor_alert_consent: true });
  await handler(post(body({ type: 'UPDATE' })));
  assertEquals(sent.length, 0);
});

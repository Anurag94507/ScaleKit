#!/usr/bin/env node
/**
 * End-to-end API checks for ScaleKit 4.1.
 * Usage: node --env-file=.env scripts/verify-41.mjs http://127.0.0.1:3110
 */
const base = process.argv[2] || 'http://127.0.0.1:3110';

async function json(path, init) {
  const response = await fetch(`${base}${path}`, init);
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

// 1. Demo session and isolation
const a = await json('/api/demo/session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ scope: 'pharmacy' })
});
check('demo session created', a.status === 201 && Boolean(a.body.token), `status ${a.status}`);
const tokenA = a.body.token;

const putA = await json('/api/demo/state?scope=pharmacy&key=orders', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json', 'X-Demo-Token': tokenA },
  body: JSON.stringify({ key: 'orders', value: [{ id: 'NV-20001', total: 240 }] })
});
check('demo state written', putA.status === 200, `status ${putA.status}`);

const getA = await json('/api/demo/state?scope=pharmacy&key=orders', {
  headers: { 'X-Demo-Token': tokenA }
});
check('demo state read back', Array.isArray(getA.body.value) && getA.body.value[0]?.id === 'NV-20001');

const b = await json('/api/demo/session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ scope: 'pharmacy' })
});
const getB = await json('/api/demo/state?scope=pharmacy&key=orders', {
  headers: { 'X-Demo-Token': b.body.token }
});
check('second visitor cannot read first visitor state', getB.body.value === null);

const wrongScope = await json('/api/demo/state?scope=gym&key=orders', {
  headers: { 'X-Demo-Token': tokenA }
});
check('token is scoped to one demo', wrongScope.status === 401);

const reset = await json('/api/demo/reset', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Demo-Token': tokenA },
  body: JSON.stringify({ scope: 'pharmacy' })
});
const afterReset = await json('/api/demo/state?scope=pharmacy&key=orders', {
  headers: { 'X-Demo-Token': tokenA }
});
check('reset removes the session', reset.status === 200 && afterReset.status === 401);

// 2. Context-aware consultation
const phone = `9${Date.now().toString().slice(-9)}`;
const consult = await json('/api/consultation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Verify 4.1',
    phone,
    email: '',
    consent: true,
    source: 'verify-script',
    service: 'Medical Store Solutions',
    serviceSlug: 'web-development',
    industry: 'Pharmacy / medical store',
    demo: 'medinova',
    sourcePage: '/demos/medinova/',
    referrer: 'https://example.com/',
    message: 'Interested in a medical store website like this?',
    website: ''
  })
});
check('consultation saved', consult.status === 201 && Boolean(consult.body.reference), consult.body.reference || consult.body.error);

const duplicate = await json('/api/consultation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Verify 4.1', phone, consent: true, service: 'Medical Store Solutions', website: '' })
});
check('duplicate request protected', duplicate.status === 200 && duplicate.body.duplicate === true, `status ${duplicate.status}`);

const honeypot = await json('/api/consultation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Bot', phone: '9999999999', consent: true, website: 'spam' })
});
check('honeypot rejected', honeypot.status === 400);

// 3. Email verification mode
const verify = await json('/api/verify/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'demo@example.com' })
});
check('OTP endpoint labelled honestly', verify.status === 200 && verify.body.mode === 'demo' && verify.body.sent === false, verify.body.message);

// 4. Database row with context
if (process.env.DATABASE_URL) {
  const { Pool } = await import('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  const row = await pool.query(
    'SELECT id, name, phone, service, industry, demo_slug, service_slug, source_page, referrer, consent_at FROM leads WHERE phone = $1 ORDER BY id DESC LIMIT 1',
    [phone]
  );
  const lead = row.rows[0];
  check('lead row has full context', Boolean(lead && lead.demo_slug === 'medinova' && lead.industry && lead.source_page && lead.consent_at), lead ? `lead id ${lead.id}` : 'no row');
  if (lead) {
    await pool.query('DELETE FROM leads WHERE id = $1', [lead.id]);
    console.log(`  (test lead ${lead.id} removed)`);
  }
  await pool.end();
}

const failed = results.filter((item) => !item.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exitCode = failed ? 1 : 0;

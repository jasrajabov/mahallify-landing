// https://mahallify.us/k7m2xq and https://mahallify.us/@acme — SHORT LINKS.
//
// What the app hands out since its 00333 migration: a six-character code for
// any post, page or circle (a circle message too), or `@username` for a
// business or a professional whose profile has one — short enough for an
// Instagram bio. The database turns either into the `/p/<kind>/<id>` it
// stands for (`resolve_short_link`, readable with the publishable key), and
// this answers with THAT page, drawn in place: the same card, the same
// preview, the same live tests, and `og:url` the canonical `/p/` address.
//
// A code carries the language it was shared in; a handle names the page alone,
// so the app adds `?lang=` to it as it does to a long link. `?exp=` (a dev
// link from Expo Go) passes through.
//
// Anything else with one path segment — `/privacy`, `/safety`, an icon — is
// not ours and goes on to the static site. A code needs no vowel and none of
// 0/1/l/o, so no page name can look like one.

import { onRequestGet as postPage, dbOf } from './p/[kind]/[id].js';

// Six characters, or twelve for a private circle or a circle message.
const CODE = /^[23456789bcdfghjkmnpqrstvwxz]{6}(?:[23456789bcdfghjkmnpqrstvwxz]{6})?$/;
const HANDLE = /^@[a-z][a-z0-9_]{2,19}$/;

async function resolve(db, key) {
  const res = await fetch(`${db.url}/rest/v1/rpc/resolve_short_link`, {
    method: 'POST',
    headers: { apikey: db.key, authorization: `Bearer ${db.key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ p_key: key }),
  });
  if (!res.ok) throw new Error(`rpc ${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) && rows[0] ? rows[0] : null;
}

export async function onRequestGet(context) {
  const { request, params, next } = context;
  let key;
  try {
    key = decodeURIComponent(String(params.short || '')).toLowerCase();
  } catch {
    return next();
  }
  if (!CODE.test(key) && !HANDLE.test(key)) return next();

  const url = new URL(request.url);
  const db = dbOf(url);
  let found = null;
  try {
    found = await resolve(db, key);
  } catch {
    found = null;
  }

  // The `/p/` page it stands for — or, for a code nobody holds, that page's
  // "isn't available" (an unknown kind reads as missing).
  const target = new URL(found ? `/p/${found.kind}/${found.target_id}` : '/p/-/-', url);
  if (found?.message_id) target.searchParams.set('m', found.message_id);
  const lang = found?.lang || url.searchParams.get('lang');
  if (lang) target.searchParams.set('lang', lang);
  const exp = url.searchParams.get('exp');
  if (exp) target.searchParams.set('exp', exp);

  return postPage({
    request: new Request(target.toString(), request),
    params: { kind: found ? found.kind : '-', id: found ? found.target_id : '-' },
  });
}

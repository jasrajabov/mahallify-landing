// https://mahallify.us/open — the Telegram bot's "Back to Mahallify".
//
// Telegram's URL buttons open web links only, never `mahallify://`, so the
// bot's "Confirmed. Go back to the app" (sign-in and Connect Telegram) points here, and this hands the phone
// the BARE app link. The app keeps whatever screen it is on for it
// (`+native-intent`), so a sign-in's wait screen stays up and finishes; after
// a kill, the app opens and picks the sign-in back up itself.
//
// The script's open is best effort — Chrome, Custom Tabs and Telegram's own
// browser may want a tap for a custom scheme — so the page stands on its own
// button. One scheme and package for every build (`app.json`), so unlike the
// post page there is no dev variant; Expo Go cannot be opened from here, and
// the words say what to do instead.

const SCHEME = 'mahallify';
const ANDROID_PACKAGE = 'com.mahallify.app';
const PLAY_STORE = `https://play.google.com/store/apps/details?id=${ANDROID_PACKAGE}`;

const COPY = {
  en: {
    title: 'Back to Mahallify',
    body: 'Confirmed. Open Mahallify to carry on.',
    open: 'Open Mahallify',
    other: 'Switch back to the Mahallify app on your phone to carry on.',
  },
  ru: {
    title: 'Вернуться в Mahallify',
    body: 'Подтверждено. Откройте Mahallify, чтобы продолжить.',
    open: 'Открыть Mahallify',
    other: 'Вернитесь в приложение Mahallify на телефоне, чтобы продолжить.',
  },
  uz: {
    title: 'Mahallifyga qaytish',
    body: 'Tasdiqlandi. Davom etish uchun Mahallifyni oching.',
    open: 'Mahallifyni ochish',
    other: 'Davom etish uchun telefoningizdagi Mahallify ilovasiga qayting.',
  },
};

function platformOf(request) {
  const ua = request.headers.get('user-agent') || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'other';
}

const esc = s =>
  String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);

export function onRequestGet({ request }) {
  const url = new URL(request.url);
  const asked = url.searchParams.get('lang');
  const lang = asked && Object.hasOwn(COPY, asked) ? asked : 'en';
  const c = COPY[lang];
  const platform = platformOf(request);
  const href =
    platform === 'android'
      ? `intent://#Intent;scheme=${SCHEME};package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(PLAY_STORE)};end`
      : platform === 'ios'
        ? `${SCHEME}://`
        : null;

  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="robots" content="noindex" />
<title>${esc(c.title)}</title>
<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<style>
  :root { --bg:#FFFFFF; --ink:#0B1220; --ink2:#454E60; --pri:#0E7490; --onPri:#FFFFFF; }
  @media (prefers-color-scheme: dark) {
    :root { --bg:#0B0F17; --ink:#F2F5FA; --ink2:#B7C0CF; --pri:#3BC4D6; --onPri:#03222A; }
  }
  * { box-sizing:border-box; margin:0; }
  html,body { background:var(--bg); color:var(--ink); font-family:system-ui,-apple-system,sans-serif; -webkit-font-smoothing:antialiased; }
  main { min-height:100dvh; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding:32px 20px; max-width:420px; margin:0 auto; }
  img { width:72px; height:72px; border-radius:18px; margin-bottom:20px; }
  h1 { font-size:22px; line-height:1.25; font-weight:700; letter-spacing:-.01em; }
  p { margin-top:10px; font-size:16px; line-height:1.5; color:var(--ink2); }
  a.btn { display:flex; align-items:center; justify-content:center; width:100%; min-height:52px; margin-top:28px; border-radius:14px; font-size:16px; font-weight:600; text-decoration:none; background:var(--pri); color:var(--onPri); }
</style>
</head>
<body>
<main>
  <img src="/icon-192.png" alt="" />
  <h1>${esc(c.title)}</h1>
  <p>${esc(href ? c.body : c.other)}</p>
  ${href ? `<a class="btn" href="${esc(href)}">${esc(c.open)}</a>` : ''}
</main>
${href ? `<script>try { location.href = ${JSON.stringify(href)}; } catch (e) {}</script>` : ''}
</body>
</html>`;

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      vary: 'user-agent',
    },
  });
}

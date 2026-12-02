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
    heading: 'Confirmed',
    body: 'Open Mahallify to pick up where you left off.',
    open: 'Open Mahallify',
    other: 'Go back to the Mahallify app on your phone to pick up where you left off.',
    noApp: 'No app on this phone?',
    get: 'Get Mahallify',
  },
  ru: {
    title: 'Вернуться в Mahallify',
    heading: 'Подтверждено',
    body: 'Откройте Mahallify и продолжите с того места, где остановились.',
    open: 'Открыть Mahallify',
    other: 'Вернитесь в приложение Mahallify на телефоне и продолжите с того места, где остановились.',
    noApp: 'Приложения нет на этом телефоне?',
    get: 'Скачать Mahallify',
  },
  uz: {
    title: 'Mahallifyga qaytish',
    heading: 'Tasdiqlandi',
    body: 'Mahallifyni oching va toʻxtagan joyingizdan davom eting.',
    open: 'Mahallifyni ochish',
    other: 'Telefoningizdagi Mahallify ilovasiga qayting va toʻxtagan joyingizdan davom eting.',
    noApp: 'Bu telefonda ilova yoʻqmi?',
    get: 'Mahallifyni yuklab olish',
  },
};

const CHECK =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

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
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#FFFFFF" />
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0B0F17" />
<title>${esc(c.title)}</title>
<link rel="icon" type="image/png" sizes="32x32" href="/icon-32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  /* The post page's tokens and lockup (functions/p/[kind]/[id].js): the
     app's two palettes, Onest, one strong colour — the Open button. */
  :root {
    --bg:#FFFFFF; --page:#F4F5F8; --ink:#0B1220; --ink2:#454E60; --ink3:#636C7E;
    --line:#E7E9EE; --chip:#F2F4F7; --pri:#0E7490; --onPri:#FFFFFF;
    --ok:#0E7490; --okBg:#E3F1F5;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --bg:#0B0F17; --page:#070A10; --ink:#F2F5FA; --ink2:#B7C0CF; --ink3:#8D97A8;
      --line:#1F2633; --chip:#151B26; --pri:#3BC4D6; --onPri:#03222A;
      --ok:#3BC4D6; --okBg:#0F2830;
    }
  }
  * { box-sizing:border-box; margin:0; padding:0; }
  html,body { background:var(--bg); color:var(--ink); font-family:Onest,system-ui,-apple-system,sans-serif; -webkit-font-smoothing:antialiased; }
  a { color:inherit; }
  .wrap { min-height:100vh; min-height:100dvh; display:flex; flex-direction:column; padding-top:env(safe-area-inset-top); }
  .top { display:flex; align-items:center; height:56px; padding:0 16px; }
  /* The app's lockup (see assets/base.css): ratios off a 34pt wordmark. */
  .brand { --word:19px; display:flex; align-items:center; gap:calc(var(--word) * 10 / 34); text-decoration:none; }
  .brand img { flex:none; width:calc(var(--word) * 88 / 34); height:calc(var(--word) * 88 / 34); margin:calc(var(--word) * -22 / 34); }
  .brand span { font-weight:700; font-size:var(--word); line-height:1; letter-spacing:-.025em; padding-top:calc(var(--word) * 4 / 34); color:var(--ink); }
  main { flex:1; display:flex; flex-direction:column; justify-content:center; width:100%; max-width:440px; margin:0 auto; padding:24px 24px 40px; text-align:center; }
  .ok { display:inline-grid; place-items:center; width:64px; height:64px; margin:0 auto; border-radius:50%; background:var(--okBg); color:var(--ok); }
  .ok svg { width:30px; height:30px; }
  h1 { margin-top:20px; font-size:26px; line-height:1.2; font-weight:700; letter-spacing:-.02em; }
  p { margin-top:10px; font-size:16px; line-height:1.55; color:var(--ink2); }
  .btn { display:flex; align-items:center; justify-content:center; min-height:52px; margin-top:32px; border-radius:14px; font-size:16px; font-weight:600; text-decoration:none; background:var(--pri); color:var(--onPri); }
  .btn:active { opacity:.85; }
  .alt { margin-top:16px; font-size:14px; color:var(--ink3); }
  .alt a { font-weight:600; color:var(--ink); text-decoration:none; }
  /* A computer: the same words as a card on the quiet ground. */
  @media (min-width: 900px) {
    html,body { background:var(--page); }
    .top { height:72px; padding:0 32px; background:var(--bg); border-bottom:1px solid var(--line); }
    main { flex:none; margin:72px auto 0; padding:44px 40px 40px; background:var(--bg); border:1px solid var(--line); border-radius:24px; }
  }
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="/"><img src="/assets/brand-mark.png" alt="" width="49" height="49" /><span>mahallify</span></a>
  </header>
  <main>
    <span class="ok">${CHECK}</span>
    <h1>${esc(c.heading)}</h1>
    <p>${esc(href ? c.body : c.other)}</p>
    ${href ? `<a class="btn" href="${esc(href)}">${esc(c.open)}</a>
    <p class="alt">${esc(c.noApp)} <a href="/get">${esc(c.get)}</a></p>` : ''}
  </main>
</div>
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

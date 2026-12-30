// Lets the studio open with no internet. It keeps the app's own files and its two
// typefaces. Nothing written in the studio and nothing sent to a model passes through here.
const KEEP = 'writing-studio-18';
const FILES = ['./', 'index.html', 'studio.css', 'manifest.json', 'plume.svg', 'plume-192.png', 'plume-mask-512.png', 'plume-512.png', 'plume-touch-180.png', 'js/store.js', 'js/lend.js', 'js/models.js', 'js/ask.js', 'js/word.js', 'js/open.js', 'js/write.js','js/craft.js','js/chat.js','js/voice.js','js/live.js', 'js/ways.js', 'js/cast.js', 'js/day.js', 'js/pics.js','js/look.js', 'js/out.js', 'js/top.js','js/home.js', 'js/home.js', 'js/app.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(KEEP).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('writing-studio-') && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  const own = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!own && !font) return;
  const hold = x => { if (x.ok || x.type === 'opaque') { const c = x.clone(); caches.open(KEEP).then(k => k.put(r, c)); } return x; };
  if (font) e.respondWith(caches.match(r).then(h => h || fetch(r).then(hold)));
  else e.respondWith(fetch(u.href, { cache: 'no-cache' }).then(hold).catch(() => caches.open(KEEP).then(k => k.match(r, { ignoreSearch: true }).then(h => h || k.match('index.html')))));
});

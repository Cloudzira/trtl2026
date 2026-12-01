/* =====================================================================
   TartiliKu - Service Worker TERBATAS
   Hanya menangani:
     1) berkas aplikasi sendiri (HTML/JS/CSS/ikon)
     2) modul Firebase dari esm.sh dan font dari fonts.bunny.net
     3) sampul menu dan audio pelajaran dari Cloudinary
   TIDAK menyentuh: Firestore, Firebase Auth, upload setoran (Apps Script),
   gambar halaman (sudah di-cache oleh app.js), dan permintaan selain GET.
   ===================================================================== */
const VERSION = 'v11';                       // naikkan angka ini kalau ingin memaksa cache aplikasi dibuat ulang
const SHELL_CACHE = `tartili-shell-${VERSION}`;
const EXT_CACHE = `tartili-ext-${VERSION}`;
const MEDIA_CACHE = 'tartili-media-v1';     // sampul + audio (dibiarkan tetap supaya unduhan offline tidak hilang)
const PAGE_IMAGE_CACHE = 'tartili-page-images-v3'; // milik app.js, jangan dihapus
const OFFLINE_IMAGE_CACHE = 'tartili-offline-pages-v2'; // halaman unduhan offline (milik app.js), jangan dihapus
const KEEP = [SHELL_CACHE, EXT_CACHE, MEDIA_CACHE, PAGE_IMAGE_CACHE, OFFLINE_IMAGE_CACHE];

const SHELL_FILES = [
  './',
  'css/styles.css',
  'css/murottal.css',
  'css/update-notice.css',
  'css/avatar.css',
  'css/dropdown.css',
  'css/settings-menu.css',
  'js/init-viewport-height.js',
  'js/init-theme-registry.js',
  'js/init-splash.js',
  'js/firebase-auth.js',
  'js/01-config.js',
  'js/02-app-shell.js',
  'js/03-auth.js',
  'js/04-content-protection.js',
  'js/05-dashboards.js',
  'js/06-grading-and-history.js',
  'js/07-bookmarks.js',
  'js/08-reader.js',
  'js/09-page-loader.js',
  'js/10-page-player.js',
  'js/11-recording.js',
  'js/12-setoran-upload.js',
  'js/13-touch-and-zoom.js',
  'js/14-pwa-install.js',
  'js/15-offline-manager.js',
  'js/16-fullscreen.js',
  'js/17-instant-start.js',
  'js/18-murottal.js',
  'js/19-update-notice.js',
  'js/20-wake-lock.js',
  'js/21-custom-select.js',
  'js/22-settings-menu.js',
  'js/belajar.js',
  'js/bintang.js',
  'data/tartili1.js',
  'data/tartili2.js',
  'data/tartili3.js',
  'data/tartili4.js',
  'data/tartili5.js',
  'data/tartili6.js',
  'data/tartili7.js',
  'manifest.json',
  'favicon.png',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // Satu berkas gagal tidak membatalkan yang lain
    await Promise.all(SHELL_FILES.map((f) =>
      cache.add(new Request(f, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((n) => n.startsWith('tartili-') && !KEEP.includes(n))
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SKIP_WAITING') self.skipWaiting();
  // Tombol "Perbarui Sekarang": ambil ulang semua berkas aplikasi dari server, lalu beri tahu halaman
  if (data.type === 'REFRESH_SHELL') {
    event.waitUntil((async () => {
      try {
        const cache = await caches.open(SHELL_CACHE);
        await Promise.all(SHELL_FILES.map((f) =>
          cache.add(new Request(f, { cache: 'reload' })).catch(() => {})
        ));
      } catch (e) { /* abaikan */ }
      if (event.ports && event.ports[0]) event.ports[0].postMessage({ type: 'SHELL_REFRESHED' });
    })());
  }
  // Halaman mengirim daftar modul/font eksternal yang sudah dimuat agar ikut disimpan
  if (data.type === 'CACHE_EXTERNAL' && Array.isArray(data.urls)) {
    event.waitUntil((async () => {
      const cache = await caches.open(EXT_CACHE);
      for (const u of data.urls.slice(0, 80)) {
        try {
          const host = new URL(u).hostname;
          if (host !== 'esm.sh' && host !== 'fonts.bunny.net') continue;
          if (await cache.match(u, { ignoreVary: true })) continue;
          const res = await fetch(u, { mode: 'cors', credentials: 'omit' });
          if (res.ok) await cache.put(u, res);
        } catch (e) { /* abaikan */ }
      }
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 1) Berkas aplikasi sendiri
  if (url.origin === self.location.origin) {
    // version.json harus selalu dari server (dipakai notifikasi pembaruan), jangan di-cache
    if (/\/version\.json$/.test(url.pathname)) return;
    if (req.mode === 'navigate') {
      event.respondWith(shellSWR(event, true));
    } else if (/\/tartili\d\.js$/.test(url.pathname)) {
      event.respondWith(staleWhileRevalidate(event, SHELL_CACHE));
    } else if (/\.(?:js|css|json|png|jpe?g|svg|ico|webp)$/.test(url.pathname)) {
      event.respondWith(shellSWR(event, false));
    }
    return;
  }

  // 2) Modul Firebase (versi dikunci, aman di-cache)
  if (url.hostname === 'esm.sh') {
    event.respondWith(cacheFirst(req, EXT_CACHE));
    return;
  }

  // 3) Font
  if (url.hostname === 'fonts.bunny.net') {
    event.respondWith(fontHandler(event));
    return;
  }

  // 4) Cloudinary: hanya sampul dan audio (gambar halaman diurus app.js)
  if (url.hostname === 'res.cloudinary.com') {
    if (/\/video\/upload\/[^/]+\.mp3$/i.test(url.pathname)) {
      // fetch() no-cors dari halaman = pemanasan audio (prefetch): cukup lewat cache HTTP browser
      if (req.mode === 'no-cors' && req.destination === '') return;
      event.respondWith(audioHandler(event));
    } else if (/\/image\/upload\/(?:[^/]+\/)?cover\d+\.jpg$/i.test(url.pathname)) {
      event.respondWith(coverHandler(event));
    }
    return;
  }
  // Selain itu (Firestore, Auth, Apps Script, dll.): tidak disentuh sama sekali
});

/* ---------- Strategi ---------- */

// Berkas aplikasi: tampilkan dari cache SEKETIKA, lalu ambil versi terbaru di latar belakang.
// Kalau ada versi baru, halaman diberi tahu (muncul tombol "Muat ulang").
let updateNotified = false;
function sameVersion(oldRes, newRes) {
  const a = oldRes.headers.get('etag'), b = newRes.headers.get('etag');
  if (a && b) return a === b;
  const c = oldRes.headers.get('last-modified'), d = newRes.headers.get('last-modified');
  if (c && d) return c === d;
  return true; // tidak bisa dibandingkan -> anggap sama (tidak mengganggu pengguna)
}
async function notifyUpdate() {
  if (updateNotified) return;
  updateNotified = true;
  const all = await self.clients.matchAll({ type: 'window' });
  all.forEach((c) => c.postMessage({ type: 'UPDATE_READY' }));
}
async function shellSWR(event, isNavigation) {
  const req = event.request;
  const cache = await caches.open(SHELL_CACHE);
  let cached = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
  if (!cached && isNavigation) cached = await cache.match('./', { ignoreSearch: true });
  const update = fetch(req).then(async (res) => {
    if (res && res.ok) {
      const copy = res.clone();
      await cache.put(req, copy).catch(() => {});
      if (cached && !sameVersion(cached, res)) notifyUpdate();
    }
    return res;
  }).catch(() => null);
  event.waitUntil(update);
  if (cached) return isNavigation ? cleanResponse(cached) : cached;
  const res = await update;
  return res || Response.error();
}

// Respons hasil redirect tidak boleh dipakai untuk navigasi -> bersihkan
async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  const body = await res.blob();
  return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function networkFirst(req, cacheName, fallbackKey, isNavigation) {
  const cache = await caches.open(cacheName);
  const fromCache = async () => {
    let hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (!hit && fallbackKey) hit = await cache.match(fallbackKey, { ignoreSearch: true });
    return isNavigation ? cleanResponse(hit) : hit;
  };
  try {
    const netPromise = fetch(req);
    const cachedNow = await fromCache();
    // Kalau ada cache, jangan menunggu jaringan lambat lebih dari 4 detik
    const res = cachedNow
      ? await Promise.race([netPromise, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 4000))])
      : await netPromise;
    if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await fromCache();
    if (hit) return hit;
    return Response.error();
  }
}

async function staleWhileRevalidate(event, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(event.request, { ignoreVary: true });
  const update = fetch(event.request).then((res) => {
    if (res && res.ok) cache.put(event.request, res.clone());
    return res;
  }).catch(() => null);
  event.waitUntil(update);
  return cached || (await update) || Response.error();
}

async function cacheFirst(req, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
  return res;
}

async function fontHandler(event) {
  const cache = await caches.open(EXT_CACHE);
  const key = event.request.url;
  const cached = await cache.match(key, { ignoreVary: true });
  const update = fetch(key, { mode: 'cors', credentials: 'omit' }).then((res) => {
    if (res.ok) cache.put(key, res.clone());
    return res;
  }).catch(() => null);
  event.waitUntil(update);
  return cached || (await update) || Response.error();
}

async function coverHandler(event) {
  const cache = await caches.open(MEDIA_CACHE);
  const key = event.request.url;
  const hit = await cache.match(key, { ignoreVary: true });
  if (hit) return hit;
  try {
    const res = await fetch(key, { mode: 'cors', credentials: 'omit' });
    if (res.ok) cache.put(key, res.clone());
    return res;
  } catch (e) {
    try { return await fetch(event.request); } catch (e2) { return Response.error(); }
  }
}

// Audio: browser meminta potongan (Range). Cache API tidak otomatis melayani itu,
// jadi file utuh disimpan lalu dipotong sesuai permintaan.
// Setiap audio akan diputar, versi di server dicek dulu (permintaan HEAD yang ringan).
// Kalau ukuran/tanggal berubah, audio baru diunduh, menggantikan yang lama, lalu diputar.
// Kalau offline / server lambat (> 1,5 detik) / gagal, salinan di perangkat tetap dipakai.
const AUDIO_CHECK_TTL = 60 * 1000;          // satu audio dicek paling sering sekali per menit
const AUDIO_CHECK_TIMEOUT = 1500;
const audioChecks = new Map();               // url -> { t, p }

function fetchWithTimeout(url, opts, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, Object.assign({}, opts, { signal: ctrl.signal })).finally(() => clearTimeout(timer));
}

// Mengembalikan true kalau salinan di perangkat baru saja diganti dengan yang lebih baru
async function refreshAudioIfNewer(cache, key, cached) {
  try {
    const head = await fetchWithTimeout(key, { method: 'HEAD', mode: 'cors', credentials: 'omit', cache: 'no-store' }, AUDIO_CHECK_TIMEOUT);
    if (!head.ok) return false;
    const diff = (h) => {
      const a = head.headers.get(h), b = cached.headers.get(h);
      return !!(a && b && a !== b);
    };
    if (!diff('content-length') && !diff('last-modified') && !diff('etag')) return false;
    const net = await fetch(key, { mode: 'cors', credentials: 'omit', cache: 'reload' });
    if (!net.ok) return false;
    await cache.put(key, net);
    return true;
  } catch (e) { return false; }
}

function checkAudioFresh(cache, key, cached) {
  const prev = audioChecks.get(key);
  if (prev && Date.now() - prev.t < AUDIO_CHECK_TTL) return prev.p;
  const p = refreshAudioIfNewer(cache, key, cached);
  audioChecks.set(key, { t: Date.now(), p });
  if (audioChecks.size > 500) audioChecks.delete(audioChecks.keys().next().value);
  return p;
}

async function audioHandler(event) {
  const req = event.request;
  const cache = await caches.open(MEDIA_CACHE);
  const key = req.url;
  let res = await cache.match(key, { ignoreVary: true });
  if (res) {
    // Ada salinan: pastikan masih yang terbaru. Hasilnya dibaca ulang dari cache
    // (Response hanya bisa dibaca sekali, sedangkan browser mengirim beberapa permintaan Range).
    if (await checkAudioFresh(cache, key, res)) res = await cache.match(key, { ignoreVary: true }) || res;
  } else {
    try {
      const net = await fetch(key, { mode: 'cors', credentials: 'omit', cache: 'reload' });
      if (!net.ok) return net;
      await cache.put(key, net.clone());
      res = net;
    } catch (e) {
      try { return await fetch(req); } catch (e2) { return Response.error(); }
    }
  }
  const range = req.headers.get('range');
  return range ? rangeResponse(res, range) : res;
}

async function rangeResponse(res, header) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === '' && m[2] === '')) return res;
  const buf = await res.arrayBuffer();
  const size = buf.byteLength;
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - parseInt(m[2], 10)); end = size - 1; }
  else { start = parseInt(m[1], 10); end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1); }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`
    }
  });
}

// Klik pemberitahuan perangkat: buka/fokuskan aplikasi
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) { await c.focus(); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow('./');
  })());
});

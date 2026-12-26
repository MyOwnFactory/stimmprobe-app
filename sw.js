const FILES = ["assets/A1-BntetQT-.mp3","assets/A2-6XuujEvE.mp3","assets/A3-DBKzITcy.mp3","assets/A4-wzuumRuv.mp3","assets/A5-COFQ6e48.mp3","assets/A6-CPa5er7U.mp3","assets/C2-BTow4GBi.mp3","assets/C3-id_HLjTn.mp3","assets/C4-DGBMUONH.mp3","assets/C5-B4oSu0hI.mp3","assets/C6-CK5RdBqg.mp3","assets/Ds2-C3P-6g_D.mp3","assets/Ds3-CRlZGDat.mp3","assets/Ds4-D4MdG894.mp3","assets/Ds5-BBndyv6p.mp3","assets/Ds6-FGTvFUAs.mp3","assets/Fs2-CduGZzuT.mp3","assets/Fs3-CH_wJzF5.mp3","assets/Fs4-DCW7kO9f.mp3","assets/Fs5-DKEPb2Z4.mp3","assets/Fs6-BUllTpjL.mp3","assets/Uebersicht-DJ4cnqWx.css","assets/Uebersicht-Dg0L9I5A.js","assets/__vite-browser-external-BaGM2vwG.js","assets/index-Bi9XJqtE.css","assets/index-DNckV6l6.js","assets/rolldown-runtime-B0fFmPBj.js","assets/seiten-AI9-4AAP.css","assets/seiten-B10Q7jsL.css","assets/seiten-B2ta-H33.js","assets/seiten-Biwjf3nz.js","assets/seiten-Bnyz8lcr.js","assets/seiten-BuTX05dg.css","assets/seiten-C0bEbBNx.js","assets/seiten-C88gFFXh.css","assets/seiten-C8cKN92F.js","assets/seiten-CN8dy7rB.js","assets/seiten-CTFMkcwa.css","assets/seiten-CYgCogFa.css","assets/seiten-CpaTlbWA.js","assets/seiten-Cwc1Rr8Q.css","assets/seiten-D95PlcrF.js","assets/seiten-DDi-Nqx-.js","assets/seiten-DSyvPHoQ.css","assets/seiten-DbTb4cEt.css","assets/seiten-Dj7yOtlD.js","assets/seiten-DvpZhFVn.js","assets/seiten-gYrPnHiZ.css","assets/seiten-oEPsglEh.js","assets/singen-DzrMMPYt.js","assets/singen-jJz5Cd30.css","assets/uebung-BtEwUH_I.js","assets/uebung-Dl7RrZDO.js","assets/uebung-FoK7d5OE.js","assets/uebung-dTyZ-qFB.js","assets/verovio-ChMnxb8l.js","assets/verovio-module-DhjU4HJD.js","assets/werkstatt-rfVQfqYb.js","assets/werkstatt-y3rGsHdV.js","index.html","lizenzen/GPL-3.0.txt","lizenzen/LGPL-3.0.txt","lizenzen/MIT.txt","manifest.webmanifest","symbole/180.png","symbole/192.png","symbole/512.png","symbole/maske-512.png"];
const VERSION = "2c1029a4dc978211";
// Service worker. The build puts `const FILES` (every file of the build) and `const VERSION` in front of this
// (offlinePlugin in vite.config.mts).
//
// All pages come from the cache of one version. A new version is downloaded in the background and takes over once no
// window of the app is open any more: there is deliberately no skipWaiting(), so nothing changes while someone sings.

const SCOPE = self.registration.scope;
// The origin may be shared with other apps (GitHub Pages), so caches are named after the scope.
const PREFIX = `offline ${SCOPE} `;
const CACHE = PREFIX + VERSION;
const url = (path) => new URL(path, SCOPE).href;
const INDEX = url("index.html");
const VERSION_URL = url("version");
const KNOWN = new Set(FILES.map(url));

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        [...KNOWN, VERSION_URL].map(async (file) => {
          // Files under assets/ are named after their content: what an older version has is still right.
          const old = file.startsWith(url("assets/")) ? await caches.match(file) : undefined;
          if (old) return cache.put(file, old);
          const response = await fetch(file, { cache: "no-cache" });
          if (!response.ok) throw new Error(`offline: ${response.status}`);
          return cache.put(file, response);
        }),
      );
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
      await self.clients.claim();
    })(),
  );
});

async function cached(file) {
  const cache = await caches.open(CACHE);
  return (await cache.match(file)) ?? fetch(file);
}

/** The version, with the feature flags: from the network, and from the cache when that fails or takes too long. */
async function version() {
  const cache = await caches.open(CACHE);
  const fresh = fetch(VERSION_URL, { cache: "no-store" }).then(async (response) => {
    if (!response.ok) throw new Error(`version: ${response.status}`);
    await cache.put(VERSION_URL, response.clone());
    return response;
  });
  const slow = new Promise((resolve) => setTimeout(resolve, 2500));
  try {
    return (await Promise.race([fresh, slow])) ?? (await cache.match(VERSION_URL)) ?? (await fresh);
  } catch {
    return (await cache.match(VERSION_URL)) ?? Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(SCOPE)) return;
  const file = request.url.replace(/[?#].*$/, "");
  if (file === VERSION_URL) event.respondWith(version());
  else if (KNOWN.has(file) && file !== INDEX) event.respondWith(cached(file));
  else if (request.mode === "navigate" && file !== url("health") && file !== url("ready"))
    event.respondWith(cached(INDEX));
});

const FILES = ["assets/A1-BntetQT-.mp3","assets/A2-6XuujEvE.mp3","assets/A3-DBKzITcy.mp3","assets/A4-wzuumRuv.mp3","assets/A5-COFQ6e48.mp3","assets/A6-CPa5er7U.mp3","assets/Ausgleichseite-s20417wQ.js","assets/C2-BTow4GBi.mp3","assets/C3-id_HLjTn.mp3","assets/C4-DGBMUONH.mp3","assets/C5-B4oSu0hI.mp3","assets/C6-CK5RdBqg.mp3","assets/Ds2-C3P-6g_D.mp3","assets/Ds3-CRlZGDat.mp3","assets/Ds4-D4MdG894.mp3","assets/Ds5-BBndyv6p.mp3","assets/Ds6-FGTvFUAs.mp3","assets/Fs2-CduGZzuT.mp3","assets/Fs3-CH_wJzF5.mp3","assets/Fs4-DCW7kO9f.mp3","assets/Fs5-DKEPb2Z4.mp3","assets/Fs6-BUllTpjL.mp3","assets/Schalter-C-xG598o.js","assets/Tempowahl-hYkPrRkr.js","assets/Uebersicht-iw7qCJuP.js","assets/Uebungsfortschritt-D6Sj3A5j.js","assets/Uebungsfortschritt-FX4M_NQl.css","assets/__vite-browser-external-D-Jazi20.js","assets/akkorde-CbgV9A_p.js","assets/aufgaben-BPw_fwTM.js","assets/aufgaben-SUcxiKNp.js","assets/chorsatz-B5i0gk7E.js","assets/einstellungen-DjZUAxyH.js","assets/gemerkt-Cgu4HT37.js","assets/index-C1XrJPnq.js","assets/index-ClIQaHv1.css","assets/lage-CYgCogFa.css","assets/lage-DlAMHBiB.js","assets/noten-lesen-CTFMkcwa.css","assets/noten-lesen-HZVNTPyk.js","assets/rhythmen-Dt2vx4Kz.js","assets/rolldown-runtime-B0fFmPBj.js","assets/rolldown-runtime-BrVfq_k5.js","assets/rueckmeldung-3SuO8hNQ.js","assets/seiten-8_7FH3ey.js","assets/seiten-8kvhpB0K.js","assets/seiten-B3ssR7hQ.js","assets/seiten-BX6mfn4k.js","assets/seiten-B_zR7-1U.js","assets/seiten-BeP7_z0l.js","assets/seiten-CPvVV9gA.js","assets/seiten-CanJEMSN.js","assets/seiten-CiErWYdp.js","assets/seiten-DFDrr1tP.js","assets/seiten-DJ4cnqWx.css","assets/seiten-DQvBcjJ6.js","assets/seiten-DVICohPj.js","assets/seiten-JXjt3V7G.js","assets/seiten-XIZckRyk.js","assets/seiten-adIpWRyl.js","assets/singen-CF74VEuI.js","assets/stufen-Dhw56I6n.js","assets/suche-D7SUGRlj.js","assets/teil-BAX40e0e.js","assets/uebung-0FkFqyje.js","assets/uebung-CRXNj3Or.js","assets/uebung-CsYywfqU.js","assets/uebung-Dp1oCgLp.js","assets/useAuswahl-PxqJ-8vj.js","assets/useEinstellung-BbSGq_nj.js","assets/useEinstellungen-0epl82Nf.js","assets/useEinstellungen-DpXvV41D.js","assets/useEinstellungen-bMkpwabd.js","assets/useIntervalleSingen-D_cqtwpH.js","assets/useNotenZurAufgabe-CTaoV6Jn.js","assets/useRhythmenAusStuecken-DPP_0zPq.js","assets/useRhythmusKlopfen-DLmsHiix.js","assets/useStimmeHalten-D1vF3KR9.js","assets/useVomBlattSingen-D_qE_PaX.js","assets/useZeitvorgabe-tldLXRyd.js","assets/verovio-Mo5671JW.js","assets/verovio-module-CmFnuIKe.js","assets/werkstatt-BZMuoX7X.js","assets/werkstatt-CeQq5YSq.js","index.html","lizenzen/GPL-3.0.txt","lizenzen/LGPL-3.0.txt","lizenzen/MIT.txt","manifest.webmanifest","symbole/180.png","symbole/192.png","symbole/512.png","symbole/maske-512.png"];
const VERSION = "667d242574d86974";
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

const FILES = ["assets/A1-BntetQT-.mp3","assets/A2-6XuujEvE.mp3","assets/A3-DBKzITcy.mp3","assets/A4-wzuumRuv.mp3","assets/A5-COFQ6e48.mp3","assets/A6-CPa5er7U.mp3","assets/Ausgleichseite-BtOPNwB9.js","assets/C2-BTow4GBi.mp3","assets/C3-id_HLjTn.mp3","assets/C4-DGBMUONH.mp3","assets/C5-B4oSu0hI.mp3","assets/C6-CK5RdBqg.mp3","assets/Ds2-C3P-6g_D.mp3","assets/Ds3-CRlZGDat.mp3","assets/Ds4-D4MdG894.mp3","assets/Ds5-BBndyv6p.mp3","assets/Ds6-FGTvFUAs.mp3","assets/Fs2-CduGZzuT.mp3","assets/Fs3-CH_wJzF5.mp3","assets/Fs4-DCW7kO9f.mp3","assets/Fs5-DKEPb2Z4.mp3","assets/Fs6-BUllTpjL.mp3","assets/Schalter-BfdYZA1N.js","assets/Tempowahl-CvuAPGCv.js","assets/Uebersicht-E73a8tfN.js","assets/Uebungsfortschritt-C4bdE9Yb.js","assets/Uebungsfortschritt-FX4M_NQl.css","assets/__vite-browser-external-D-Jazi20.js","assets/akkorde-C9bN4xFJ.js","assets/aufgaben-DiGKOjqj.js","assets/aufgaben-HgbGZaRX.js","assets/chorsatz-BTZYWOYH.js","assets/einstellungen-DjZUAxyH.js","assets/gemerkt-Cgu4HT37.js","assets/index-8iZLfRlD.js","assets/index-ClIQaHv1.css","assets/lage-CYgCogFa.css","assets/lage-DM0jo_bI.js","assets/noten-lesen-CTFMkcwa.css","assets/noten-lesen-HZVNTPyk.js","assets/rhythmen-WKCX1Qmw.js","assets/rolldown-runtime-B0fFmPBj.js","assets/rolldown-runtime-BrVfq_k5.js","assets/rueckmeldung-CFlERIQg.js","assets/seiten-BHCr4trd.js","assets/seiten-BJ8j_4j_.js","assets/seiten-BjjsL--M.js","assets/seiten-CSugmDKf.js","assets/seiten-CYEyFYDi.js","assets/seiten-CdFed3zF.js","assets/seiten-D7Hil0IT.js","assets/seiten-DJ4cnqWx.css","assets/seiten-DKViKKqc.js","assets/seiten-DkOci1Rb.js","assets/seiten-DykxKmdQ.js","assets/seiten-Dz_dTM0K.js","assets/seiten-YsUkS3tf.js","assets/seiten-pFPrpGoq.js","assets/seiten-s7950ARj.js","assets/seiten-uCO_IrRV.js","assets/singen-CF74VEuI.js","assets/stufen-CGHE4hHm.js","assets/suche-D7SUGRlj.js","assets/teil-V5VWpPq1.js","assets/uebung--gRfLpf_.js","assets/uebung-DTrIsMiI.js","assets/uebung-DgNbmLvd.js","assets/uebung-UOLABT_o.js","assets/useAuswahl-BLB5Cv7S.js","assets/useEinstellung-vj8FwnTn.js","assets/useEinstellungen-BhWhM6g9.js","assets/useEinstellungen-CKm84GB6.js","assets/useEinstellungen-hMgDI97Q.js","assets/useIntervalleSingen-Cbyb3GJc.js","assets/useNotenZurAufgabe-CiUZpn_d.js","assets/useRhythmenAusStuecken-BNSmYC6S.js","assets/useRhythmusKlopfen-DFyvP-iC.js","assets/useStimmeHalten-CNL0a3Ld.js","assets/useVomBlattSingen-BqhNjIDg.js","assets/useZeitvorgabe-D5G0lxiD.js","assets/verovio-Mo5671JW.js","assets/verovio-module-CmFnuIKe.js","assets/werkstatt-BZMuoX7X.js","assets/werkstatt-CeQq5YSq.js","index.html","lizenzen/GPL-3.0.txt","lizenzen/LGPL-3.0.txt","lizenzen/MIT.txt","manifest.webmanifest","symbole/180.png","symbole/192.png","symbole/512.png","symbole/maske-512.png"];
const VERSION = "a97614eb82f42baf";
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

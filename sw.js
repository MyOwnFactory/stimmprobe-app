const FILES = ["assets/A1-BntetQT-.mp3","assets/A2-6XuujEvE.mp3","assets/A3-DBKzITcy.mp3","assets/A4-wzuumRuv.mp3","assets/A5-COFQ6e48.mp3","assets/A6-CPa5er7U.mp3","assets/Ausgleichseite--aTa9j7L.js","assets/C2-BTow4GBi.mp3","assets/C3-id_HLjTn.mp3","assets/C4-DGBMUONH.mp3","assets/C5-B4oSu0hI.mp3","assets/C6-CK5RdBqg.mp3","assets/Ds2-C3P-6g_D.mp3","assets/Ds3-CRlZGDat.mp3","assets/Ds4-D4MdG894.mp3","assets/Ds5-BBndyv6p.mp3","assets/Ds6-FGTvFUAs.mp3","assets/Fs2-CduGZzuT.mp3","assets/Fs3-CH_wJzF5.mp3","assets/Fs4-DCW7kO9f.mp3","assets/Fs5-DKEPb2Z4.mp3","assets/Fs6-BUllTpjL.mp3","assets/Schalter-BP2xbhtj.js","assets/Tempowahl-CMPiucqB.js","assets/Uebersicht-B1XRhblc.js","assets/Uebungsfortschritt-BkKXTYei.js","assets/Uebungsfortschritt-FX4M_NQl.css","assets/__vite-browser-external-D-Jazi20.js","assets/akkorde-C727VG71.js","assets/aufgaben-B_dCEa21.js","assets/aufgaben-Dlzg9oQo.js","assets/chorsatz-C2WfevLr.js","assets/einstellungen-DjZUAxyH.js","assets/gemerkt-Cgu4HT37.js","assets/index-6s37IXkI.js","assets/index-ClIQaHv1.css","assets/lage-COoVswhQ.js","assets/lage-CYgCogFa.css","assets/noten-lesen-CTFMkcwa.css","assets/noten-lesen-HZVNTPyk.js","assets/rhythmen-4-YmsO4l.js","assets/rolldown-runtime-B0fFmPBj.js","assets/rolldown-runtime-BrVfq_k5.js","assets/rueckmeldung-DIeEiG8k.js","assets/seiten-AHka30-C.js","assets/seiten-B1BXuogZ.js","assets/seiten-Bee0OCzB.js","assets/seiten-C7t9E1gF.js","assets/seiten-CfLYtYX2.js","assets/seiten-Cta2rBoY.js","assets/seiten-Cu_GhDtW.js","assets/seiten-CvOwXUEW.js","assets/seiten-D5yt5Euh.js","assets/seiten-DDeAc9RN.js","assets/seiten-DJ4cnqWx.css","assets/seiten-DVX5Ny-k.js","assets/seiten-DijLgRAK.js","assets/seiten-Ev_pBWPe.js","assets/seiten-JJMXgrpQ.js","assets/seiten-MCy62jII.js","assets/singen-CF74VEuI.js","assets/stufen-CeaXEDMm.js","assets/suche-D7SUGRlj.js","assets/teil-CQ6g_uQS.js","assets/uebung-C-t4SKM7.js","assets/uebung-CLKOvbji.js","assets/uebung-DJs5MhP_.js","assets/uebung-zsdJPo0J.js","assets/useAuswahl-DNTrBtF6.js","assets/useEinstellung-C6TXMid0.js","assets/useEinstellungen-DShDuHhx.js","assets/useEinstellungen-DX0p7DZ2.js","assets/useEinstellungen-lTOZnCyP.js","assets/useIntervalleSingen-DxzdX3qt.js","assets/useNotenZurAufgabe-De8NnKs7.js","assets/useRhythmenAusStuecken-SNC3EJve.js","assets/useRhythmusKlopfen-DvpKSo4q.js","assets/useStimmeHalten-CKL2IkCe.js","assets/useVomBlattSingen-DajexlT5.js","assets/useZeitvorgabe-BERX9L79.js","assets/verovio-Mo5671JW.js","assets/verovio-module-CmFnuIKe.js","assets/werkstatt-BZMuoX7X.js","assets/werkstatt-CeQq5YSq.js","index.html","lizenzen/GPL-3.0.txt","lizenzen/LGPL-3.0.txt","lizenzen/MIT.txt","manifest.webmanifest","symbole/180.png","symbole/192.png","symbole/512.png","symbole/maske-512.png"];
const VERSION = "79fb361b03675880";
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

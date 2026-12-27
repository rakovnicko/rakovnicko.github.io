// Aplikace je na https://poznejrakovnicko.danieljakubsky.cz/. Tento soubor jen odstraní starou offline verzi.
// Maže pouze mezipaměti průvodce, na stejné doméně běží i Rakovník v čase.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((klice) => Promise.all(klice.filter((k) => k.startsWith("rakovnicko-")).map((k) => caches.delete(k))))
      .then(() => self.registration.unregister())
  );
});

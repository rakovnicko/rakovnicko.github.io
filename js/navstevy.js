// Počítání návštěv. Stejný soubor je v Rakovnicku i v Osmi ozdobách.
// Odesílá se jen název aplikace, den a hodinu doplní skript u Google Tabulky.
// Návrat po více než 30 minutách se počítá jako nová návštěva.
(() => {
  const ADRESA = "https://script.google.com/macros/s/AKfycbzWYgtg-aKROG5H4r5jQax9fuOKRonVFLcEP_DBX8g7xUHDjosscB5cEchPEEPZjbnZQg/exec";   // adresa webové aplikace z Apps Scriptu, končí na /exec
  window.NAVSTEVY_ADRESA = ADRESA;

  // Stránka s grafem načítá soubor bez názvu aplikace, jen kvůli adrese.
  const aplikace = document.currentScript?.dataset.aplikace;
  if (!ADRESA || !aplikace || navigator.webdriver) return;

  const PAUZA = 30 * 60 * 1000;
  const KLIC = `navstevy-${aplikace}`;
  const test = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  let naposledy = 0, odesila = false, zapocteno = false;
  try {
    // Aplikace běží na různých doménách, volba se proto dá nastavit i odkazem ?nepocitat=1 (zpět ?nepocitat=0).
    const url = new URL(location.href), volba = url.searchParams.get("nepocitat");
    if (volba === "1" || volba === "0") {
      if (volba === "1") localStorage.setItem("navstevy-nepocitat", "1"); else localStorage.removeItem("navstevy-nepocitat");
      url.searchParams.delete("nepocitat");
      history.replaceState(history.state, "", url);
      alert(volba === "1" ? "Návštěvy z tohoto zařízení se teď nepočítají." : "Návštěvy z tohoto zařízení se zase počítají.");
    }
    if (localStorage.getItem("navstevy-nepocitat")) return;
    naposledy = Number(localStorage.getItem(KLIC)) || 0;
  } catch { /* soukromý režim */ }

  function zapamatuj() {
    zapocteno = true;
    naposledy = Date.now();
    try { localStorage.setItem(KLIC, String(naposledy)); } catch { /* soukromý režim */ }
  }

  async function zkontroluj() {
    if (odesila || document.visibilityState !== "visible") return;
    if (Date.now() - naposledy < PAUZA) { zapamatuj(); return; }
    odesila = true;
    try {
      // text/plain a no-cors: bez předběžného dotazu, odpověď aplikace nepotřebuje.
      await fetch(ADRESA, { method: "POST", mode: "no-cors", keepalive: true, body: JSON.stringify({ aplikace, test }) });
      zapamatuj();
    } catch { /* bez signálu: zkusí se znovu po připojení nebo návratu */ }
    odesila = false;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") zkontroluj();
    else if (zapocteno) zapamatuj();   // pauza se měří od odchodu z aplikace
  });
  window.addEventListener("online", zkontroluj);
  zkontroluj();
})();

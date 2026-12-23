// Ping senden: nach dem Echo antwortet das Buch mit einer wörtlichen Stelle.
const $ = (s) => document.querySelector(s);
const feld = $('#antwort-buch'), lead = $('#lead'), echo = $('#echo');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const el = (tag, text, attrs) => Object.assign(document.createElement(tag), { textContent: text }, attrs);
let alle, stapel = [], letzte;

async function antworte() {
  try { alle ??= await (await fetch('./assets/antworten.json')).json(); } catch { return; }
  if (!stapel.length) {
    stapel = alle.filter((a) => a !== letzte);
    for (let i = stapel.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [stapel[i], stapel[j]] = [stapel[j], stapel[i]];
    }
  }
  const a = letzte = stapel.pop();
  const satz = el('p', '', { className: 'satz' });
  a.text.split(/\s+/).forEach((wort, i) => {
    const s = el('span', wort);
    if (!ruhig.matches) s.style.animationDelay = `${i * 55}ms`;
    satz.append(s, ' ');
  });
  const ort = `#lesen/${a.teil}/${a.id}`;
  const teilen = el('button', 'Teilen', { type: 'button' });
  teilen.addEventListener('click', async () => {
    const url = new URL(ort, location.href).href;
    const daten = { text: `„${a.text}“\nDer Ping in der Maschine`, url };
    try {
      if (navigator.share) await navigator.share(daten);
      else { await navigator.clipboard.writeText(`${daten.text}\n${url}`); teilen.textContent = 'Kopiert'; }
    } catch { /* abgebrochen */ }
  });
  const quelle = el('p', '', { className: 'quelle' });
  quelle.append(el('a', `Kapitel ${a.kapitel}`, { href: ort, title: a.titel }), teilen);
  lead.hidden = true;
  feld.hidden = false;
  feld.replaceChildren(satz, quelle);
}

// Das Echo zeigt erst „Ping n …“ und nach der Laufzeit den Abstand. Dann kommt die Antwort.
new MutationObserver(() => {
  const t = echo.textContent;
  if (t && !/^Ping \d/.test(t)) antworte();
}).observe(echo, { childList: true, characterData: true, subtree: true });

// Das Terminal in Teil IV beginnt von selbst, sobald man es sieht.
const terminal = $('#ding-ping');
if (terminal) new IntersectionObserver((e, io) => {
  if (!e.some((x) => x.isIntersecting)) return;
  io.disconnect();
  if (!terminal.querySelector('pre').textContent) terminal.querySelector('.knoepfe button')?.click();
}, { threshold: .4 }).observe(terminal);

// Offline lesen
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}

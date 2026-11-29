/* ==========================================================
   Protezione spoiler per le immagini.
   Ogni immagine ha un livello:  0 = sicura, 1 = spoiler lieve, 2 = spoiler importante.
   Se non è indicato, vale 1 (protetta di default).
   Il lettore sceglie quanto proteggersi (la scelta resta salvata nel suo browser):
     Alta  = mostra solo le immagini di livello 0
     Media = mostra fino al livello 1
     Nessuna = mostra tutto
   ========================================================== */
(function (g) {
  const { h } = PrimaAlba;
  const CHIAVE = "pa-spoiler";
  const LIVELLI = [["Alta", 0, "Nascondo ogni immagine che potrebbe rivelare qualcosa"], ["Media", 1, "Nascondo solo gli spoiler importanti"], ["Nessuna", 2, "Mostro tutto"]];
  const TESTI = { 1: ["Possibile spoiler", "Questa immagine può anticipare qualcosa della storia."], 2: ["Spoiler importante", "Questa immagine rivela un momento chiave della storia."] };
  const OCCHIO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A9.8 9.8 0 0112 6c5 0 8.5 4.2 9.5 6-.4.8-1.3 2.1-2.7 3.3M6.5 7.8C4.4 9.2 3 11.2 2.5 12c1 1.800 4.500 6 9.500 6 1.400 0 2.700-.3 3.800-.8"/><path d="M9.900 10a3 3 0 004.100 4.100"/></svg>';

  function soglia() { try { const v = parseInt(localStorage.getItem(CHIAVE), 10); return v >= 0 && v <= 2 ? v : 0; } catch (e) { return 0; } }
  function imposta(n) { try { localStorage.setItem(CHIAVE, String(n)); } catch (e) { /* senza memoria locale vale solo per questa visita */ } _s = n; document.dispatchEvent(new CustomEvent("spoiler-cambiato")); }
  let _s = soglia();
  const nascosta = livello => livello > _s;

  /* Una fotografia protetta. o: { src, alt, spoiler, didascalia, fallback } */
  function figura(o) {
    const livello = o.spoiler == null ? 1 : +o.spoiler;
    let svelata = false;
    const img = h("img", { src: o.src, alt: o.alt || "", loading: "lazy", draggable: "false" });
    const t = TESTI[livello] || TESTI[1];
    const velo = h("button", { type: "button", class: "velo" }, h("span", { class: "velo-icona" }), h("span", { class: "velo-titolo", text: t[0] }), h("span", { class: "velo-testo", text: t[1] }), h("span", { class: "velo-azione", text: "Mostra comunque" }));
    velo.querySelector(".velo-icona").innerHTML = OCCHIO;
    const fig = h("figure", { class: "foto" }, img, velo);
    if (livello > 0) fig.append(h("span", { class: "badge-spoiler", text: livello === 2 ? "Spoiler" : "Possibile spoiler" }));
    if (o.didascalia) fig.append(h("figcaption", { text: o.didascalia }));
    const aggiorna = () => { const v = nascosta(livello) && !svelata; fig.classList.toggle("velata", v); velo.hidden = !v; img.setAttribute("aria-hidden", String(v)); };
    velo.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); svelata = true; aggiorna(); });
    document.addEventListener("spoiler-cambiato", () => { svelata = false; aggiorna(); });
    if (o.fallback) img.addEventListener("error", () => fig.replaceWith(o.fallback()));
    aggiorna();
    return fig;
  }

  /* Controllo a tre posizioni per scegliere il livello di protezione */
  function controllo() {
    const gruppo = h("div", { class: "segmenti", role: "radiogroup", "aria-label": "Protezione spoiler" });
    const disegna = () => gruppo.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(+b.dataset.v === _s)));
    LIVELLI.forEach(([nome, v, desc]) => {
      const b = h("button", { type: "button", role: "radio", title: desc, text: nome }); b.dataset.v = v;
      b.addEventListener("click", () => imposta(v)); gruppo.append(b);
    });
    document.addEventListener("spoiler-cambiato", disegna); disegna();
    return h("div", { class: "controllo-spoiler" }, h("span", { class: "etichetta", text: "Protezione spoiler" }), gruppo);
  }

  g.Spoiler = { soglia: () => _s, imposta, figura, controllo };
})(window);

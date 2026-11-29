/* Componenti condivisi per i personaggi: ritratto ad arco, carta, immagini */
(function (g) {
  const { h } = PrimaAlba;
  const accento = (d, p) => (d.gruppo.get(p.gruppo) || {}).colore || "#3b7ddd";
  const iniziale = p => ((p.nome || p.etichetta || "?").trim()[0] || "?").toUpperCase();

  /* Elenco immagini di un personaggio: `immagini: [{src, didascalia, spoiler}]` (la prima è il ritratto);
     per compatibilità vale anche il vecchio campo `immagine`. */
  function immaginiDi(p) {
    const l = Array.isArray(p.immagini) ? p.immagini.slice() : [];
    if (p.immagine) l.unshift({ src: p.immagine, spoiler: p.immagineSpoiler });
    return l;
  }

  const vuoto = p => h("div", { class: "ritratto-vuoto" }, h("span", { class: "iniziale", text: iniziale(p) }));

  /* Ritratto ad arco; `base` = percorso dalla pagina alla radice del sito ("" o "../") */
  function ritratto(d, p, base) {
    const arco = h("div", { class: "arco" + (p.defunto ? " defunto" : "") });
    arco.style.setProperty("--accent", accento(d, p));
    const im = immaginiDi(p)[0];
    arco.append(im ? Spoiler.figura({ src: base + im.src, alt: PrimaAlba.nomeCompleto(p), spoiler: im.spoiler, fallback: () => vuoto(p) }) : vuoto(p));
    if (p.defunto) arco.append(h("span", { class: "croce", title: "Defunto/a", text: "†" }));
    return arco;
  }

  function carta(d, p, base) {
    const gr = d.gruppo.get(p.gruppo);
    const el = h("article", { class: "personaggio-card" }, ritratto(d, p, base),
      h("div", { class: "dida" },
        h("span", { class: "casata", text: gr ? gr.nome : (p.stato === "mortale" ? "Mortale" : "") }),
        h("h3", {}, h("a", { class: "nome-link", href: base + "pages/personaggio.html?id=" + p.id, text: PrimaAlba.nomeCompleto(p) })),
        h("p", { class: "ruolo", text: p.ruolo || "" })));
    el.style.setProperty("--accent", accento(d, p));
    return el;
  }

  g.Schede = { accento, iniziale, immaginiDi, ritratto, carta };
})(window);

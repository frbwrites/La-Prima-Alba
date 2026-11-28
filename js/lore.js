/* Funzioni comuni per le pagine di lore */
(function (global) {
  const { h } = PrimaAlba;
  const norm = s => (s || "").normalize("NFC").trim().toLocaleLowerCase("it");
  const WIKI = /(!?)\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]/g;

  async function carica(base) {
    const r = await fetch(base + "data/lore-index.json", { cache: "no-cache" });
    if (!r.ok) throw new Error("Indice della lore non trovato (data/lore-index.json)");
    const idx = await r.json();
    const perId = new Map(idx.note.map(n => [n.id, n])), perNome = new Map();
    idx.note.forEach(n => [n.titolo, ...n.alias].forEach(x => { const k = norm(x); if (k && !perNome.has(k)) perNome.set(k, n); }));
    return { ...idx, perId, perNome };
  }

  const trova = (L, nome) => L.perNome.get(norm(nome)) || null;
  const href = n => "nota.html?id=" + n.id;

  /* [[Collegamenti]] di Obsidian -> link Markdown; se la nota non c'è, testo semplice */
  function conLink(L, md) {
    return md.replace(WIKI, (m, bang, t, al) => {
      if (bang) return "";
      const n = trova(L, t), etichetta = (al || t).trim();
      return n ? `[${etichetta}](${href(n)})` : `<span class="mancante">${etichetta}</span>`;
    });
  }

  /* Valore di una proprietà (può contenere [[collegamenti]]) -> nodi DOM */
  function valore(L, v) {
    const nodi = []; let ultimo = 0, m; WIKI.lastIndex = 0;
    while ((m = WIKI.exec(v))) {
      if (m.index > ultimo) nodi.push(v.slice(ultimo, m.index));
      const n = trova(L, m[2]), et = (m[3] || m[2]).trim();
      nodi.push(n ? h("a", { href: href(n), text: et }) : et);
      ultimo = m.index + m[0].length;
    }
    if (ultimo < v.length) nodi.push(v.slice(ultimo));
    return nodi;
  }

  /* Albero categoria > cartelle > note */
  function albero(L, note, corrente) {
    const radice = { sub: new Map(), note: [] };
    note.forEach(n => { let nodo = radice; n.cartelle.forEach(c => { if (!nodo.sub.has(c)) nodo.sub.set(c, { sub: new Map(), note: [] }); nodo = nodo.sub.get(c); }); nodo.note.push(n); });
    const contiene = (nodo) => nodo.note.some(n => n.id === corrente) || [...nodo.sub.values()].some(contiene);
    const disegna = (nodo) => {
      const ul = h("ul", { class: "albero-lore" });
      [...nodo.sub.entries()].sort((a, b) => a[0].localeCompare(b[0], "it")).forEach(([nome, f]) => {
        const d = h("details", {}, h("summary", { text: nome }), disegna(f)); if (contiene(f)) d.open = true; ul.append(h("li", {}, d));
      });
      nodo.note.sort((a, b) => a.titolo.localeCompare(b.titolo, "it")).forEach(n =>
        ul.append(h("li", {}, h("a", { href: href(n), text: n.titolo, ...(n.id === corrente ? { "aria-current": "page" } : {}) }))));
      return ul;
    };
    return disegna(radice);
  }


  /* Valore di una proprietà come "chip" cliccabile */
  function chip(L, v) {
    const m = /^\s*\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]\s*$/.exec(v);
    if (m) {
      const n = trova(L, m[1]), et = (m[2] || m[1]).trim();
      return n ? h("a", { class: "chip", href: href(n), text: et }) : h("span", { class: "chip chip-spento", text: et });
    }
    return h("span", { class: "chip" }, ...valore(L, v));
  }

  /* Note raggruppate per sottocartella, come chip */
  function gruppi(L, note) {
    const per = new Map();
    note.forEach(n => { const k = n.cartelle.join(" › "); (per.get(k) || per.set(k, []).get(k)).push(n); });
    return [...per.entries()].sort((a, b) => a[0].localeCompare(b[0], "it")).map(([k, ns]) =>
      h("div", { class: "gruppo-lore" }, ...(k ? [h("h3", { text: k })] : []),
        h("ul", { class: "chips" }, ...ns.sort((a, b) => a.titolo.localeCompare(b.titolo, "it")).map(n => h("li", {}, h("a", { class: "chip", href: href(n), text: n.titolo }))))));
  }

  global.Lore = { chip, gruppi, carica, trova, href, conLink, valore, albero, norm };
})(window);

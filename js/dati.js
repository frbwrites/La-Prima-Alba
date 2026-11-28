/* ==========================================================
   La Prima Alba · caricamento e controllo dei dati
   Usato da tutte le pagine (personaggi, mappa, alberi...).
   ========================================================== */
(function (global) {
  const TIPI_RELAZIONE = ["trasformato", "genitore", "fratelli", "gemelli", "amore"];

  async function leggi(file) {
    const risposta = await fetch(file, { cache: "no-cache" });
    if (!risposta.ok) throw new Error("Impossibile leggere " + file + " (" + risposta.status + ")");
    return risposta.json();
  }

  /* base: percorso della cartella data/ visto dalla pagina.
     Dalle pagine dentro /pages/ usa "../data/". */
  async function carica(base) {
    base = base || "data/";
    const [personaggi, gruppi, relazioni] = await Promise.all([
      leggi(base + "personaggi.json"),
      leggi(base + "gruppi.json"),
      leggi(base + "relazioni.json"),
    ]);
    return {
      personaggi, gruppi, relazioni,
      persona: new Map(personaggi.map(p => [p.id, p])),
      gruppo: new Map(gruppi.map(g => [g.id, g])),
    };
  }

  function nomeCompleto(p) {
    if (p.nome) return [p.nome, p.cognome].filter(Boolean).join(" ");
    return p.etichetta || p.id;
  }

  function relazioniDi(dati, id) {
    return dati.relazioni.filter(r => r.da === id || r.a === id);
  }

  /* Restituisce un elenco di problemi trovati nei dati (vuoto = tutto ok). */
  function verifica(dati) {
    const problemi = [];
    const visti = new Set();
    dati.personaggi.forEach(p => {
      if (visti.has(p.id)) problemi.push("ID duplicato: " + p.id);
      visti.add(p.id);
      if (p.gruppo && !dati.gruppo.has(p.gruppo)) problemi.push(p.id + ": gruppo inesistente (" + p.gruppo + ")");
      if (!["completa", "minima"].includes(p.scheda)) problemi.push(p.id + ": valore di 'scheda' non valido");
    });
    dati.relazioni.forEach(r => {
      if (!dati.persona.has(r.da)) problemi.push(r.id + ": personaggio inesistente (" + r.da + ")");
      if (!dati.persona.has(r.a)) problemi.push(r.id + ": personaggio inesistente (" + r.a + ")");
      if (!TIPI_RELAZIONE.includes(r.tipo)) problemi.push(r.id + ": tipo sconosciuto (" + r.tipo + ")");
    });
    return problemi;
  }


  /* Frase leggibile per una relazione vista dal personaggio `id`. */
  function descrivi(r, id) {
    const esce = r.da === id;
    const ruolo = r.ruolo ? " (" + r.ruolo + ")" : "";
    const t = {
      trasformato: esce ? ["Ha trasformato", ruolo] : ["Trasformato/a da", ruolo],
      genitore: esce ? ["Genitore di", ruolo] : ["Figlio/a di", ""],
      fratelli: ["Fratello/sorella di", ""],
      gemelli: ["Gemello/a di", ""],
      amore: esce ? ["Ama", ""] : ["Amato/a da", ""],
    }[r.tipo];
    return { etichetta: t[0], nota: t[1], altro: esce ? r.a : r.da };
  }

  /* Da un link Spotify normale ricava l'indirizzo per l'incorporamento. */
  function spotifyEmbed(url) {
    const m = /open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|show|episode)\/([A-Za-z0-9]+)/.exec(url || "");
    return m ? { src: "https://open.spotify.com/embed/" + m[1] + "/" + m[2], altezza: m[1] === "track" ? 152 : 352 } : null;
  }

  /* Crea un elemento: h("a", {href: "..", text: ".."}, figli...) */
  function h(tag, attr, ...figli) {
    const e = document.createElement(tag);
    for (const k in (attr || {})) k === "text" ? (e.textContent = attr[k]) : e.setAttribute(k, attr[k]);
    e.append(...figli);
    return e;
  }

  function link(dati, id) {
    const p = dati.persona.get(id);
    const href = p.scheda === "completa" ? "personaggio.html?id=" + id : "alberi.html#" + id;
    return h("a", { href, text: (p.defunto ? "† " : "") + nomeCompleto(p) });
  }

  global.PrimaAlba = { descrivi, spotifyEmbed, h, link, carica, nomeCompleto, relazioniDi, verifica, TIPI_RELAZIONE };
})(window);

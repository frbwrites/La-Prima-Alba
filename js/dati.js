/* ==========================================================
   La Prima Alba · caricamento e controllo dei dati
   Usato da tutte le pagine (personaggi, mappa, alberi...).
   ========================================================== */
(function (global) {
  const TIPI_RELAZIONE = ["trasformato", "genitore", "fratelli", "gemelli", "amore"];

  async function leggi(file) {
    const risposta = await fetch(file);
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

  global.PrimaAlba = { carica, nomeCompleto, relazioniDi, verifica, TIPI_RELAZIONE };
})(window);

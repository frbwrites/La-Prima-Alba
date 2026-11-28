/* Intestazione e piè di pagina comuni. Per aggiungere una sezione, cambia l'elenco `voci`. */
(function () {
  const base = document.currentScript.dataset.base || "";
  const voci = [
    ["Lore", "pages/lore.html"],
    ["Personaggi", "pages/personaggi.html"],
    ["Mappa", "pages/mappa.html"],
    ["Alberi genealogici", "pages/alberi.html"],
  ];
  const qui = location.pathname.split("/").pop();
  document.addEventListener("DOMContentLoaded", () => {
    const li = voci.map(([nome, href]) => href
      ? `<li><a href="${base + href}"${qui && href.endsWith(qui) ? ' aria-current="page"' : ""}>${nome}</a></li>`
      : `<li><span class="soon" title="In arrivo">${nome}</span></li>`).join("");
    document.body.insertAdjacentHTML("afterbegin",
      `<header class="site-header"><a class="brand" href="${base}index.html">La Prima Alba</a><nav aria-label="Sezioni del sito"><ul>${li}</ul></nav></header>`);
    document.body.insertAdjacentHTML("beforeend",
      `<footer class="site-footer"><div class="fregio" aria-hidden="true"></div><p>Un romanzo di Francesca Budel, illustrato da Alessandra Stracchi.</p><p>Edito da Black Dog.</p></footer>`);
  });
})();

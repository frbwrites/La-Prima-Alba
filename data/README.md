# Come funzionano i dati

Tre file, tutti in formato JSON (testo con virgolette, virgole e parentesi graffe: attenzione a non cancellarle).

## personaggi.json
Una voce per persona. Esempio:

```json
{
 "id": "misha",
 "nome": "Misha",
 "cognome": "di Zilmorin",
 "gruppo": "zilmorin",
 "stato": "mortale",
 "scheda": "completa",
 "spoiler": 0
}
```

- `id`: nome breve, minuscolo, senza spazi né accenti. Non va mai cambiato dopo averlo usato nelle relazioni.
- `gruppo`: l'`id` di una casata o famiglia in gruppi.json (oppure `null`).
- `stato`: `mortale` o `immortale`.
- `scheda`: `completa` (pagina dedicata con musica, immagini, testo) oppure `minima` (compare solo negli alberi e negli elenchi).
  Per promuovere un personaggio basta cambiare `minima` in `completa` e aggiungere i campi `citazione`, `descrizione`, `immagine`, `spotify`, `pinterest` (guarda Misha come modello).
- `spoiler`: 0 = sicuro, 1 = rivela qualcosa della trama, 2 = rivela un finale o un colpo di scena. Servirà alla modalità senza spoiler.
- `defunto`: `true` o `false`.
- `ignoto: true` + `etichetta` per personaggi senza nome (es. "Padre di Lisbeth").
- `cognomePrecedente` per chi ha cambiato cognome.

## gruppi.json
Casate (`"tipo": "casata"`), famiglie e villaggi mortali. Il `colore` è quello usato nello schema Miro. `stemma` accoglierà il percorso dell'immagine (es. `assets/stemmi/mangden.svg`). `"inArrivo": true` per le casate non ancora pronte (Garai).

## relazioni.json
Una voce per legame, sempre da → a.

| tipo | significato | campi utili |
|---|---|---|
| `trasformato` | `da` ha trasformato `a` | `ruolo`: `pater` o `mater` |
| `genitore` | `da` è genitore di `a` (mortali) | `ruolo`: `madre`/`padre` |
| `fratelli` | legame di fratellanza | |
| `gemelli` | gemelli | |
| `amore` | `da` ama `a` | |

Aggiungi `"daVerificare": true` e una `nota` se un legame è ancora incerto: compare nella pagina di controllo.

## Controllo
Dopo ogni modifica apri `pages/verifica-dati.html` sul sito: segnala id sbagliati, gruppi inesistenti e personaggi che mancano.

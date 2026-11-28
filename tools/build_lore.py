#!/usr/bin/env python3
"""Legge le note Markdown di Obsidian in lore/ e crea data/lore-index.json
(elenco note, categorie, collegamenti [[...]], citazioni inverse, testo per la ricerca).
Solo libreria standard. Si lancia da solo su GitHub ad ogni modifica di lore/,
oppure in locale con:  python3 tools/build_lore.py
Una nota si nasconde dal sito con la proprietà  pubblica: false"""
import json, re, unicodedata
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
LORE, USCITA = RADICE / "lore", RADICE / "data" / "lore-index.json"
NASCOSTE = {"tags", "tag", "aliases", "alias", "cssclasses", "classicss", "pubblica", "spoiler", "riassunto"}
WIKI = re.compile(r"(!?)\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]")

norm = lambda s: unicodedata.normalize("NFC", s).strip().casefold()
pulisci = lambda s: re.sub(r"^\s*\d+\s*[.\-)]\s*", "", unicodedata.normalize("NFC", s)).strip()
def ordine(s):
    m = re.match(r"^\s*(\d+)", s); return int(m.group(1)) if m else 0

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "nota"

def senza_apici(v):
    v = v.strip()
    return v[1:-1] if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'" else v

def dividi(v):
    out, cur, q = [], "", None
    for c in v:
        if q: q = None if c == q else q; cur += c
        elif c in "\"'": q = c; cur += c
        elif c == ",": out.append(cur); cur = ""
        else: cur += c
    return out + [cur]

def frontmatter(t):
    m = re.match(r"^---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|$)", t, re.S)
    if not m: return {}, t
    props, chiave = {}, None
    for riga in m.group(1).splitlines():
        if not riga.strip() or riga.lstrip().startswith("#"): continue
        e = re.match(r"^\s+-\s*(.*)$", riga)
        if e and chiave is not None: props[chiave].append(senza_apici(e.group(1))); continue
        k = re.match(r"^([^:]+):\s*(.*)$", riga)
        if k:
            chiave, v = k.group(1).strip(), k.group(2).strip()
            if v == "": props[chiave] = []
            elif v.startswith("[") and v.endswith("]") and not v.startswith("[["):
                props[chiave] = [senza_apici(x) for x in dividi(v[1:-1]) if x.strip()]
            else: props[chiave] = [senza_apici(v)]
    return props, t[m.end():]

def testo_semplice(corpo):
    t = WIKI.sub(lambda m: "" if m.group(1) else (m.group(3) or m.group(2)).strip(), corpo)
    t = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", t)
    return re.sub(r"\s+", " ", re.sub(r"[#*_`>~=|]+", " ", t)).strip()

def main():
    note, usati = [], set()
    for p in sorted(LORE.rglob("*.md")):
        if p.name.lower() == "readme.md" or p.name.startswith("_"): continue
        rel = p.relative_to(LORE).parts
        props, corpo = frontmatter(p.read_text(encoding="utf-8-sig"))
        if senza_apici((props.get("pubblica") or ["true"])[0]).lower() in ("false", "no", "0"): continue
        titolo = unicodedata.normalize("NFC", p.stem)
        base = slug(titolo); id_ = base; n = 2
        while id_ in usati: id_ = f"{base}-{n}"; n += 1
        usati.add(id_)
        minuscole = {k.lower(): v for k, v in props.items()}
        sp = re.match(r"\d", (minuscole.get("spoiler") or ["0"])[0])
        piano = testo_semplice(corpo)
        primo = next((r.strip() for r in corpo.splitlines() if r.strip() and not r.lstrip().startswith(("#", ">", "-", "|", "!"))), "")
        note.append({
            "id": id_, "titolo": titolo, "file": "lore/" + "/".join(unicodedata.normalize("NFC", x) for x in rel),
            "categoria": pulisci(rel[0]) if len(rel) > 1 else "Generale",
            "_ord": ordine(rel[0]) if len(rel) > 1 else 0,
            "cartelle": [pulisci(x) for x in rel[1:-1]],
            "alias": minuscole.get("aliases") or minuscole.get("alias") or [],
            "tag": minuscole.get("tags") or minuscole.get("tag") or [],
            "spoiler": int(sp.group()) if sp else 0,
            "riassunto": senza_apici((minuscole.get("riassunto") or [""])[0]) or testo_semplice(primo)[:220],
            "props": {k: v for k, v in props.items() if k.lower() not in NASCOSTE and v},
            "testo": piano, "_corpo": corpo,
        })
    nomi = {}
    for nt in note:
        for x in [nt["titolo"], *nt["alias"]]: nomi.setdefault(norm(x), nt["id"])
    citata = {nt["id"]: [] for nt in note}
    for nt in note:
        fonti = nt["_corpo"] + " " + " ".join(v for vs in nt["props"].values() for v in vs)
        dest = []
        for m in WIKI.finditer(fonti):
            d = nomi.get(norm(m.group(2)))
            if d and d != nt["id"] and d not in dest: dest.append(d)
        nt["link"] = dest
        for d in dest: citata[d].append(nt["id"])
    cats = {}
    for nt in note: cats[nt["categoria"]] = nt["_ord"]
    for nt in note: nt["citataIn"] = citata[nt["id"]]; del nt["_ord"], nt["_corpo"]
    indice = {"categorie": [{"nome": c, "ordine": o} for c, o in sorted(cats.items(), key=lambda x: (x[1], x[0]))], "note": note}
    USCITA.parent.mkdir(exist_ok=True)
    USCITA.write_text(json.dumps(indice, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(note)} note, {len(cats)} categorie -> {USCITA.relative_to(RADICE)}")

main()

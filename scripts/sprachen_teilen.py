#!/usr/bin/env python3
"""Macht aus sprachen.json (von Hand) und uebersetzung.json (Google) je eine kleine Datei pro Sprache.
So lädt ein Besucher nur seine Sprache. Die Dateien in sprache/ nie von Hand ändern."""
import json, pathlib, re

hand = json.loads(pathlib.Path("sprachen.json").read_text("utf-8"))
goo = json.loads(pathlib.Path("uebersetzung.json").read_text("utf-8"))
ziel = pathlib.Path("sprache")
ziel.mkdir(exist_ok=True)
for i, l in enumerate(["en", "tr", "ar", "pl", "ru"]):
    h = {k: v[i] for k, v in hand.items() if len(v) > i and v[i]}
    a = {k: v[i] for k, v in goo.items() if len(v) > i and v[i] and k not in h}
    neu = json.dumps({"h": h, "a": a}, ensure_ascii=False, separators=(",", ":"))
    d = ziel / f"{l}.json"
    if not d.exists() or d.read_text("utf-8") != neu:
        d.write_text(neu, "utf-8")
        print(d, "neu")

# Nachbarschaftshilfe (Ordner boerse): eigene Texte von Hand, dazu ihre Texte aus dem Website-Sheet
bh = json.loads(pathlib.Path("boerse/sprachen.json").read_text("utf-8"))
texte = [x["Text"].strip() for x in json.loads(pathlib.Path("daten.json").read_text("utf-8")).get("Texte", [])
         if x["Stelle"].startswith(("Börse", "Impressum")) and x["Text"].strip()]
ziel = pathlib.Path("boerse/sprache")
ziel.mkdir(exist_ok=True)
teile = lambda t: [y.strip() for y in re.split(r"[;؛](?=\s|$)", t) if y.strip()]


def fremd(t, i):
    """Übersetzung eines Sheet-Texts: erst von Hand, dann Google. Zahlen stehen von Hand als #."""
    z = re.findall(r"\d+", t)
    for m in (hand, goo):
        for k in (t, re.sub(r"\d+", "#", t)):
            v = m.get(k)
            if v and len(v) > i and isinstance(v[i], str) and v[i]:
                r = iter(z)
                return re.sub("#", lambda _: next(r, ""), v[i]) if k != t else v[i]


for i, l in enumerate(["en", "tr", "ar", "pl", "ru"]):
    w = {k: v[i] for k, v in bh.items()}
    for t in texte:
        if t in w:
            continue
        v = fremd(t, i)
        if v:
            w[t] = v
        a = teile(t)
        if len(a) > 1 and v and len(teile(v)) == len(a):
            for x, y in zip(a, teile(v)):
                w.setdefault(x, y)
    neu = json.dumps(w, ensure_ascii=False, separators=(",", ":"))
    d = ziel / f"{l}.json"
    if not d.exists() or d.read_text("utf-8") != neu:
        d.write_text(neu, "utf-8")
        print(d, "neu")

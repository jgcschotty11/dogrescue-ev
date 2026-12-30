#!/usr/bin/env python3
"""Macht aus sprachen.json (von Hand) und uebersetzung.json (Google) je eine kleine Datei pro Sprache.
So lädt ein Besucher nur seine Sprache. Die Dateien in sprache/ nie von Hand ändern."""
import json, pathlib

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

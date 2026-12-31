#!/usr/bin/env python3
"""Holt das Google Sheet und speichert es als daten.json und uebersetzung.json.

Die Website liest nur diese beiden Dateien. Ist das Sheet nicht erreichbar oder
ein Tab kaputt, bleibt für diesen Tab der letzte gute Stand stehen.
"""
import csv, io, json, pathlib, re, sys, time, urllib.parse, urllib.request

SHEET = "1lUTfNKGQ16DUXG5_o_UvQ3wuIQNbcRcWLcokI76IPgg"
DATEN, UEB = pathlib.Path("daten.json"), pathlib.Path("uebersetzung.json")
FEST = {"Texte": "Stelle", "Einstellungen": "Feld"}  # Zeilen, die die Seite immer braucht
# Darf leer sein: dann wird gerade kein Hund vermisst
VERMISST = ["Name", "Status", "Vermisst seit", "PLZ", "Ort", "Straße oder Gegend", "Geschlecht", "Rasse", "Geboren", "Farbe", "Kennzeichen",
            "Wichtig", "Nicht einfangen", "TASSO-Nummer", "Fotos", "Telefon für Sichtungen", "Besitzer einverstanden", "Zuletzt geprüft"]
KOPF = {}


def holen(tab, bereich):
    url = "https://docs.google.com/spreadsheets/d/%s/gviz/tq?tqx=out:csv&headers=1&sheet=%s%s" % (
        SHEET, urllib.parse.quote(tab), bereich)
    for versuch in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "sheet-sync"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return list(csv.reader(io.StringIO(r.read().decode("utf-8"))))
        except Exception:
            if versuch == 2:
                raise
            time.sleep(3)


def tabelle(tab, pflicht):
    """Überschriften stehen in Zeile 2, notfalls in Zeile 1. Falsche Überschriften = Fehler."""
    for bereich, erste in (("&range=A2:AZ", 3), ("", 2)):
        z = holen(tab, bereich)
        kopf = [h.strip() for h in z[0]] if z else []
        if all(p in kopf for p in pflicht):
            KOPF[tab] = erste
            return [{h: (r[i].strip() if i < len(r) else "") for i, h in enumerate(kopf) if h}
                    for r in z[1:] if any(c.strip() for c in r)]
    raise ValueError("Überschriften fehlen: " + ", ".join(pflicht))


def zahl(t):
    """Beträge kommen als „3,000 €“ oder „3.000 €“ aus dem Sheet. Die Seite braucht 3000."""
    z = re.sub(r"[^\d.,]", "", t)
    if re.fullmatch(r"\d{1,3}([.,]\d{3})+", z):
        return re.sub(r"[.,]", "", z)
    z = re.sub(r"[.,]0+$", "", z)
    return z.replace(",", ".") if re.fullmatch(r"\d+([.,]\d+)?", z) else t


def schreiben(datei, inhalt):
    neu = json.dumps(inhalt, ensure_ascii=False, indent=1) + "\n"
    if datei.exists() and json.loads(datei.read_text(encoding="utf-8")) == inhalt:
        return False
    datei.write_text(neu, encoding="utf-8")
    return True


def main():
    alt = json.loads(DATEN.read_text(encoding="utf-8"))
    neu, fehler = {}, []
    alt.setdefault("Vermisst", [])
    for tab, zeilen in alt.items():
        spalten = VERMISST if tab == "Vermisst" else list(zeilen[0])
        try:
            roh = tabelle(tab, spalten[:2])
            if not roh and tab != "Vermisst":
                raise ValueError("keine Zeilen")
            neu[tab] = [{s: x.get(s, "") for s in spalten} for x in roh]
            for x in neu[tab]:
                x.update({k: zahl(v) for k, v in x.items() if k.endswith("in Euro")})
                if re.fullmatch(r"\d{4}", x.get("PLZ", "")):
                    x["PLZ"] = "0" + x["PLZ"]
            if tab == "Vermisst":  # Fotos und Telefon des Besitzers nur mit seinem Ja, das Telefon nur während der Suche
                neu[tab] = [x for x in neu[tab] if x["Name"] and x["Status"] in ("vermisst", "wieder da")]
                for x in neu[tab]:
                    if x["Besitzer einverstanden"].lower() != "ja":
                        x["Fotos"] = x["Telefon für Sichtungen"] = ""
                    if x["Status"] != "vermisst":
                        x["Telefon für Sichtungen"] = ""
            if tab in FEST:
                da = {x[FEST[tab]] for x in neu[tab]}
                neu[tab] += [x for x in zeilen if x[FEST[tab]] not in da]
        except Exception as f:
            neu[tab] = zeilen
            fehler.append("%s: %s" % (tab, f))
    ue = json.loads(UEB.read_text(encoding="utf-8")) if UEB.exists() else {}
    try:
        roh = tabelle("Übersetzung", ["Deutsch"])
        frisch = {}
        for x in roh:
            k = re.sub(r"\s+", " ", x["Deutsch"]).replace("{Name}", "@").replace("{Zahl}", "#")
            if not k:
                continue
            platz = "#" if "{Zahl" in x["Deutsch"] else "@"
            vorher = ue.get(k, [""] * 5)
            werte = [v for h, v in x.items() if h != "Deutsch"][:5]
            werte += [""] * (5 - len(werte))
            # Google rechnet noch oder meldet einen Fehler: letzte gute Übersetzung behalten
            frisch[k] = [vorher[i] if not w or re.match(r"[#.…]|Loading|Wird geladen", w)
                         else re.sub(r"\{[^}]*\}", platz, w, count=1) for i, w in enumerate(werte)]
        if frisch:
            ue = frisch
    except Exception as f:
        fehler.append("Übersetzung: %s" % f)
    a, b = schreiben(DATEN, neu), schreiben(UEB, ue)
    print("daten.json:", "neu" if a else "unverändert", "| uebersetzung.json:", "neu" if b else "unverändert")
    print("Zeilen:", {k: len(v) for k, v in neu.items()}, "| Übersetzungen:", len(ue))
    print("Erste Zeile je Tab:", KOPF)
    if fehler:
        print("LETZTER STAND BEHALTEN bei:\n  " + "\n  ".join(fehler))
    pathlib.Path("/tmp/fehler").write_text("\n".join(fehler))


if __name__ == "__main__":
    main()

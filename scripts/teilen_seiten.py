#!/usr/bin/env python3
"""Baut in h/ je Hund und je vermisstem Hund eine winzige Seite. WhatsApp und Facebook lesen dort Foto und Text für die Vorschau,
Menschen landen sofort auf der richtigen Seite der Website. Die Dateien nie von Hand ändern."""
import html, json, pathlib, re, urllib.parse

D = json.loads(pathlib.Path("daten.json").read_text("utf-8"))
E = {x["Feld"]: x["Wert"].strip() for x in D["Einstellungen"]}
SITE = E.get("Börse Link zur Website") or "https://jgcschotty11.github.io/dogrescue-ev/"
if "github.io" not in SITE and "dogrescue" not in SITE:
    SITE = "https://jgcschotty11.github.io/dogrescue-ev/"
SITE = SITE.rstrip("/") + "/"
liste = lambda s: [x.strip() for x in (s or "").split(",") if x.strip()]


def sl(n):  # wie sl() in index.html
    n = n.strip().lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        n = n.replace(a, b)
    return re.sub(r"-$", "", re.sub(r"[^a-z0-9]+", "-", n))


def seite(k, titel, text, foto):
    q = lambda t: html.escape(t, quote=True)
    bild = SITE + ("fotos/" + urllib.parse.quote(foto) if foto else "logo.png")
    ziel = "../#" + k
    return f"""<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{q(titel)}</title><meta property="og:type" content="website"><meta property="og:site_name" content="Dog Rescue e.V."><meta property="og:title" content="{q(titel)}"><meta property="og:description" content="{q(text)}"><meta property="og:url" content="{q(SITE)}h/{k}.html"><meta property="og:image" content="{q(bild)}"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url={ziel}"><script>location.replace({json.dumps(ziel)})</script></head><body><p><a href="{ziel}">{q(titel)}</a></p></body></html>
"""


S = {}
for d in D["Hunde"]:
    n, st = d["Name"].strip(), d["Status"].strip()
    if not n or st == "ausgeblendet":
        continue
    t = {"vermittelt": f"{n} hat ein Zuhause gefunden", "unterwegs": f"{n} kommt bald"}.get(st, f"{n} sucht ein Zuhause")
    S["hund-" + sl(n)] = (t, d["Kurztext"].strip() or "Dog Rescue e.V. in Sehnde", (liste(d["Fotos"]) + [""])[0])
for v in D.get("Vermisst", []):
    n = v["Name"].strip()
    if v["Status"] == "wieder da":
        t, x = f"{n} ist wieder da", "Danke an alle, die mitgesucht haben."
    else:
        t = f"Vermisst: {n}, {v['Ort']}"
        x = f"Vermisst seit {v['Vermisst seit']}. " + ("Bitte nicht einfangen, sondern sofort anrufen." if v["Nicht einfangen"].lower() == "ja" else "Gesehen? Bitte sofort anrufen.")
    S["vermisst-" + sl(n)] = (t, x, (liste(v["Fotos"]) + [""])[0])

z = pathlib.Path("h")
z.mkdir(exist_ok=True)
for f in z.glob("*.html"):
    if f.stem not in S:
        f.unlink()
for k, (t, x, foto) in S.items():
    neu, f = seite(k, t, x, foto), z / (k + ".html")
    if not f.exists() or f.read_text("utf-8") != neu:
        f.write_text(neu, "utf-8")
        print(f, "neu")

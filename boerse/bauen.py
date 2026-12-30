#!/usr/bin/env python3
"""Fügt kern.js und google.js zu einer Datei zusammen, die man in Google Apps Script einfügt."""
import pathlib
hier = pathlib.Path(__file__).parent
teile = [(hier / n).read_text(encoding="utf-8") for n in ("google.js", "kern.js")]
teile = [t[:t.index("if (typeof module")] if "if (typeof module" in t else t for t in teile]
kopf = "/**\n * Nachbarschaftshilfe von Dog Rescue e.V.\n * Zugriff nur auf dieses eine Sheet:\n * @OnlyCurrentDoc\n */\n"
(hier / "alles-google.txt").write_text(kopf + "\n".join(teile), encoding="utf-8")

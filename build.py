#!/usr/bin/env python3
"""
Genera una versione a file singolo dell'app, con CSS e JavaScript incorporati.

Serve per pubblicare su hosting dove caricare piu' cartelle e' scomodo o dove
e' facile dimenticarsene una: il file prodotto non ha alcuna risorsa esterna,
quindi o funziona tutto o non parte nemmeno la pagina.

    python3 build.py     ->  dist/index.html

I sorgenti restano quelli modulari in css/ e js/: si lavora li', e si rigenera.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).parent
DIST = ROOT / "dist"


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    # <link rel="stylesheet" href="..."> -> <style>...</style>
    def inline_css(match):
        href = match.group(1)
        css = (ROOT / href).read_text(encoding="utf-8")
        return "<style>\n%s\n  </style>" % css

    html, n_css = re.subn(
        r'<link rel="stylesheet" href="([^"]+)"\s*/?>', inline_css, html
    )

    # <script src="..."></script> -> <script>...</script>
    def inline_js(match):
        src = match.group(1)
        js = (ROOT / src).read_text(encoding="utf-8")
        if "</script" in js.lower():
            sys.exit("ERRORE: %s contiene '</script' e non puo' essere incorporato" % src)
        return "<script>\n%s\n  </script>" % js

    html, n_js = re.subn(r'<script src="([^"]+)"></script>', inline_js, html)

    if n_css == 0 or n_js == 0:
        sys.exit("ERRORE: nessuna risorsa da incorporare, controlla index.html")

    # Nessun riferimento esterno deve sopravvivere
    leftover = re.findall(r'(?:href|src)="(?!data:|#)([^"]+)"', html)
    if leftover:
        sys.exit("ERRORE: riferimenti esterni rimasti: %s" % leftover)

    DIST.mkdir(exist_ok=True)
    out = DIST / "index.html"
    out.write_text(html, encoding="utf-8")
    print("%s  (%d fogli di stile, %d script, %.0f KB)"
          % (out.relative_to(ROOT), n_css, n_js, len(html.encode()) / 1024))


if __name__ == "__main__":
    main()

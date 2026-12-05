"""Genera, da ogni sorgente src/*.md, due file in out/:
- <codice>.html  -> da caricare su Drive come Google Doc (stile Monoposto.io)
- <codice>.md    -> copia Markdown con scheda documento e registro versioni

Uso: python build.py [--img-base URL]
--img-base: URL pubblico della cartella immagini (es. raw GitHub). Senza, le
immagini vengono incluse come data URI.
"""
import base64, html, re, sys
from pathlib import Path
import markdown, yaml

ROOT = Path(__file__).parent
BLU, BLU2, ROSSO, GRIGIO, TESTO, BORDO = "#0B2A5B", "#1F4E8C", "#E8432E", "#5F6B7A", "#1F2328", "#C9D3E3"
TITOLI = "Poppins"
CORPO = "Inter"
MONO = "Roboto Mono"
LOGO_URL = "https://monoposto.io/branding/monoposto-logo-completo.png"


def leggi(src):
    testo = src.read_text(encoding="utf-8")
    _, fm, corpo = testo.split("---", 2)
    return yaml.safe_load(fm), corpo.strip()


def scheda_righe(m):
    return [
        ("Codice", m["codice"]), ("Titolo", m["titolo"]), ("Versione", m["versione"]),
        ("Data", m["data"]), ("Autore", m["autore"]), ("Stato", m["stato"]),
        ("Destinatari", m["destinatari"]), ("Posizione", "Google Drive, Monoposto.io / " + m["cartella"]),
        ("Classificazione", "Uso interno"),
    ]


# ---------------------------------------------------------------- Markdown
def build_md(m, corpo):
    out = [f"# {m['titolo']}", "", f"*{m['sottotitolo']}*", "", "## Scheda documento", "",
           "| Campo | Valore |", "| --- | --- |"]
    out += [f"| {k} | {v} |" for k, v in scheda_righe(m)]
    out += ["", "## Registro delle versioni", "", "| Versione | Data | Modifiche |", "| --- | --- | --- |"]
    out += [f"| {v} | {d} | {c} |" for v, d, c in m["registro"]]
    out += ["", "---", ""]
    corpo_md = re.sub(r"\{\{img:([\w-]+)\|([^}]*)\}\}", r"![\2](assets/\1.png)", corpo)
    out.append(corpo_md)
    out += ["", "---", "", f"© 2026 Monoposto.io · Uso interno · {m['codice']} v{m['versione']}", ""]
    return "\n".join(out)


# ---------------------------------------------------------------- HTML
CSS = (f"body{{font-family:'{CORPO}';font-size:10.5pt;color:{TESTO}}}"
       f"h1{{font-family:'{TITOLI}';font-size:26pt;color:{BLU};margin:0 0 6pt 0}}"
       f"h2{{font-family:'{TITOLI}';font-size:16pt;color:{BLU};margin:18pt 0 8pt 0}}"
       f"h3{{font-family:'{TITOLI}';font-size:12.5pt;color:{BLU2};margin:14pt 0 6pt 0}}"
       f"p{{font-family:'{CORPO}';font-size:10.5pt;margin:0 0 8pt 0}}"
       f"li{{font-family:'{CORPO}';font-size:10.5pt;margin:0 0 3pt 0}}"
       f"th{{background-color:{BLU};color:#FFFFFF;font-family:'{CORPO}';font-size:9.5pt;padding:5px;text-align:left}}"
       f"td{{border:1px solid {BORDO};font-family:'{CORPO}';font-size:9.5pt;padding:5px;vertical-align:top}}"
       f"code{{font-family:'{MONO}';font-size:9pt;color:{BLU2}}}"
       f"pre{{font-family:'{MONO}';font-size:8.5pt;background-color:#F3F5F9}}"
       f"blockquote{{background-color:#F6F8FB;color:{BLU}}}"
       f".cod{{color:{ROSSO};font-family:'{TITOLI}';font-size:10pt}}"
       f".sub{{color:{GRIGIO};font-size:12pt}}"
       f".lab{{color:{BLU};font-family:'{TITOLI}';font-size:11pt}}"
       f".k{{background-color:#EEF2F8;color:{BLU};width:30%}}"
       f".nota{{color:{GRIGIO};font-size:9pt}}"
       f".cap{{color:{GRIGIO};font-size:9pt;text-align:center}}"
       f".fig{{text-align:center}}")


def build_html(m, corpo, img_base):
    def img(mt):
        nome, did = mt.group(1), html.escape(mt.group(2))
        return (f'\n\n<p class="fig"><img src="{img_base.rstrip("/")}/{nome}.png" width="620" alt="{did}"></p>'
                f'<p class="cap"><i>{did}</i></p>\n\n')
    corpo = re.sub(r"\{\{img:([\w-]+)\|([^}]*)\}\}", img, corpo)
    corpo = re.sub(r"^- \[ \] ", "☐ ", corpo, flags=re.M)
    corpo = re.sub(r"((?:^☐ .*\n?)+)", lambda g: "\n" + "\n\n".join(g.group(1).strip().split("\n")) + "\n\n",
                   corpo, flags=re.M)
    h = markdown.markdown(corpo, extensions=["tables", "fenced_code", "sane_lists"])
    h = re.sub(r"<(t[hd]) style=\"[^\"]*\">", r"<\1>", h)
    e = html.escape
    scheda = "".join(f'<tr><td class="k"><b>{k}</b></td><td>{e(str(v))}</td></tr>' for k, v in scheda_righe(m))
    registro = "".join(f"<tr><td>{e(v)}</td><td>{e(d)}</td><td>{e(c)}</td></tr>" for v, d, c in m["registro"])
    cop = (f'<p><img src="{LOGO_URL}" width="200" alt="Monoposto.io"></p><p><br></p>'
           f'<p class="cod"><b>{m["codice"]} · VERSIONE {m["versione"]}</b></p>'
           f'<h1>{e(m["titolo"])}</h1><p class="sub">{e(m["sottotitolo"])}</p><p><br></p>'
           f'<p class="lab"><b>Scheda documento</b></p><table>{scheda}</table><p><br></p>'
           f'<p class="lab"><b>Registro delle versioni</b></p>'
           f'<table><tr><th>Versione</th><th>Data</th><th>Modifiche</th></tr>{registro}</table>'
           f'<p class="nota">Documento ufficiale del progetto Monoposto.io. L\'originale è questo Google Doc; '
           f'la copia Markdown è nella cartella 04 Markdown e nel repository (cartella docs/).</p>')
    return (f'<html><head><meta charset="utf-8"><title>{e(m["titolo"])}</title><style>{CSS}</style></head>'
            f'<body>{cop}{h}</body></html>')


def main():
    img_base = "https://raw.githubusercontent.com/cattaneoalessio/F1-Almanac/documentazione-progetto/docs/assets"
    if "--img-base" in sys.argv:
        img_base = sys.argv[sys.argv.index("--img-base") + 1]
    (ROOT / "out").mkdir(exist_ok=True)
    for src in sorted((ROOT / "src").glob("*.md")):
        m, corpo = leggi(src)
        (ROOT / "out" / f"{m['codice']}.md").write_text(build_md(m, corpo), encoding="utf-8")
        (ROOT / "out" / f"{m['codice']}.html").write_text(build_html(m, corpo, img_base), encoding="utf-8")
        print(m["codice"], "ok")


if __name__ == "__main__":
    main()

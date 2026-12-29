"""Self-contained hybrid dashboard with a separate provenance-aware dataset."""

import base64
import json
from pathlib import Path
from importlib.resources import files


def load_hybrid(root: Path):
    return json.loads((root / "data/processed/hybrid.json").read_text(encoding="utf-8"))


def _styles(pkg, web):
    css = (
        web.joinpath("styles.css")
        .read_text(encoding="utf-8")
        .replace(
            "/*FONT*/",
            base64.b64encode(pkg.joinpath("web/inter-latin.woff2").read_bytes()).decode(),
        )
    )
    css += (
        "@font-face{font-family:Inter;src:url(data:font/woff2;base64,"
        + base64.b64encode(pkg.joinpath("web/inter-latin-ext.woff2").read_bytes()).decode()
        + ") format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+1E00-1EFF;}"
    )
    return css


def render_hybrid(data):
    pkg = files("factorytwin")
    web = pkg.joinpath("hybrid_web")
    html = web.joinpath("index.html").read_text(encoding="utf-8")
    for key, value in {
        "/*STYLE*/": _styles(pkg, web),
        "/*DATA*/": json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace(
            "<", "\\u003c"
        ),
        "/*SCENE*/": web.joinpath("scene.bundle.js").read_text(encoding="utf-8"),
        "/*DOCS*/": web.joinpath("docs.js").read_text(encoding="utf-8"),
        "/*APP*/": web.joinpath("app.js").read_text(encoding="utf-8"),
    }.items():
        html = html.replace(key, value)
    return html


def render_documentation(data, dashboard_href="hybrid.html"):
    """Render a lightweight independent docs page from the same template."""
    pkg = files("factorytwin")
    web = pkg.joinpath("hybrid_web")
    template = web.joinpath("index.html").read_text(encoding="utf-8")
    start = template.index('<section class="page docs-page" id="about" hidden>')
    end = template.index("<footer>", start)
    content = template[start:end].replace('id="about" hidden', 'id="about"', 1)
    html = web.joinpath("docs_shell.html").read_text(encoding="utf-8")
    for key, value in {
        "/*STYLE*/": _styles(pkg, web),
        "<!--DOCS_CONTENT-->": content,
        "/*DATA*/": json.dumps(
            {"meta": data["meta"]}, ensure_ascii=False, separators=(",", ":")
        ).replace("<", "\\u003c"),
        "/*DOCS*/": web.joinpath("docs.js").read_text(encoding="utf-8"),
        "/*DASHBOARD*/": dashboard_href,
    }.items():
        html = html.replace(key, value)
    return html


def save_hybrid(root: Path, output: Path):
    output.parent.mkdir(parents=True, exist_ok=True)
    data = load_hybrid(root)
    output.write_text(render_hybrid(data), encoding="utf-8")
    (output.parent / "documentation.html").write_text(render_documentation(data), encoding="utf-8")

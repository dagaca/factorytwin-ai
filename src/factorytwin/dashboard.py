"""Build the same self-contained dashboard for local serving and static hosting."""

import base64
import json
from importlib.resources import files
from pathlib import Path
from typing import Any

# Source modules are bundled in this explicit dependency order, with no CDN or Node runtime.
SCRIPT_ORDER = (
    "translations.js",
    "state.js",
    "scene.js",
    "scene_bridge.js",
    "operator.js",
    "investigation.js",
    "bootstrap.js",
)


def render_dashboard(replay: dict[str, Any]) -> str:
    web = files("factorytwin").joinpath("web")
    template = web.joinpath("index.html").read_text(encoding="utf-8")
    css = web.joinpath("styles.css").read_text(encoding="utf-8")
    vendor = web.joinpath("scene3d.bundle.js").read_text(encoding="utf-8")
    for key, filename in (
        ("__FONT_LATIN__", "inter-latin.woff2"),
        ("__FONT_EXT__", "inter-latin-ext.woff2"),
    ):
        font = base64.b64encode(web.joinpath(filename).read_bytes()).decode("ascii")
        css = css.replace(key, font)
    scripts = "\n;\n".join(web.joinpath(name).read_text(encoding="utf-8") for name in SCRIPT_ORDER)
    # Prevent attacker-controlled text from closing a script tag, including generated data.
    data = json.dumps(replay, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    return (
        template.replace("__CSS__", css)
        .replace("__DATA__", data)
        .replace("__VENDOR__", vendor)
        .replace("__SCRIPT__", "(function () {\n" + scripts + "\n})();")
    )


def save_dashboard(path: Path, replay: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(render_dashboard(replay), encoding="utf-8")

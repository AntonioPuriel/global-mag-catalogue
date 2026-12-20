"""Builds docs/index.html from scripts/template.html, scripts/app.js and data/tree.json.

Usage: python scripts/build_page.py   (after scripts/export_tree.R)
"""
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
tree = json.loads((root / "data/tree.json").read_text(encoding="utf-8"))
bac, arc = tree["bac"]["tips"], tree["arc"]["tips"]
shared = [t["s"] for t in bac + arc if "+" in t["s"]]

page = (root / "scripts/template.html").read_text(encoding="utf-8")
values = {
    "TOTAL": len(bac) + len(arc), "BAC": len(bac), "ARC": len(arc),
    "MHBB": shared.count("MH+BB"), "BBMO": shared.count("BB+MO"), "MHMO": shared.count("MH+MO"),
    "ALL": shared.count("MH+BB+MO"),
    "JSON": json.dumps(tree, separators=(",", ":"), ensure_ascii=False).replace("</", "<\\/"),
    "APP": (root / "scripts/app.js").read_text(encoding="utf-8"),
}
for k, v in values.items():
    page = page.replace(f"@{k}@", str(v))
out = root / "docs/index.html"
out.write_text(page, encoding="utf-8", newline="\n")
(root / "docs/.nojekyll").touch()
print({k: v for k, v in values.items() if k not in ("JSON", "APP")}, out.stat().st_size // 1024, "KB")

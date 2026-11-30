#!/usr/bin/env python3
"""Stitch projects/*.html into index.html, between the PROJECTS markers.

Edit the project files, run this, commit. index.html stays a complete
static page: nothing here runs in the browser.
"""
import pathlib, re, sys

ORDER = ["excavation", "steering", "interpretability", "symbolic"]
START = "  <!-- PROJECTS:START"
END = "  <!-- PROJECTS:END -->"

root = pathlib.Path(__file__).parent
index = root / "index.html"
html = index.read_text()

a = html.index(START)
a = html.index("\n", a) + 1
b = html.index(END)

parts = []
for i, name in enumerate(ORDER, 1):
    f = root / "projects" / f"{name}.html"
    if not f.exists():
        sys.exit(f"missing {f}")
    parts.append(f"  <!-- ── Project {i} ── -->\n" + f.read_text().rstrip("\n") + "\n")

new = html[:a] + "".join(parts) + html[b:]
if new == html:
    print("index.html already up to date")
else:
    index.write_text(new)
    print(f"index.html rebuilt from {len(ORDER)} project files")

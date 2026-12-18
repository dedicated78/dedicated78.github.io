"""Build a single self-contained HTML file (CSS, JS, fonts and images inlined).

usage: python3 tools/build_standalone.py
output: dist/md-plastics-homepage-standalone.html  (opens offline by double-click)
"""
import base64, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MIME = {'.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2'}
cache = {}

def data_uri(path: Path) -> str:
    if path not in cache:
        cache[path] = f"data:{MIME[path.suffix]};base64,{base64.b64encode(path.read_bytes()).decode()}"
    return cache[path]

html = (ROOT / 'index.html').read_text()
css = (ROOT / 'assets/css/site.css').read_text()
js = (ROOT / 'assets/js/site.js').read_text()

css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', lambda m: f'url("{data_uri(ROOT / "assets/fonts" / m.group(1))}")', css)
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
html = html.replace('<link rel="stylesheet" href="assets/css/site.css">', f'<style>\n{css}\n</style>')
html = html.replace('<script src="assets/js/site.js" defer></script>', f'<script>\n{js}\n</script>')

def img(m):
    return data_uri(ROOT / m.group(0))
html = re.sub(r'assets/img/[\w.-]+\.webp', img, html)

out = ROOT / 'dist' / 'md-plastics-homepage-standalone.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html)
assert 'assets/' not in html.replace('data:', ''), 'unresolved asset reference'
print(out, f'{out.stat().st_size / 1024:.0f} KiB')

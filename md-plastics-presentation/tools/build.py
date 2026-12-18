#!/usr/bin/env python3
"""Build offline single-file versions of the deck (client-safe) and presenter view (private).

Output (dist/):
  MD-Plastics-Presentation.html          deck, all assets inlined
  md-plastics-homepage-standalone.html   concept site opened by the D key (copied)
  private/MD-Plastics-PRIVATE-presenter.html   presenter notes (only if private/ exists)
"""
import base64, os, re, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
MIME = {'.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'}


def data_uri(path):
    with open(path, 'rb') as f:
        b = base64.b64encode(f.read()).decode()
    return 'data:%s;base64,%s' % (MIME[os.path.splitext(path)[1]], b)


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def inline_fonts(css, base):
    return re.sub(r'url\("([^"]+\.woff2)"\)', lambda m: 'url("%s")' % data_uri(os.path.normpath(os.path.join(base, m.group(1)))), css)


def build_deck():
    html = read('index.html')
    css = inline_fonts(read('assets/css/deck.css'), os.path.join(ROOT, 'assets/css'))
    js = read('assets/js/deck.js')
    html = re.sub(r'<link rel="preload"[^>]+>\n', '', html)
    html = html.replace('<link rel="stylesheet" href="assets/css/deck.css">', '<style>\n%s\n</style>' % css)
    html = re.sub(r'src="(assets/img/[^"]+)"', lambda m: 'src="%s"' % data_uri(os.path.join(ROOT, m.group(1))), html)
    ev = {}
    evdir = os.path.join(ROOT, 'assets/ev')
    for f in sorted(os.listdir(evdir)):
        if f.endswith('.webp'):
            ev['assets/ev/' + f] = data_uri(os.path.join(evdir, f))
    assets = 'window.MDP_ASSETS=%s;' % ('{' + ','.join('"%s":"%s"' % kv for kv in ev.items()) + '}')
    html = html.replace('<script src="assets/js/deck.js"></script>', '<script>%s</script>\n<script>\n%s\n</script>' % (assets, js))
    html = html.replace('data-demo-src="../md-plastics/index.html"', 'data-demo-src="md-plastics-homepage-standalone.html"')
    html = html.replace('data-presenter="private/presenter.html"', 'data-presenter="private/MD-Plastics-PRIVATE-presenter.html"')
    html = html.replace('data-proposal-src="proposal.html"', 'data-proposal-src="MD-Plastics-Independent-Audit-Proposal.html"')
    assert 'assets/' not in re.sub(r'window\.MDP_ASSETS=.*?;</script>', '', html, flags=re.S).replace("'assets/ev/'", ''), 'unresolved asset reference'
    out = os.path.join(DIST, 'MD-Plastics-Presentation.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    print('deck', out, round(os.path.getsize(out) / 1024), 'KiB')


def build_proposal():
    html = read('proposal.html')
    css = inline_fonts(read('assets/css/deck.css'), os.path.join(ROOT, 'assets/css')) + '\n' + read('assets/css/proposal.css')
    html = re.sub(r'<link rel="preload"[^>]+>\n', '', html)
    html = html.replace('<link rel="stylesheet" href="assets/css/deck.css">\n<link rel="stylesheet" href="assets/css/proposal.css">', '<style>\n%s\n</style>' % css)
    html = html.replace('<script src="assets/js/proposal.js"></script>', '<script>\n%s\n</script>' % read('assets/js/proposal.js'))
    assert 'assets/' not in html, 'unresolved asset reference in proposal'
    out = os.path.join(DIST, 'MD-Plastics-Independent-Audit-Proposal.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    print('proposal', out, round(os.path.getsize(out) / 1024), 'KiB')


def build_presenter():
    src = os.path.join(ROOT, 'private/presenter.html')
    if not os.path.exists(src):
        print('presenter: private/presenter.html not found, skipped')
        return
    html = inline_fonts(read('private/presenter.html'), os.path.join(ROOT, 'private'))
    html = html.replace('data-deck="../index.html"', 'data-deck="../MD-Plastics-Presentation.html"')
    html = html.replace('data-proposal="../proposal.html"', 'data-proposal="../MD-Plastics-Independent-Audit-Proposal.html"')
    os.makedirs(os.path.join(DIST, 'private'), exist_ok=True)
    out = os.path.join(DIST, 'private/MD-Plastics-PRIVATE-presenter.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(html)
    print('presenter', out, round(os.path.getsize(out) / 1024), 'KiB')


def copy_concept():
    src = os.path.join(ROOT, '..', 'md-plastics', 'dist', 'md-plastics-homepage-standalone.html')
    if not os.path.exists(src):
        sys.exit('concept standalone missing: run md-plastics/tools/build_standalone.py first')
    shutil.copy(src, os.path.join(DIST, 'md-plastics-homepage-standalone.html'))
    print('concept copied')


if __name__ == '__main__':
    os.makedirs(DIST, exist_ok=True)
    build_deck()
    build_proposal()
    build_presenter()
    copy_concept()

"""Build iSense Curator as a small multi-file site: index.html + css/ + js/ + fonts/. Still offline, no network."""
import json, pathlib, re, shutil
from build import FONTS, ICONS

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
OUT = ROOT / 'dist' / 'stack'
for d in ('css', 'js', 'fonts'):
    (OUT / d).mkdir(parents=True, exist_ok=True)

(OUT / 'js' / 'icons.js').write_text('window.ICONS = ' + json.dumps(ICONS) + ';\n')

faces = []
for pkg, fam, w, st in [('eb-garamond', 'EB Garamond', 500, 'normal'), ('eb-garamond', 'EB Garamond', 600, 'normal')] + \
        [('funnel-sans', 'Funnel Sans', w, 'normal') for w in (400, 500, 600, 700, 800)] + [('funnel-sans', 'Funnel Sans', 400, 'italic')]:
    name = f'{pkg}-latin-{w}-{st}.woff2'
    shutil.copy(FONTS / name, OUT / 'fonts' / name)
    faces.append(f"@font-face {{ font-family: '{fam}'; font-style: {st}; font-weight: {w}; font-display: block; src: url(../fonts/{name}) format('woff2'); }}")
(OUT / 'css' / 'fonts.css').write_text('\n'.join(faces) + '\n')
shutil.copy(SRC / 'styles.css', OUT / 'css' / 'styles.css')
for n in ('phi', 'data', 'app'): shutil.copy(SRC / f'{n}.js', OUT / 'js' / f'{n}.js')

html = (SRC / 'index.html').read_text()
html = html.replace("default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data:;",
                    "default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; img-src 'self' data:;")
html = re.sub(r'<style>.*?</style>', '<link rel="stylesheet" href="css/fonts.css">\n<link rel="stylesheet" href="css/styles.css">', html, flags=re.S)
html = re.sub(r'<script>.*?</script>', '\n'.join(f'<script src="js/{n}.js"></script>' for n in ('icons', 'phi', 'data', 'app')), html, flags=re.S)
(OUT / 'index.html').write_text(html)
for p in sorted(OUT.rglob('*')):
    if p.is_file(): print(p.relative_to(OUT), p.stat().st_size)

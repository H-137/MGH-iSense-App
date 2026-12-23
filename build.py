"""Build iSense Curator into one self-contained, offline HTML file (fonts, icons and code inlined)."""
import base64, json, pathlib, re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / 'src'
SVG = ROOT / 'assets'
FONTS = SVG / 'fonts'
DIST = ROOT / 'dist'


def icon(name, keep_color=False):
    s = (SVG / f'{name}.svg').read_text()
    s = s.replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg xmlns="http://www.w3.org/2000/svg" focusable="false"')
    if not keep_color:
        s = re.sub(r'(fill|stroke)="#[0-9a-fA-F]{6}"', r'\1="currentColor"', s)
    return s

ICONS = {n: icon('stepcheck' if n == 'check' else n) for n in ['speaker', 'check', 'lock', 'clock', 'warning', 'info', 'glasses', 'mouth', 'hand', 'ear', 'nose', 'people', 'arrow']}
# A shield with a tick: "checked for names and places". Drawn to match the 1.2px line icons in the file.
ICONS['shield'] = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" focusable="false"><path d="M8 1.6 2.9 3.4v4.1c0 3.1 2.2 5.6 5.1 6.9 2.9-1.3 5.1-3.8 5.1-6.9V3.4L8 1.6Z" '
                   'fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="m5.6 8 1.7 1.7 3.2-3.3" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ICONS['brandmark'] = icon('brandmark', True)
ICONS['logo'] = icon('logo', True)
ICONS['body'] = icon('body', True)

def font_face(pkg, family, weight, style='normal'):
    f = FONTS / f'{pkg}-latin-{weight}-{style}.woff2'
    b64 = base64.b64encode(f.read_bytes()).decode()
    return (f"@font-face{{font-family:'{family}';font-style:{style};font-weight:{weight};font-display:block;"
            f"src:url(data:font/woff2;base64,{b64}) format('woff2');}}")

def main():
    DIST.mkdir(exist_ok=True)
    fonts = '\n'.join([font_face('eb-garamond', 'EB Garamond', w) for w in (500, 600)] +
                      [font_face('funnel-sans', 'Funnel Sans', w) for w in (400, 500, 600, 700, 800)] +
                      [font_face('funnel-sans', 'Funnel Sans', 400, 'italic')])

    html = (SRC / 'index.html').read_text()
    html = html.replace('/*FONTS*/', fonts)
    html = html.replace('/*STYLES*/', (SRC / 'styles.css').read_text())
    html = html.replace('/*ICONS*/', 'window.ICONS = ' + json.dumps(ICONS) + ';')
    for name in ('phi', 'data', 'app'):
        html = html.replace(f'/*{name.upper()}*/', (SRC / f'{name}.js').read_text())
    out = DIST / 'iSense-Curator.html'
    out.write_text(html)
    print(out, f'{len(html) / 1024:.0f} KB')

if __name__ == "__main__":
    main()

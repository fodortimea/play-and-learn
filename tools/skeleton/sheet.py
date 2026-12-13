#!/usr/bin/env python3
"""Step 6: the preview/check sheet. usage: sheet.py <creature-id>
Renders (headless Chrome) reference, styled skeleton, pieces spread apart per level, museum board,
dirt stages and a dig-scene mock to assets/dino/previews/<id>.png. Everything is drawn in the
1000-unit grid, so the shared dirt filters from assets/dino/dirt.svg behave as in the game."""
import json, os, re, subprocess, sys
ID = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
WD = os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID)
os.chdir(WD)
P = json.load(open('pieces.json'))
CUTS = json.load(open(f'{ROOT}/assets/dino/source/{ID}/cuts.json'))
TR, S, OUT = P['transform'], P['S'], P['out']
GH = P['H'] * S                                   # grid height of the creature
BONE, EDGE, DARK = '#f3e9d2', '#c9b48a', '#3b2f2a'
bones = f'fill="{BONE}" stroke="{EDGE}" stroke-width="18" paint-order="stroke"'
dirt = re.search(r'<defs>.*</defs>', open(f'{ROOT}/assets/dino/dirt.svg').read(), re.S).group(0)

def bbox(key):  # bone bounding box of a piece in grid units: x0, y0, x1, y1
    w, h, x, y = map(int, re.match(r'(\d+)x(\d+)\+(\d+)\+(\d+)', subprocess.run(
        ['magick', f'm_{key}.png', '-format', '%@', 'info:'], capture_output=True, text=True).stdout).groups())
    return x * S, y * S, (x + w) * S, (y + h) * S

def piece(key, dx=0, dy=0, rot=0, flt=''):
    """a piece at its true position, moved by (dx,dy) grid units and turned about its centre."""
    x0, y0, x1, y1 = bbox(key); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    f = f' filter="url(#{flt})"' if flt else ''
    return (f'<g transform="translate({dx + cx:.1f},{dy + cy:.1f}) rotate({rot}) translate({-cx:.1f},{-cy:.1f})"{f}>'
            f'<g transform="scale({S:.6f}) {TR}"><g fill="{DARK}" stroke="{DARK}" stroke-width="60" stroke-linejoin="round">{OUT[key+"-halo"]}</g>{OUT[key]}</g></g>')

def place(key, cx, cy, rot=0, flt=''):
    """a piece with its bone-box centre moved to (cx,cy): the dig-site layout."""
    x0, y0, x1, y1 = bbox(key)
    return piece(key, cx - (x0 + x1) / 2, cy - (y0 + y1) / 2, rot, flt)

def svg(inner, vb, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" {extra}>{dirt}{inner}</svg>'

body = f'<g transform="scale({S:.6f}) {TR}">'
full_body = body + f'<g fill="{DARK}">{P["body"]}</g><g {bones}>{P["full"]}</g></g>'
lv = list(CUTS['levels'])
def spread(level, offs):
    keys = [f'{level}-{p}' for p in CUTS['levels'][level]]
    return f'<g {bones}>' + ''.join(piece(k, *offs[i]) for i, k in enumerate(keys)) + '</g>'

# spread offsets (grid units) per piece in cuts order; ids differ per creature, so cycle a fixed pattern
PATTERN = [(-70, -10), (-10, -10), (50, -60), (50, 80), (150, -60), (200, 60)]
sp1 = svg(spread('l1', PATTERN), f'-120 -70 1260 {GH+130:.0f}')
sp2 = svg(spread('l2', PATTERN), f'-120 -70 1260 {GH+230:.0f}')

# museum board: faint body shadow inside a dashed outline, first piece placed
first = f'{lv[-1]}-{next(iter(CUTS["levels"][lv[-1]]))}'
board = svg(f'<g transform="scale({S:.6f}) {TR}"><g fill="{DARK}" opacity=".18">{P["body"]}</g>'
            f'<g fill="none" stroke="#8a7a66" stroke-width="40" stroke-dasharray="160 110">{P["body"]}</g></g>'
            f'<g {bones}>{piece(first)}</g>', f'-20 -20 1040 {GH+40:.0f}')

def dig(level, spots, seed):
    keys = [f'{level}-{p}' for p in CUTS['levels'][level]]
    pebbles = ''.join(f'<ellipse cx="{(i*977+seed*131)%1100}" cy="{(i*613+seed*71)%620}" rx="{7+(i*7)%10}" ry="{5+(i*5)%7}" fill="#b89a70" opacity=".55"/>' for i in range(26))
    items = ''.join(place(k, dx, dy, rot, flt) for k, (dx, dy, rot, flt) in zip(keys, spots))
    return svg(f'<rect width="1100" height="620" rx="16" fill="#000" filter="url(#sand-ground)"/>{pebbles}<g {bones}>{items}</g>', '0 0 1100 620')

dig1 = dig('l1', [(220, 170, -14, 'dirt-mid-1'), (770, 330, 9, 'dirt-mid-2'), (330, 500, -6, 'dirt-full-3')], 4)
dig2 = dig('l2', [(190, 440, 18, 'dirt-mid-1'), (520, 470, -12, 'dirt-full-2'), (330, 150, 7, 'dirt-mid-3'), (850, 460, -9, 'dirt-light-1'), (840, 160, 4, 'dirt-mid-2')], 9)

hk = f'{lv[-1]}-{next(iter(CUTS["levels"][lv[-1]]))}'
x0, y0, x1, y1 = bbox(hk)
def stage(flt):
    return svg(f'<g {bones}>{piece(hk, 0, 0, 0, flt)}</g>', f'{x0-30:.0f} {y0-30:.0f} {x1-x0+60:.0f} {y1-y0+60:.0f}')
stages = ''.join(f'<div class="stage">{stage(f)}<p>{n}</p></div>' for f, n in
                 (('dirt-full-1', 'dug up'), ('dirt-mid-1', 'brushed'), ('dirt-light-1', 'nearly'), ('', 'clean')))

life = f'<img src="file://{ROOT}/assets/dino/{ID}-life.svg">'
photo = f'<img src="file://{ROOT}/assets/dino/photos/{ID}.webp">'
SRCDIR = f'{ROOT}/assets/dino/source/{ID}'
if os.path.exists('ref.png') and os.path.exists(f'{SRCDIR}/mask.json'):   # made by mask.py (any reference kind)
    pass
else:                                                                     # T. rex: crop the published reconstruction
    subprocess.run(['magick', f'{SRCDIR}/' + [f for f in sorted(os.listdir(SRCDIR)) if f.endswith('reconstruction.png')][0],
                    '-crop', CUTS['crop'], '+repage', '-resize', '1400x', 'ref.png'], check=True)
SHEET = json.load(open(f'{SRCDIR}/sheet.json')) if os.path.exists(f'{SRCDIR}/sheet.json') else {}
REF_LABEL = SHEET.get('ref_label', 'Reference (CC BY 4.0)')
CREDIT = SHEET.get('credit', 'Reference: Tyrannosaurus Sue skeletal reconstruction, Scott A. Hartman, CC BY 4.0 (traced, simplified, recoloured). Photo: Connie Ma, CC BY-SA 2.0.')

html = f'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
:root {{ --sand:#efe3c8; --sand2:#e5d3ae; --ink:#3b2f2a; --muted:#7a6a58; --card:#fbf6ea; }}
* {{ box-sizing:border-box }}
body {{ margin:0; background:var(--sand); font:16px/1.4 -apple-system,"Helvetica Neue",sans-serif; color:var(--ink); padding:36px 44px; }}
h1 {{ margin:0 0 4px; font-size:28px }} .sub {{ color:var(--muted); margin:0 0 26px }}
.grid {{ display:grid; grid-template-columns:1fr 1fr; gap:22px }}
.card {{ background:var(--card); border-radius:18px; padding:18px 20px 16px; box-shadow:0 1px 0 #d8c7a3, 0 8px 24px rgba(59,47,42,.08) }}
.card h2 {{ margin:0 0 10px; font-size:15px; font-weight:600; color:var(--muted); text-transform:uppercase; letter-spacing:1.2px }}
svg, img {{ width:100%; height:auto; display:block }} .ref img {{ background:#fff; border-radius:10px }}
.stages {{ display:grid; grid-template-columns:repeat(4,1fr); gap:12px; align-items:end }}
.stage {{ background:var(--sand2); border-radius:12px; padding:8px }} .stage p {{ margin:4px 0 0; text-align:center; color:var(--muted); font-size:14px }}
.board {{ background:#d9c8a6; border-radius:12px; padding:18px }} .dig svg {{ border-radius:12px }}
.credit {{ color:var(--muted); font-size:13px; margin-top:18px }}
</style></head><body>
<h1>{ID} - game skeleton check sheet</h1>
<p class="sub">Traced from a licensed reference, approved look, cut into puzzle pieces at natural joints.</p>
<div class="grid">
  <div class="card"><h2>Dig site, level 1: 3 big pieces, still dirty</h2><div class="dig">{dig1}</div></div>
  <div class="card"><h2>Dig site, level 2: 5 pieces, still dirty</h2><div class="dig">{dig2}</div></div>
  <div class="card ref"><h2>{REF_LABEL}</h2><img src="file://{WD}/ref.png"></div>
  <div class="card"><h2>Game skeleton</h2>{svg(full_body, f"0 0 1000 {GH:.0f}")}</div>
  <div class="card"><h2>Level 1 pieces (3)</h2>{sp1}</div>
  <div class="card"><h2>Level 2 pieces (5)</h2>{sp2}</div>
  <div class="card"><h2>Museum board (first piece placed)</h2><div class="board">{board}</div></div>
  <div class="card"><h2>Cleaning stages</h2><div class="stages">{stages}</div></div>
  <div class="card"><h2>How it looked (our own drawing)</h2>{life}</div>
  <div class="card"><h2>Museum photo</h2>{photo}</div>
</div>
<p class="credit">{CREDIT}</p>
</body></html>'''
open('sheet.html', 'w').write(html)
os.makedirs(f'{ROOT}/assets/dino/previews', exist_ok=True)
ch = 700 * (GH + 230) / 1260 + 90          # tallest card; the page is a stack of five card rows
SHEET_H = SHEET.get('page_h') or (2250 if GH < 400 else int((300 + 485 + 4 * ch + 120) * 1.08))
subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars',
                '--allow-file-access-from-files', '--force-device-scale-factor=1', f'--window-size=1600,{SHEET_H}',
                f'--screenshot={ROOT}/assets/dino/previews/{ID}.png', f'file://{WD}/sheet.html'], capture_output=True)
print(f'assets/dino/previews/{ID}.png')

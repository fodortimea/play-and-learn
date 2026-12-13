#!/usr/bin/env python3
"""Steps 3-4 of the skeleton-art skill: trace the masks, cut into pieces, write the game SVG.
usage: build.py <creature-id>
reads   assets/dino/source/<id>/cuts.json  (+ $SKELETON_WORK/<id>/body.png, bones.png from mask.sh)
writes  assets/dino/<id>-skeleton.svg and $SKELETON_WORK/<id>/pieces.json (paths, used by sheet.py)
cuts.json: {"levels": {"l1": {"head": [[x,y],...], ...}, "l2": {...}}}  polygons in grid units,
the longest side of the creature = 1000 units. Only python3 stdlib + magick + potrace."""
import json, os, re, subprocess, sys

ID = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W_DIR = os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID)
CUTS = json.load(open(f'{ROOT}/assets/dino/source/{ID}/cuts.json'))
os.chdir(W_DIR)

BONE, EDGE, DARK = '#f3e9d2', '#c9b48a', '#3b2f2a'   # approved style
EDGE_W = 18                                           # bone edge width, source pixels
HALO_DILATE, HALO_CLOSE = 16, 22                      # dark backing: dilate, close, keep inside body

def run(*a): subprocess.run(a, check=True)

def px(img):  # image size
    w, h = subprocess.run(['magick', 'identify', '-format', '%w %h', img], capture_output=True, text=True).stdout.split()
    return int(w), int(h)

W, H = px('bones.png')
K = max(W, H) / 1000.0           # source pixels per grid unit
S = 1000.0 / max(W, H)           # grid units per source pixel

def trace(mask_png, name):
    """potrace one mask; returns (transform, path markup)."""
    run('magick', mask_png, '-negate', '-threshold', '50%', f'{name}.pbm')
    run('potrace', f'{name}.pbm', '-s', '--flat', '-t', '15', '-a', '1.2', '-O', '0.4', '-o', f'{name}.svg')
    s = open(f'{name}.svg').read()
    g = re.search(r'<g transform="([^"]+)"[^>]*>(.*?)</g>', s, re.S)
    return g.group(1), g.group(2).strip()

def share(png):
    return float(subprocess.run(['magick', png, '-format', '%[fx:mean]', 'info:'], capture_output=True, text=True).stdout)

total = share('bones.png')
tr, body_d = trace('body.png', 't_body')
full_d = trace('bones.png', 't_bones')[1]   # whole skeleton in one piece: no cut seams when shown assembled
out, shares = {}, {}
for lvl, pieces in CUTS['levels'].items():
    for pid, poly in pieces.items():
        k = f'{lvl}-{pid}'
        polys = poly if isinstance(poly[0][0], list) else [poly]       # a piece may be several polygons (e.g. both wings)
        draws = [a for q in polys for a in ('-draw', 'polygon ' + ' '.join(f'{x*K:.0f},{y*K:.0f}' for x, y in q))]
        run('magick', '-size', f'{W}x{H}', 'xc:black', '-fill', 'white', *draws, f'cut_{k}.png')
        run('magick', 'bones.png', f'cut_{k}.png', '-compose', 'multiply', '-composite', f'm_raw_{k}.png')
        # drop only stray specks (< 20 px) left by the cut; real bones are ~120 px, so never filter higher
        run('magick', f'm_raw_{k}.png', '-threshold', '50%', '-define', 'connected-components:area-threshold=20',
            '-define', 'connected-components:mean-color=true', '-connected-components', '8', f'm_{k}.png')
        shares[k] = share(f'm_{k}.png') / total * 100
        out[k] = trace(f'm_{k}.png', f't_{k}')[1]
        # dark halo: this piece's bones, dilated and closed, clipped to the body outline
        run('magick', f'm_{k}.png', '-morphology', 'Dilate', f'Disk:{HALO_DILATE}', '-morphology', 'Close', f'Disk:{HALO_CLOSE}',
            'body.png', '-compose', 'multiply', '-composite', f'mb_{k}.png')
        out[k + '-halo'] = trace(f'mb_{k}.png', f'tb_{k}')[1]
        print(f'{k}: {shares[k]:.1f}% of the skeleton')

def group(lvl, hidden=False):
    items = '\n'.join(f'    <g id="{k}"><g fill="{DARK}">{out[k+"-halo"]}</g>{out[k]}</g>'
                      for k in out if k.startswith(lvl + '-') and not k.endswith('-halo'))
    return (f'  <g id="pieces-{lvl}" fill="{BONE}" stroke="{EDGE}" stroke-width="{EDGE_W}" paint-order="stroke"'
            f'{" display=\"none\"" if hidden else ""}>\n{items}\n  </g>')

levels = list(CUTS['levels'])
vb_h = H * S
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*S:.0f} {vb_h:.0f}" data-creature="{ID}">
 <g transform="scale({S:.6f})"><g transform="{tr}">
  <g id="body-outline" fill="{DARK}">{body_d}</g>
  <g id="full-bones" fill="{BONE}" stroke="{EDGE}" stroke-width="{EDGE_W}" paint-order="stroke">{full_d}</g>
{chr(10).join(group(l, hidden=True) for i, l in enumerate(levels))}
  <g id="board" display="none"><use href="#body-outline" fill="{DARK}" opacity=".18"/><use href="#body-outline" fill="none" stroke="#8a7a66" stroke-width="40" stroke-dasharray="160 110"/></g>
 </g></g>
</svg>'''
open(f'{ROOT}/assets/dino/{ID}-skeleton.svg', 'w').write(svg)
json.dump({'transform': tr, 'W': W, 'H': H, 'S': S, 'K': K, 'out': out, 'shares': shares, 'body': body_d, 'full': full_d},
          open('pieces.json', 'w'))
print(f'assets/dino/{ID}-skeleton.svg', len(svg.encode()) // 1024, 'KB; min piece share', f'{min(shares.values()):.1f}%')

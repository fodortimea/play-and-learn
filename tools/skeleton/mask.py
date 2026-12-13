#!/usr/bin/env python3
"""Step 2 of the skeleton-art skill for every kind of reference (diagram, line drawing, photo, cut-out).
usage: mask.py <creature-id> [--prep]
reads  assets/dino/source/<id>/mask.json
writes $SKELETON_WORK/<id>/base.png (crop, mirror, longest side = 2683 px, so every creature uses the same
       style constants as the T. rex), bones.png, body.png (white = inside, same size), ref.png (for the preview
       sheet), maskcheck.png (body in red, bones in white, for looking at), base_grid.png (--prep: 100-unit grid).
mask.json:
 {"src": "file.png", "crop": "WxH+X+Y", "flop": true|false,
  "kind": "diagram" | "lineart" | "photo" | "alpha",
  "bone_thr": 40,      diagram: pixels lighter than this % (grey) are bone; photo/alpha: darker than 100-this is object (see below)
  "min_blob": 100000,  diagram: dark blobs smaller than this many px (text, people, scale bars) are removed
  "separators": [[[x,y],...], ...], "sep_width": 7   hand-drawn lines (grid units, px width) cut into the bones, e.g. between overlapping plates
  "holes": [[[x,y],...], ...]   polygons carved out of the bones (skull windows in a line drawing that the fill closes)
  "erase": [[[x,y],...], ...],   polygons (grid units, longest side = 1000) painted as background first (labels, scale bars, people)
  "body": {"dilate": px, "close": px, "add": [polys], "cut": [polys], "smooth": px}}
 diagram: light bones inside a dark body outline on white. Body = everything not connected to the border; add/cut optional.
 lineart: thin dark outlines of bones on white. Bones = outline + enclosed white; body from the body ops.
 photo:   dark or tan skeleton on a plain light background. Bones = silhouette (object = grey below bone_thr %,
          default 90). The body (flesh) outline comes from the body ops: dilate + close + hand-drawn polygons.
 alpha:   cut-out PNG with transparent background. Bones = opaque pixels. Body as photo.
Only python3 stdlib + ImageMagick."""
import json, os, re, subprocess, sys

ID = sys.argv[1]
PREP = '--prep' in sys.argv
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = f'{ROOT}/assets/dino/source/{ID}'
M = json.load(open(f'{SRC}/mask.json'))
WD = os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID)
os.makedirs(WD, exist_ok=True)
os.chdir(WD)
LONG = 2683            # px of the longest side: the size the T. rex was made at, so build.py's constants fit
K = LONG / 1000.0      # px per grid unit
kind = M.get('kind', 'diagram')

def run(*a): subprocess.run(a, check=True)

def poly(pts): return 'polygon ' + ' '.join(f'{x*K:.0f},{y*K:.0f}' for x, y in pts)

# 1. crop, mirror, scale
pre = ['-background', 'white', '-alpha', 'remove', '-alpha', 'off'] if kind != 'alpha' else []
PAD = M.get('pad', 0)      # white border (source px) so the flesh outline is not clipped at the photo edge; shifts the grid, so cuts must be written for the padded image
cw, ch, cx, cy = [int(v) for v in re.match(r'(\d+)x(\d+)\+(\d+)\+(\d+)', M['crop']).groups()]
crop = f'{cw + 2*PAD}x{ch + 2*PAD}+{cx}+{cy}' if PAD else M['crop']
run('magick', f'{SRC}/{M["src"]}', *pre, *(['-bordercolor', ('none' if kind == 'alpha' else 'white'), '-border', str(PAD)] if PAD else []), '-crop', crop, '+repage', *(['-flop'] if M.get('flop') else []),
    '-filter', 'Lanczos', '-resize', f'{LONG}x{LONG}', 'base.png')
size = subprocess.run(['magick', 'identify', '-format', '%w %h', 'base.png'], capture_output=True, text=True).stdout.split()
W, H = int(size[0]), int(size[1])
if PREP:
    args = ['magick', 'base.png', '-background', 'white', '-flatten', '-fill', 'none', '-stroke', '#e0402088', '-strokewidth', '3']
    for g in range(0, 1001, 100):
        args += ['-draw', f'line {g*K:.0f},0 {g*K:.0f},{H}', '-draw', f'line 0,{g*K:.0f} {W},{g*K:.0f}']
    args += ['-stroke', 'none', '-fill', '#e04020', '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '34']
    for g in range(0, 1001, 100):
        args += ['-draw', f"text {g*K+6:.0f},34 '{g}'", '-draw', f"text 6,{g*K-6:.0f} '{g}'"]
    run(*args, 'base_grid.png')
    print(f'base.png {W}x{H} (grid unit = {K:.3f} px); base_grid.png written')
    sys.exit(0)

# 2. one grey image where the object is darker than the background (white)
if kind == 'alpha':
    run('magick', 'base.png', '-alpha', 'extract', '-negate', 'g.png')
else:
    run('magick', 'base.png', '-colorspace', 'Gray', 'g.png')
for p in M.get('erase', []):
    run('magick', 'g.png', '-fill', 'white', '-draw', poly(p), 'g.png')

def despeck(src, dst, area=20):
    run('magick', src, '-threshold', '50%', '-define', f'connected-components:area-threshold={area}',
        '-define', 'connected-components:mean-color=true', '-connected-components', '8', '-threshold', '50%', dst)

def border_flood(src, dst):
    """src: white = shape (lines/ink), black = rest. dst: white = shape plus everything it encloses."""
    run('magick', src, '-bordercolor', 'black', '-border', '4', '-fill', 'red', '-draw', 'color 0,0 floodfill',
        '-shave', '4x4', '-fill', 'white', '-opaque', 'black', '-fill', 'black', '-opaque', 'red', dst)

# 3. bones (white = bone) and the first body guess
if kind == 'diagram':
    thr = M.get('bone_thr', 40)
    # ink = dark pixels, thin outline lines closed; background = white connected to the border
    # ink = dark pixels; text, scale bars and people (blobs under min_blob px) are dropped with 'min_blob'
    run('magick', 'g.png', '-threshold', '50%', '-negate', '-morphology', 'Close', 'Disk:3', '-define',
        f'connected-components:area-threshold={M.get("min_blob", 0)}', '-define', 'connected-components:mean-color=true',
        '-connected-components', '8', '-threshold', '50%', 'ink.png')
    border_flood('ink.png', 'body0.png')   # ink + enclosed (bones, flesh) = body
    run('magick', 'g.png', '-threshold', f'{thr}%', 'light.png')
    run('magick', 'light.png', 'body0.png', '-compose', 'multiply', '-composite', 'bones0.png')
else:
    thr = M.get('bone_thr', 90)
    if kind == 'lineart':
        run('magick', 'g.png', '-threshold', '60%', '-negate', '-morphology', 'Close', 'Disk:2', 'ink.png')
        border_flood('ink.png', 'bones0.png')
    else:
        run('magick', 'g.png', '-threshold', f'{thr}%', '-negate', 'bones0.png')
        if M.get('shadow_thr'):
            # photo: deep shadows inside the silhouette (far-side bones, gaps between ribs) are not bone
            run('magick', 'g.png', '-threshold', f'{M["shadow_thr"]}%', 'lit.png')
            if M.get('shadow_region'):      # carve only inside these polygons (grid units), e.g. the rib cage
                run('magick', '-size', f'{W}x{H}', 'xc:black', *sum([['-fill', 'white', '-draw', poly(r)] for r in M['shadow_region']], []), '-alpha', 'off', '-colorspace', 'Gray', 'region.png')
                run('magick', 'lit.png', '(', 'region.png', '-negate', ')', '-compose', 'lighten', '-composite', 'lit.png')
            run('magick', 'bones0.png', 'lit.png', '-compose', 'multiply', '-composite', 'bones0.png')
        if M.get('bone_close'):
            run('magick', 'bones0.png', '-morphology', 'Close', f'Disk:{M["bone_close"]}', 'bones0.png')
        if M.get('bone_open'):
            run('magick', 'bones0.png', '-morphology', 'Open', f'Disk:{M["bone_open"]}', 'bones0.png')
# hand-drawn separator lines (grid units) between touching bones that a silhouette merges, e.g. overlapping plates
for pl in M.get('separators', []):
    run('magick', 'bones0.png', '-fill', 'none', '-stroke', 'black', '-strokewidth', str(M.get('sep_width', 7)),
        '-draw', 'polyline ' + ' '.join(f'{x*K:.0f},{y*K:.0f}' for x, y in pl), 'bones0.png')
# openings in a bone (skull windows, the eye socket) that a line drawing fills in: carved out by hand
for pl in M.get('holes', []):
    run('magick', 'bones0.png', '-fill', 'black', '-stroke', 'none', '-draw', poly(pl), 'bones0.png')
despeck('bones0.png', 'bones1.png')
# tiny holes inside bones (specular highlights) are filled; real gaps (between ribs) are larger
run('magick', 'bones1.png', '-negate', '-define', 'connected-components:area-threshold=20', '-define',
    'connected-components:mean-color=true', '-connected-components', '8', '-threshold', '50%', '-negate', 'bones.png')

# 4. body
B = M.get('body', {})
if kind == 'diagram':
    run('magick', 'body0.png', 'body.png')
else:
    # large disks are slow at full size: do the morphology at a quarter of the size, then scale back
    q = 4
    run('magick', 'bones.png', '-scale', f'{100//q}%', '-threshold', '15%', '-morphology', 'Dilate', f'Disk:{max(1, B.get("dilate", 20)//q)}',
        '-morphology', 'Close', f'Disk:{max(1, B.get("close", 40)//q)}', '-filter', 'Gaussian', '-resize', f'{W}x{H}!', '-threshold', '50%', 'body.png')
for p in B.get('add', []):
    run('magick', 'body.png', '-fill', 'white', '-draw', poly(p), 'body.png')
for p in B.get('cut', []):
    run('magick', 'body.png', '-fill', 'black', '-draw', poly(p), 'body.png')
border_flood('body.png', 'body.png')
if B.get('smooth'):
    run('magick', 'body.png', '-blur', f'0x{B["smooth"]}', '-threshold', '50%', 'body.png')
# the body always contains every bone
run('magick', 'body.png', 'bones.png', '-compose', 'lighten', '-composite', 'body.png')

# 5. files for the preview sheet and for looking
run('magick', 'base.png', '-background', 'white', '-flatten', '-resize', '1400x', 'ref.png')
run('magick', 'body.png', 'bones.png', 'bones.png', '-combine', '-resize', '1400x', 'maskcheck.png')   # red = body only, white = bones
print(f'{ID}: {W}x{H}; body.png, bones.png, maskcheck.png written in {WD}')

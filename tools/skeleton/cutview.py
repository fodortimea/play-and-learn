#!/usr/bin/env python3
"""Look at the cut polygons before the 2-minute build: draws every level's polygons over the bones.
usage: cutview.py <creature-id> [l1|l2]   writes $SKELETON_WORK/<id>/cutview-<level>.png (1500 px wide)"""
import json, os, subprocess, sys
ID = sys.argv[1]; LV = sys.argv[2:] or ['l1', 'l2']
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
WD = os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID)
CUTS = json.load(open(f'{ROOT}/assets/dino/source/{ID}/cuts.json'))
os.chdir(WD)
w, h = map(int, subprocess.run(['magick', 'identify', '-format', '%w %h', 'bones.png'], capture_output=True, text=True).stdout.split())
K = max(w, h) / 1000.0
COL = ['#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4', '#008080']
def polys(pts): return pts if isinstance(pts[0][0], list) else [pts]
def share(pts):
    d = [a for q in polys(pts) for a in ('-draw', 'polygon ' + ' '.join(f'{x*K:.0f},{y*K:.0f}' for x, y in q))]
    subprocess.run(['magick', '-size', f'{w}x{h}', 'xc:black', '-fill', 'white', *d, '-alpha', 'off', 'cutpoly.png'], check=True)
    subprocess.run(['magick', 'bones.png', 'cutpoly.png', '-compose', 'multiply', '-composite', 'cutbones.png'], check=True)
    m = lambda f: float(subprocess.run(['magick', f, '-format', '%[fx:mean]', 'info:'], capture_output=True, text=True).stdout)
    return m('cutbones.png') / m('bones.png') * 100
for lv in LV:
    print(lv, ', '.join(f'{pid} {share(pts):.1f}%' for pid, pts in CUTS['levels'][lv].items()))
    a = ['magick', 'body.png', 'bones.png', 'bones.png', '-combine', '-fill', 'none', '-strokewidth', '7']
    for i, (pid, pts) in enumerate(CUTS['levels'][lv].items()):
        for q in polys(pts):
            p = ' '.join(f'{x*K:.0f},{y*K:.0f}' for x, y in q)
            a += ['-stroke', COL[i % 6], '-draw', f'polygon {p}']
        x, y = polys(pts)[0][0]
        a += ['-stroke', 'none', '-fill', COL[i % 6], '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '48',
              '-draw', f"text {x*K+12:.0f},{y*K+60:.0f} '{pid}'", '-fill', 'none']
    subprocess.run(a + ['-resize', '1500x', f'cutview-{lv}.png'], check=True)
    print(f'{WD}/cutview-{lv}.png')

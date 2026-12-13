#!/usr/bin/env python3
"""Zoom into a part of the masks with a fine grid, to read cut coordinates off.
usage: zoom.py <creature-id> x0 y0 x1 y1 [step] [--base]   (--base shows the prepared reference image instead of the masks)   (grid units, longest side = 1000)
writes $SKELETON_WORK/<id>/zoom.png (bones white, rest of the body red, grid every <step> units, default 20)."""
import os, subprocess, sys
BASE = '--base' in sys.argv
args = [a for a in sys.argv if a != '--base']
ID = args[1]; x0, y0, x1, y1 = map(float, args[2:6]); step = int(args[6]) if len(args) > 6 else 20
WD = os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID)
os.chdir(WD)
w, h = map(int, subprocess.run(['magick', 'identify', '-format', '%w %h', 'bones.png'], capture_output=True, text=True).stdout.split())
K = max(w, h) / 1000.0
out_w = 1400.0
s = out_w / ((x1 - x0) * K)                      # zoom factor over source px
a = ['magick', *(['base.png'] if BASE else ['body.png', 'bones.png', 'bones.png', '-combine']), '-crop', f'{(x1-x0)*K:.0f}x{(y1-y0)*K:.0f}+{x0*K:.0f}+{y0*K:.0f}',
     '+repage', '-scale', f'{out_w:.0f}x', '-fill', 'none', '-strokewidth', '1']
g = int(x0 // step) * step
while g <= x1:
    if g >= x0:
        px = (g - x0) * K * s
        a += ['-stroke', '#00a0ff', '-draw', f'line {px:.0f},0 {px:.0f},4000', '-stroke', 'none', '-fill', '#00a0ff',
              '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '16', '-draw', f"text {px+3:.0f},14 '{g}'", '-fill', 'none']
    g += step
g = int(y0 // step) * step
while g <= y1:
    if g >= y0:
        py = (g - y0) * K * s
        a += ['-stroke', '#00a0ff', '-draw', f'line 0,{py:.0f} 4000,{py:.0f}', '-stroke', 'none', '-fill', '#00a0ff',
              '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '16', '-draw', f"text 3,{py-3:.0f} '{g}'", '-fill', 'none']
    g += step
subprocess.run(a + ['zoom.png'], check=True)
print(f'{WD}/zoom.png')

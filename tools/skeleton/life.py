#!/usr/bin/env python3
"""Draws the simple 'how it looked' life picture from OUR OWN body outline (flat style, no source art).
usage: life.py <creature-id>   reads $SKELETON_WORK/<id>/pieces.json and assets/dino/source/<id>/life.json
life.json: {"back": "#..", "mid": "#..", "belly": "#..", "eye": [x,y,r], "mouth": "M..", "nostril": [x,y],
            "marks": [[x,y,rx,ry], ...],
            "features": [ {"layer": "over"|"under", "fill": "#..", "opacity": 1, one of
                           "poly": [[x,y],..]            a flat polygon,
                           "path": "M.. Z"               an svg path,
                           "bones": [[x,y],..]           our own traced bones (the whole skeleton), clipped to this polygon
                         }, ...]}   coordinates in the 1000-unit grid. Writes assets/dino/<id>-life.svg
features draw the creature's defining parts in their own colour (tusks, plates, spikes, wing membrane, trunk, horns)."""
import json, os, sys
ID = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = json.load(open(os.path.join(os.environ.get('SKELETON_WORK', '/private/tmp/skeleton-work'), ID, 'pieces.json')))
L = json.load(open(f'{ROOT}/assets/dino/source/{ID}/life.json'))
S, W, H = P['S'], P['W'], P['H']
sh = 70 * 1.0  # band thickness for the back/belly shading, source px
ex, ey, er = L['eye']
def feature(i, f):
    op = f' opacity="{f["opacity"]}"' if 'opacity' in f else ''
    if 'poly' in f:
        return f'<polygon points="{" ".join(f"{x},{y}" for x, y in f["poly"])}" fill="{f["fill"]}"{op}/>'
    if 'path' in f:
        return f'<path d="{f["path"]}" fill="{f["fill"]}"{op}/>'
    pts = ' '.join(f'{x},{y}' for x, y in f['bones'])
    return (f'<clipPath id="fc{i}"><polygon points="{pts}"/></clipPath>'
            f'<g clip-path="url(#fc{i})"{op}><g fill="{f["fill"]}" transform="scale({S:.6f}) {P["transform"]}">{P["full"]}</g></g>')
feats = L.get('features', [])
under = ''.join(feature(i, f) for i, f in enumerate(feats) if f.get('layer') == 'under')
over = ''.join(feature(i, f) for i, f in enumerate(feats) if f.get('layer') != 'under')
over = over and ' ' + over + '\n '
marks = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}"/>' for x, y, rx, ry in L['marks'])
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W*S:.0f} {H*S:.0f}" data-creature="{ID}">
 <defs>
  <g id="b" transform="scale({S:.6f}) {P['transform']}">{P['body']}</g>
  <mask id="c"><use href="#b" fill="#fff"/></mask>
  <mask id="top"><use href="#b" fill="#fff"/><use href="#b" fill="#000" transform="translate(0,{sh*S:.1f})"/></mask>
 </defs>
 {under}<use href="#b" fill="{L['belly']}"/>
 <g mask="url(#c)">
  <use href="#b" fill="{L['mid']}" transform="translate(0,{-sh*S:.1f})"/>
  <g mask="url(#top)"><use href="#b" fill="{L['back']}"/></g>
  <g fill="{L['back']}" opacity=".35">{marks}</g>
 </g>
 {over}<path d="{L['mouth']}" fill="none" stroke="{L['back']}" stroke-width="3" stroke-linecap="round"/>
 <ellipse cx="{L['nostril'][0]}" cy="{L['nostril'][1]}" rx="3" ry="2" fill="{L['back']}"/>
 <circle cx="{ex}" cy="{ey}" r="{er}" fill="#f6e7a8"/><circle cx="{ex+1}" cy="{ey}" r="{er*0.5}" fill="#2b2420"/>
</svg>'''
open(f'{ROOT}/assets/dino/{ID}-life.svg', 'w').write(svg)
print(f'assets/dino/{ID}-life.svg', len(svg) // 1024, 'KB')

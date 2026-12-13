#!/usr/bin/env python3
"""Writes assets/dino/dirt.svg: the shared dirt filters, used for every creature (not redrawn per bone).
Use from CSS/SVG as  filter: url(dirt.svg#dirt-full-1)  on a piece group. Coordinates are in the
1000-unit space of the skeleton SVGs (longest side = 1000).
  dirt-full-N   piece completely buried under a lumpy soil crust     (N = 1..3: three noise seeds)
  dirt-mid-N    about half covered, patchy (after a few brush strokes)
  dirt-light-N  a few patches left
  sand-ground   fills the element with grainy sand (the dig-site floor; apply to a rect)
A clean piece simply has no filter. Same as the approved sample, rescaled from its 2683 px space."""
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def crust(fid, seed, cover):
    ones = ' '.join('1' if i / 10 < cover else '0' for i in range(10))
    return f'''  <filter id="{fid}" x="-20%" y="-20%" width="140%" height="140%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="11" result="fat"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.0376" numOctaves="3" seed="{seed}" result="n"/>
    <feDisplacementMap in="fat" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" result="lump"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.016" numOctaves="1" seed="{seed + 11}" result="pn"/>
    <feComponentTransfer in="pn" result="patch"><feFuncA type="discrete" tableValues="{ones}"/></feComponentTransfer>
    <feComposite in="lump" in2="patch" operator="in" result="lump2"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.24" numOctaves="3" seed="{seed + 3}" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0.35 0 0 0 0.27  0.28 0 0 0 0.19  0.22 0 0 0 0.11  0 0 0 0 1" result="soil"/>
    <feComposite in="soil" in2="lump2" operator="in" result="crust"/>
    <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="crust"/></feMerge>
  </filter>'''

parts = []
for name, cover in (('full', 1.0), ('mid', 0.45), ('light', 0.2)):
    for n in (1, 2, 3):
        parts.append(crust(f'dirt-{name}-{n}', 3 + n * 7, cover))
parts.append('''  <filter id="sand-ground" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.34" numOctaves="2" seed="4" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.74  0 0 0 0 0.53  0 0 0 .35 0" result="grain"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.0015" numOctaves="2" seed="9" result="dune"/>
    <feColorMatrix in="dune" type="matrix" values="0 0 0 0 0.80  0 0 0 0 0.66  0 0 0 0 0.45  0 0 0 .5 0" result="d2"/>
    <feFlood flood-color="#e8d3a8"/><feComposite in2="SourceAlpha" operator="in" result="base"/>
    <feMerge><feMergeNode in="base"/><feMergeNode in="d2"/><feMergeNode in="grain"/></feMerge>
  </filter>''')
svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true">\n <defs>\n'
       + '\n'.join(parts) + '\n </defs>\n</svg>\n')
open(f'{ROOT}/assets/dino/dirt.svg', 'w').write(svg)
print('assets/dino/dirt.svg', len(svg), 'bytes')

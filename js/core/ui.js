/* ui.js: small DOM helpers and the shared icon set. No text lives here (ADR-6): icons are pictures.

   h(tag, props, ...children)   create an element. props: class, dataset {}, style (custom properties only), on<event>,
                                any other key = attribute. Children: nodes or strings.
   icon(name)                   an inline SVG element: star | play | home | back | speaker | note | balloon
   starsRow(n)                  n stars, laid out as a tidy pyramid (1, 2 or 3)
   burst(el)                    a calm little shower of stars from an element (skipped for reduced motion)
   prefersReducedMotion()
*/
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'style') el.style.cssText = value;
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return el;
}

const STAR_PATH = 'M50 9 L61.6 36.4 L91.3 39.1 L68.8 58.7 L75.5 87.8 L50 72.6 L24.5 87.8 L31.2 58.7 L8.7 39.1 L38.4 36.4 Z';

const ICONS = {
  star:
    `<svg viewBox="-4 -4 108 108" aria-hidden="true">
       <path d="${STAR_PATH}" fill="var(--c-sun-deep)" stroke="var(--c-sun-deep)" stroke-width="16" stroke-linejoin="round"/>
       <path d="${STAR_PATH}" fill="var(--c-sun)" stroke="var(--c-sun)" stroke-width="8" stroke-linejoin="round"/>
       <path d="M36 40 L48 30" stroke="#fff" stroke-opacity=".6" stroke-width="5" stroke-linecap="round" fill="none"/>
     </svg>`,
  play:
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <path d="M36 22 L80 50 L36 78 Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>
     </svg>`,
  home:
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <path d="M50 17 L15 48 H25 V81 H43 V59 H57 V81 H75 V48 H85 Z" fill="currentColor" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>
     </svg>`,
  back:
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <path d="M60 20 L30 50 L60 80" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
     </svg>`,
  speaker:
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <path d="M14 39 H30 L52 20 V80 L30 61 H14 Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>
       <path d="M66 36 Q78 50 66 64" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
       <path d="M76 24 Q96 50 76 76" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
     </svg>`,
  note:
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <ellipse cx="33" cy="73" rx="14" ry="11" fill="currentColor"/>
       <ellipse cx="73" cy="64" rx="14" ry="11" fill="currentColor"/>
       <path d="M45 73 V27 L85 17 V64" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>
       <path d="M45 40 L85 30" stroke="currentColor" stroke-width="8"/>
     </svg>`,
  'note-off':
    `<svg viewBox="0 0 100 100" aria-hidden="true">
       <ellipse cx="33" cy="73" rx="14" ry="11" fill="currentColor"/>
       <ellipse cx="73" cy="64" rx="14" ry="11" fill="currentColor"/>
       <path d="M45 73 V27 L85 17 V64" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>
       <path d="M45 40 L85 30" stroke="currentColor" stroke-width="8"/>
       <path d="M14 14 L88 88" stroke="var(--c-surface)" stroke-width="22" stroke-linecap="round"/>
       <path d="M14 14 L88 88" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>
     </svg>`,
  balloon:
    `<svg viewBox="0 0 100 140" aria-hidden="true">
       <path d="M50 134 C50 122 46 118 50 106" fill="none" stroke="var(--c-ink-soft)" stroke-width="2.4" stroke-linecap="round"/>
       <path d="M50 2 C76 2 92 22 92 46 C92 72 72 92 50 94 C28 92 8 72 8 46 C8 22 24 2 50 2 Z" fill="currentColor"/>
       <path d="M50 94 C40 92 14 76 10 52 C16 76 34 92 50 94 Z" fill="#000" fill-opacity=".1"/>
       <path d="M43 93 L50 104 L57 93 Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
       <ellipse cx="33" cy="30" rx="8" ry="14" fill="#fff" fill-opacity=".42" transform="rotate(24 33 30)"/>
     </svg>`,
};

export function icon(name) {
  const tpl = document.createElement('template');
  tpl.innerHTML = (ICONS[name] || ICONS.star).trim();
  return tpl.content.firstElementChild;
}

export function starsRow(n) {
  const row = h('span', { class: 'stars', dataset: { count: String(n) } });
  for (let i = 0; i < n; i++) row.append(h('span', { class: 'stars__star' }, icon('star')));
  return row;
}

export function prefersReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

export function burst(el, count = 9) {
  if (!el || prefersReducedMotion() || !el.animate) return;
  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  for (let i = 0; i < count; i++) {
    const piece = h('span', { class: 'burst' }, icon('star'));
    const size = 3 + (i % 3);   // vmin
    piece.style.cssText = `left:${cx}px;top:${cy}px;width:${size}vmin;height:${size}vmin`;
    document.body.append(piece);
    const angle = (Math.PI * 2 * i) / count + 0.3;
    const dist = Math.min(rect.width, rect.height) * (0.7 + 0.12 * (i % 4));
    const anim = piece.animate([
      { transform: 'translate(-50%, -50%) scale(.3)', opacity: 0 },
      { transform: 'translate(-50%, -50%) scale(1)', opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist - 24}px)) scale(.8)`, opacity: 0 },
    ], { duration: 1100, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    anim.onfinish = () => piece.remove();
  }
}

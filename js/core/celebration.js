/* celebration.js: the end-of-game celebration. Short, joyful, calm: a happy star and slowly falling confetti,
   nothing flashes. Returns an element to put on a screen; the confetti stops when the screen is removed.

   buildCelebration() -> Element
*/
import { h, icon } from './ui.js';

const PIECES = 34;
const COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'purple'];
const SHAPES = ['dot', 'bar', 'dot', 'star'];

function confetti() {
  const layer = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < PIECES; i++) {
    const shape = SHAPES[i % SHAPES.length];
    const piece = h('span', { class: `confetti__piece confetti__piece--${shape}`, dataset: { color: COLORS[i % COLORS.length] } });
    if (shape === 'star') piece.append(icon('star'));
    // spread evenly across the width, with a little jitter and different pace per piece
    const left = 4 + (((i * 90) / PIECES + (i % 5) * 0.9) % 88);   // 4% .. 92%: pieces stay on screen
    const delay = (i % 11) * 0.45;
    const fall = 6.5 + (i % 7) * 0.7;
    const sway = 2.6 + (i % 4) * 0.5;
    piece.style.cssText = `left:${left.toFixed(1)}%;--delay:${delay.toFixed(2)}s;--fall:${fall.toFixed(2)}s;--sway:${sway.toFixed(2)}s`;
    layer.append(piece);
  }
  return layer;
}

export function buildCelebration() {
  const face = h('div', { class: 'cheer' },
    icon('star'),
    h('span', { class: 'cheer__eye cheer__eye--left' }),
    h('span', { class: 'cheer__eye cheer__eye--right' }),
    h('span', { class: 'cheer__smile' }),
    h('span', { class: 'cheer__cheek cheer__cheek--left' }),
    h('span', { class: 'cheer__cheek cheer__cheek--right' }));
  return h('div', { class: 'celebration' }, confetti(), face);
}

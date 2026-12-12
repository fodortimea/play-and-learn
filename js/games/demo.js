/* demo.js: "find the colour" balloons. A tiny game that proves the core: registry, level table, round runner,
   spoken prompts, gentle wrong answers, celebration. Pure round generation first, rendering after.

   makeRounds(choiceCount, total, rand) -> [{ target, choices }]
     target   one of COLORS; every round has a different target
     choices  choiceCount distinct colours, the target among them, shuffled
*/
import { registerGame } from '../core/registry.js';
import { h, icon } from '../core/ui.js';

export const COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'purple'];
export const ROUNDS = 4;

/* One data table for tuning after the kid test: level 1, 2, 3. */
export const LEVELS = [
  { choices: 2 },
  { choices: 3 },
  { choices: 4 },
];

function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeRounds(choiceCount, total, rand = Math.random) {
  if (choiceCount < 2 || choiceCount > COLORS.length) throw new Error('makeRounds: bad choice count');
  if (total > COLORS.length) throw new Error('makeRounds: not enough colours for distinct targets');
  const targets = shuffle(COLORS, rand).slice(0, total);
  return targets.map((target) => {
    const others = shuffle(COLORS.filter((c) => c !== target), rand).slice(0, choiceCount - 1);
    return { target, choices: shuffle([target, ...others], rand) };
  });
}

function start(ctx) {
  const rounds = makeRounds(ctx.settings.choices, ROUNDS);
  ctx.runRounds(rounds.length, (i, round) => {
    const { target, choices } = rounds[i];
    const row = h('div', { class: 'balloons', dataset: { count: String(choices.length) } });
    choices.forEach((color, n) => {
      const choice = h('button', {
        class: 'btn btn--choice',
        dataset: { nav: '', color },
        style: `--bob-delay:${-n * 0.9}s`,
        'aria-label': ctx.t(`demo.find.${color}`),
      }, icon('balloon'));
      choice.addEventListener('click', () => round.answer(color === target, choice));
      row.append(choice);
    });
    ctx.stage.append(row);
    round.say(`demo.find.${target}`);
  });
}

registerGame({
  id: 'demo',
  nameKey: 'demo.name',
  introKey: 'demo.intro',
  icon: 'balloon',
  color: 'sky',
  levels: LEVELS,
  start,
});

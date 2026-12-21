/* session.js: one play-through of one game: the round runner and the API a game receives (ctx).

   A game's start(ctx) builds its screen into ctx.stage and calls ctx.runRounds(total, playRound).
   The runner: prompt -> child chooses -> correct: praise + sound, next round; wrong: gentle sound, spoken hint
   (core.try-again), the prompt again, retry. Nothing can fail. After the last round the celebration follows.

   ctx
     level            1 | 2 | 3
     settings         the game's levels[level - 1] entry
     stage            the element to render into
     t(key)           lang text (for aria labels only; spoken words go through say)
     say(key)         speak a lang key -> Promise
     sfx(name)        'move' | 'tap' | 'correct' | 'wrong' | 'pop' | 'celebrate'
     later(fn, ms)    a timer that is cancelled when the child leaves
     wait(ms)         Promise version of later (never resolves after leaving)
     setMove(fn)      take over "move": fn(dir) returns true when handled, false to let focus navigation do it
     setHear(fn)      take over "hear again" (Y / R / the top-bar speaker): fn() runs instead of speaking the round's prompt
                      line. setHear(null) gives it back. Cleared when a new round starts and on stop(); ignored while locked.
     runRounds(total, playRound)
        playRound(i, round) is called for every round with an empty stage:
          round.say(key)           speak the prompt (remembered for "hear again"); the first one waits for game.introKey
          round.answer(ok, el)     report the child's choice; el gets class is-right / is-wrong (wrong ones are
                                   skipped by focus navigation), the stage gets data-state="praise" while praising
   Cleanup: stop() cancels every timer and pending speech, so nothing fires into the next screen.
*/
import * as voice from './voice.js';
import * as audio from './audio.js';
import { t } from './lang.js';
import { createSequence, praiseKey } from './sequence.js';

const MIN_PRAISE_MS = 1600;

export function createSession({ game, level, host }) {
  let alive = true;
  let locked = false;
  let promptKey = null;
  let hearFn = null;
  let introDone = Promise.resolve(true);
  let retryToken = 0;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  }
  const wait = (ms) => new Promise((resolve) => later(resolve, ms));

  function runRounds(total, playRound) {
    const seq = createSequence(total);

    const round = {
      say(key) {
        promptKey = key;
        const mine = introDone.then((finished) => (finished && alive && promptKey === key ? voice.say(key) : false));
        introDone = Promise.resolve(true);
        return mine;
      },
      answer(ok, el) {
        if (!alive || locked) return;
        const step = seq.answer(ok);
        if (step.type === 'retry') {
          audio.play('wrong');
          if (el) {
            el.classList.add('is-wrong');
            el.setAttribute('aria-disabled', 'true');
          }
          host.refocus(false);
          const token = ++retryToken;
          voice.say('core.try-again').then((finished) => {
            if (finished && alive && token === retryToken && seq.phase === 'asking' && promptKey) voice.say(promptKey);
          });
        } else if (step.type === 'praise') {
          retryToken++;
          locked = true;
          audio.play('correct');
          if (el) el.classList.add('is-right');
          host.stage.dataset.state = 'praise';
          host.burst(el);
          host.setDots(total, seq.completed);
          Promise.all([voice.say(praiseKey()), wait(MIN_PRAISE_MS)]).then(advance);
        }
      },
    };

    function ask(i) {
      locked = false;
      hearFn = null;
      retryToken++;
      host.stage.replaceChildren();
      host.stage.dataset.state = 'ask';
      host.setDots(total, seq.completed);
      playRound(i, round);
      host.refocus(true);
    }

    function advance() {
      if (!alive) return;
      const step = seq.next();
      if (step.type === 'ask') ask(step.round);
      else if (step.type === 'finish') host.finish();
    }

    ask(seq.begin().round);
  }

  const ctx = {
    level,
    settings: game.levels[level - 1],
    stage: host.stage,
    t,
    say: (key) => voice.say(key),
    sfx: (name) => audio.play(name),
    later,
    wait,
    setMove: (fn) => host.setMove(fn),
    setHear: (fn) => { hearFn = typeof fn === 'function' ? fn : null; },
    runRounds,
  };

  return {
    get locked() { return locked; },
    start() {
      if (game.introKey) introDone = voice.say(game.introKey);
      game.start(ctx);
    },
    hear() {
      if (locked) return;
      if (hearFn) { hearFn(); return; }
      if (!promptKey) return;
      voice.say(promptKey);
    },
    stop() {
      alive = false;
      hearFn = null;
      timers.forEach(clearTimeout);
      timers.clear();
      host.setMove(null);
      voice.stop();
      if (typeof game.stop === 'function') {
        try { game.stop(); } catch (e) { /* a game's cleanup must not block leaving */ }
      }
    },
  };
}

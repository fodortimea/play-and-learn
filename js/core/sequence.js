/* sequence.js: the pure sequencing of a round-based game (no DOM, unit-tested).

   createSequence(total) -> {
     total, round, completed, phase, wrongs,
     begin()          -> { type: 'ask', round: 0 }
     answer(correct)  -> { type: 'praise', round, last }     correct choice
                       | { type: 'retry', round, wrongs }    wrong choice: gentle hint, ask again, never fail
                       | { type: 'ignore' }                  not waiting for an answer
     next()           -> { type: 'ask', round } | { type: 'finish' } | { type: 'ignore' }
   }
   phase: 'idle' -> 'asking' -> 'praising' -> 'asking' ... -> 'done'

   praiseKey(rand) picks one of core.praise.1 ... core.praise.4.
*/
export const PRAISE_COUNT = 4;

export function praiseKey(rand = Math.random) {
  return 'core.praise.' + (1 + Math.floor(rand() * PRAISE_COUNT));
}

export function createSequence(total) {
  if (!Number.isInteger(total) || total < 1) throw new Error('createSequence: total must be a positive integer');
  let round = 0;
  let completed = 0;
  let phase = 'idle';
  let wrongs = 0;
  return {
    total,
    get round() { return round; },
    get completed() { return completed; },
    get phase() { return phase; },
    get wrongs() { return wrongs; },
    begin() {
      round = 0;
      completed = 0;
      wrongs = 0;
      phase = 'asking';
      return { type: 'ask', round };
    },
    answer(correct) {
      if (phase !== 'asking') return { type: 'ignore' };
      if (correct) {
        phase = 'praising';
        completed = round + 1;
        return { type: 'praise', round, last: round === total - 1 };
      }
      wrongs += 1;
      return { type: 'retry', round, wrongs };
    },
    next() {
      if (phase !== 'praising') return { type: 'ignore' };
      if (round >= total - 1) {
        phase = 'done';
        return { type: 'finish' };
      }
      round += 1;
      wrongs = 0;
      phase = 'asking';
      return { type: 'ask', round };
    },
  };
}

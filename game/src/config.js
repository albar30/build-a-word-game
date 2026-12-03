// Every tuning number in one place. WORD MARKET: a stock-market word game.
// Ten trading days, start with $100, reach the $400 goal by spelling words
// and selling them at live letter prices. One sale a day keeps every day a
// real decision; the rack always hides at least one word.

export const DAYS = 10;
export const START_CASH = 100;
export const GOAL = 400;
export const RACK_SIZE = 7;
export const MIN_WORD = 3;
export const MAX_WORD = 7;
export const REROLL_COST = 10;

/** Payout multiplier by word length: longer words are worth more per letter. */
export const LENGTH_MULT = { 3: 1, 4: 1.25, 5: 1.5, 6: 1.75, 7: 2 };

/** Base price of each letter, Scrabble-style: common letters are cheap, rare ones pay. */
export const BASE_PRICE = {
  A: 2, B: 5, C: 4, D: 3, E: 2, F: 5, G: 4, H: 4, I: 2, J: 12,
  K: 7, L: 3, M: 4, N: 2, O: 2, P: 4, Q: 14, R: 2, S: 2, T: 2,
  U: 3, V: 8, W: 6, X: 13, Y: 5, Z: 11,
};

/** How far a letter's price drifts each day (multiplied, then clamped). */
export const WALK = { low: 0.8, high: 1.25, min: 1, max: 20 };

export const VOWELS = 'AEIOU';
export const RARE = 'JQXZ';

/** One market event a day. `match` names the letters it boosts; `mult` is the boost. */
export const EVENTS = [
  { id: 'vowel-boom', name: 'VOWEL BOOM', desc: 'Vowels pay double today', letters: 'AEIOU', mult: 2 },
  { id: 'rare-rally', name: 'RARE RALLY', desc: 'J Q X Z pay double today', letters: 'JQXZ', mult: 2 },
  { id: 'bull-run', name: 'BULL RUN', desc: 'Every letter pays 1.5x today', letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', mult: 1.5 },
  { id: 'crash', name: 'MARKET CRASH', desc: 'Every letter pays 0.7x today', letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', mult: 0.7 },
  { id: 'consonant-surge', name: 'CONSONANT SURGE', desc: 'Consonants pay 1.5x today', letters: 'BCDFGHJKLMNPQRSTVWXYZ', mult: 1.5 },
];

/** Rank titles on the final screen, by final balance. */
export const RANKS = [
  { min: 400, title: 'WORD TYCOON', line: 'You beat the market. The market is scared of you.' },
  { min: 300, title: 'MARKET MAKER', line: 'A sharp trader with a sharper vocabulary.' },
  { min: 200, title: 'DAY TRADER', line: 'Solid gains. The words were there; the timing was close.' },
  { min: 0, title: 'PENNY SPELLER', line: 'The market humbled you. Ten more days and it is yours.' },
];

/** Where the best balance is kept between visits (this browser only). */
export const BEST_KEY = 'word-market.best';

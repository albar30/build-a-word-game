// The game state and its rules: days, the rack, picking letters, selling
// words, rerolling and closing the market. Pure logic, no DOM: node can
// play a whole game headlessly through these functions alone.
import { BASE_PRICE, DAYS, GOAL, LENGTH_MULT, MAX_WORD, MIN_WORD, RACK_SIZE, REROLL_COST, START_CASH } from './config.js';
import { WORDS, WORD_SET } from './words.js';
import { letterPrice, pickEvent, walkPrices } from './market.js';
import { pick, shuffle } from './random.js';

/** Letters weighted by how often they appear, for rack filler tiles. */
const FILLER = 'EEEEEEAAAAAIIIIOOOOONNNNRRRRTTTTLLLLSSSSUUUUDDDDGGGBBCCMMPPFFHHVVWWYYKJXQZ';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** A fresh game: day 1 dealt, cash at the start, no sale yet. */
export function createWorld(rand) {
  const world = {
    rand,
    screen: SCREEN_TITLE,
    day: 1,
    cash: START_CASH,
    goal: GOAL,
    prices: null,
    event: null,
    rack: [],
    seedWord: '',
    selected: [],
    soldToday: null,
    rerolled: false,
    message: { text: 'Pick letters to spell a word, then SELL it.', kind: 'info' },
    history: [],
    best: null,
    finished: false,
  };
  startDay(world);
  return world;
}

/** Deal a new day: walk the prices, roll the event, deal a rack that always hides a word. */
export function startDay(world) {
  world.prices = walkPrices(world.rand, world.prices);
  world.event = pickEvent(world.rand, world.event ? world.event.id : null);
  const seeds = WORDS.filter((w) => w.length >= 4 && w.length <= MAX_WORD);
  world.seedWord = pick(world.rand, seeds).toUpperCase();
  const letters = world.seedWord.split('');
  while (letters.length < RACK_SIZE) {
    letters.push(FILLER[Math.floor(world.rand() * FILLER.length)]);
  }
  world.rack = shuffle(world.rand, letters);
  world.selected = [];
  world.soldToday = null;
  world.rerolled = false;
  world.message = { text: `Day ${world.day}: one sale today. Make it count.`, kind: 'info' };
}

/** The word the player has picked so far, in pick order. */
export function currentWord(world) {
  return world.selected.map((index) => world.rack[index]).join('');
}

/** Today's price of one rack tile, with the event boost applied. */
export function tilePrice(world, letter) {
  return letterPrice(letter, world.prices, world.event);
}

/**
 * The live score preview for the picked word: the letters' prices summed,
 * times the length multiplier. Null while fewer than 3 letters are picked.
 */
export function preview(world) {
  const word = currentWord(world);
  if (word.length < MIN_WORD) return null;
  const sum = world.selected.reduce((total, index) => total + tilePrice(world, world.rack[index]), 0);
  const mult = LENGTH_MULT[word.length];
  return { word, sum, mult, payout: Math.round(sum * mult) };
}

/** Pick a rack tile (by index); a picked tile is tapped again to drop it. */
export function selectTile(world, index) {
  if (world.screen !== SCREEN_PLAY || world.soldToday) return;
  if (index < 0 || index >= world.rack.length) return;
  const at = world.selected.indexOf(index);
  if (at >= 0) world.selected.splice(at, 1);
  else if (world.selected.length < MAX_WORD) world.selected.push(index);
}

/** Pick the first free tile holding `letter` (keyboard play). */
export function selectLetter(world, letter) {
  for (let i = 0; i < world.rack.length; i += 1) {
    if (world.rack[i] === letter && !world.selected.includes(i)) {
      selectTile(world, i);
      return;
    }
  }
}

/** Drop the last picked letter. */
export function dropLast(world) {
  world.selected.pop();
}

/** Clear the whole picked word. */
export function clearSelection(world) {
  world.selected = [];
}

/**
 * Sell the picked word. A word under 3 letters or one the list does not hold
 * is refused with a readable reason and no penalty; a valid word pays its
 * preview, is recorded, and ends the day's trading.
 */
export function sell(world) {
  if (world.screen !== SCREEN_PLAY) return false;
  if (world.soldToday) {
    world.message = { text: 'Already sold today. Close the market to start the next day.', kind: 'warn' };
    return false;
  }
  const word = currentWord(world);
  if (word.length < MIN_WORD) {
    world.message = { text: `Too short: a word needs at least ${MIN_WORD} letters.`, kind: 'warn' };
    return false;
  }
  if (!WORD_SET.has(word.toLowerCase())) {
    world.message = { text: `"${word}" is not in the word list. Try another word.`, kind: 'error' };
    return false;
  }
  const { sum, mult, payout } = preview(world);
  world.cash += payout;
  const sale = { day: world.day, word, sum, mult, payout };
  world.soldToday = sale;
  world.history.push(sale);
  if (!world.best || payout > world.best.payout) world.best = sale;
  world.selected = [];
  world.message = { text: `SOLD ${word} for $${payout}! ($${sum} in letters x${mult})`, kind: 'good' };
  return true;
}

/** Deal a fresh rack for $10, once a day, before the day's sale. */
export function reroll(world) {
  if (world.screen !== SCREEN_PLAY) return false;
  if (world.soldToday) {
    world.message = { text: 'Already sold today. Close the market to start the next day.', kind: 'warn' };
    return false;
  }
  if (world.rerolled) {
    world.message = { text: 'One reroll a day. The rack stays as it is.', kind: 'warn' };
    return false;
  }
  if (world.cash < REROLL_COST) {
    world.message = { text: `Reroll costs $${REROLL_COST} and you have $${world.cash}.`, kind: 'error' };
    return false;
  }
  world.cash -= REROLL_COST;
  world.rerolled = true;
  const seeds = WORDS.filter((w) => w.length >= 4 && w.length <= MAX_WORD);
  world.seedWord = pick(world.rand, seeds).toUpperCase();
  const letters = world.seedWord.split('');
  while (letters.length < RACK_SIZE) {
    letters.push(FILLER[Math.floor(world.rand() * FILLER.length)]);
  }
  world.rack = shuffle(world.rand, letters);
  world.selected = [];
  world.message = { text: `New rack for $${REROLL_COST}. Find the word in it.`, kind: 'info' };
  return true;
}

/** Close the market: next day, or the final screen after day 10. */
export function closeDay(world) {
  if (world.screen !== SCREEN_PLAY) return false;
  if (!world.soldToday) {
    world.history.push({ day: world.day, word: null, sum: 0, mult: 0, payout: 0 });
    world.message = { text: `Day ${world.day} closed with no sale.`, kind: 'warn' };
  }
  if (world.day >= DAYS) {
    world.screen = SCREEN_OVER;
    world.finished = true;
    return true;
  }
  world.day += 1;
  startDay(world);
  return true;
}

/** Start (or restart) a game from the title or final screen. */
export function startGame(world) {
  world.day = 1;
  world.cash = START_CASH;
  world.history = [];
  world.best = null;
  world.finished = false;
  world.screen = SCREEN_PLAY;
  startDay(world);
}

/** Can this word be spelled with the rack's tiles, each used once? */
export function formable(word, rack) {
  const left = rack.slice();
  for (const letter of word) {
    const at = left.indexOf(letter);
    if (at < 0) return false;
    left.splice(at, 1);
  }
  return true;
}

/**
 * The best word the rack can spell, by payout: what the autopilot (and a
 * sharp player) sells. Used by the screenshot scenes and the headless test.
 */
export function bestWordForRack(world) {
  let best = null;
  for (const raw of WORDS) {
    const word = raw.toUpperCase();
    if (word.length < MIN_WORD || word.length > MAX_WORD) continue;
    if (!formable(word, world.rack)) continue;
    const sum = [...word].reduce((total, letter) => total + tilePrice(world, letter), 0);
    const payout = Math.round(sum * LENGTH_MULT[word.length]);
    if (!best || payout > best.payout) best = { word, sum, mult: LENGTH_MULT[word.length], payout };
  }
  return best;
}

/** Play one day the greedy way: sell the best word the rack can spell. */
export function autopilotDay(world) {
  const best = bestWordForRack(world);
  if (!best) return false;
  world.selected = [];
  for (const letter of best.word) {
    for (let i = 0; i < world.rack.length; i += 1) {
      if (world.rack[i] === letter && !world.selected.includes(i)) {
        world.selected.push(i);
        break;
      }
    }
  }
  return sell(world);
}

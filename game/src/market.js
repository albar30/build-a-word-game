// The letter market: every letter has a price that drifts each day, and one
// market event a day boosts (or crashes) a set of letters. Prices are the
// game's twist: the same word is worth a different fortune on a different day.
import { BASE_PRICE, EVENTS, WALK } from './config.js';
import { pick } from './random.js';

/** Today's price table: every letter's base price walked by a random factor. */
export function walkPrices(rand, previous) {
  const prices = {};
  for (const letter of Object.keys(BASE_PRICE)) {
    const from = previous ? previous[letter] : BASE_PRICE[letter];
    const next = from * (WALK.low + rand() * (WALK.high - WALK.low));
    prices[letter] = Math.max(WALK.min, Math.min(WALK.max, Math.round(next)));
  }
  return prices;
}

/** Pick today's market event (never the same event twice in a row). */
export function pickEvent(rand, previousId) {
  const pool = EVENTS.filter((event) => event.id !== previousId);
  return pick(rand, pool);
}

/**
 * What one letter is worth today: its walked price, times the event boost
 * when the event covers it. The letter-of-the-day event picks its letter
 * when the day starts and stores it on the event.
 */
export function letterPrice(letter, prices, event) {
  let price = prices[letter];
  if (event && event.letters.includes(letter)) price = Math.round(price * event.mult);
  return price;
}

/** The day's headline: what the event does, in one line a player can read. */
export function eventLine(event) {
  if (!event) return 'Calm market. No event today.';
  return `${event.name} — ${event.desc}.`;
}

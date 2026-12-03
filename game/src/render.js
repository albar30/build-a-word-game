// Drawing only, for the DOM: the world's state in, the page's text, tiles and
// panels out. Every number a player needs is on the screen: the day, the
// cash, the goal bar, the event, each tile's price, and the live sale preview.
import { DAYS, GOAL, RANKS, REROLL_COST, START_CASH } from './config.js';
import { eventLine } from './market.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, currentWord, preview, tilePrice } from './world.js';

const $ = (id) => document.getElementById(id);

const TITLE_BODY = [
  '<p><span class="twist">The twist:</span> every letter is a stock. Its price drifts every day, and one market event a day — a VOWEL BOOM, a RARE RALLY, a CRASH — changes what your words are worth. A word is not just a word: it is a portfolio you sell at the day\u2019s prices.</p>',
  '<p><b>How to play:</b> 10 trading days. You start with $100 and one rack of 7 letters a day. Click tiles (or type the letters) to spell a word of 3–7 letters, watch the live preview price it, then <b>SELL</b> it. One sale a day — make it the best word you can find. Reroll the rack once a day for $10. Reach <b>$400</b> by day 10.</p>',
  '<p><b>Scoring:</b> a word pays the sum of its letters\u2019 prices, times a length bonus: 3 letters x1, 4 x1.25, 5 x1.5, 6 x1.75, 7 x2. Long words with rare letters are the fortune.</p>',
  '<p><b>Controls:</b> click tiles or type A–Z to pick letters · Enter = SELL · Backspace = drop a letter · R = reroll ($10) · N = close the market · Space = start / play again.</p>',
];

function rankFor(cash) {
  for (const rank of RANKS) if (cash >= rank.min) return rank;
  return RANKS[RANKS.length - 1];
}

export function createRenderer() {
  const rackEl = $('rack');
  const wordEl = $('word');
  const previewEl = $('preview');
  const feedbackEl = $('feedback');
  const historyEl = $('history');
  const overlayEl = $('overlay');
  const panelTitle = $('panel-title');
  const panelBody = $('panel-body');
  const panelPrompt = $('panel-prompt');
  const panelButton = $('panel-button');
  const statusEl = $('status');

  function drawRack(world) {
    rackEl.innerHTML = '';
    world.rack.forEach((letter, index) => {
      const tile = document.createElement('button');
      tile.className = 'tile';
      tile.dataset.index = String(index);
      tile.type = 'button';
      const pickedAt = world.selected.indexOf(index);
      if (pickedAt >= 0) tile.classList.add('picked');
      const letterEl = document.createElement('span');
      letterEl.className = 'letter';
      letterEl.textContent = letter;
      const priceEl = document.createElement('span');
      priceEl.className = 'price';
      priceEl.textContent = `$${tilePrice(world, letter)}`;
      tile.append(letterEl, priceEl);
      if (pickedAt >= 0) {
        const orderEl = document.createElement('span');
        orderEl.className = 'order';
        orderEl.textContent = String(pickedAt + 1);
        tile.append(orderEl);
      }
      rackEl.append(tile);
    });
  }

  function drawHistory(world) {
    historyEl.innerHTML = '';
    if (world.history.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No sales yet. The market is waiting.';
      historyEl.append(li);
      return;
    }
    for (const sale of world.history) {
      const li = document.createElement('li');
      if (sale.word) {
        li.innerHTML = '';
        li.append(`Day ${sale.day} — `);
        const b = document.createElement('b');
        b.textContent = sale.word;
        li.append(b, ` sold for $${sale.payout}`);
      } else {
        li.textContent = `Day ${sale.day} — no sale`;
      }
      historyEl.append(li);
    }
  }

  function drawTitle(world, best) {
    panelTitle.textContent = 'WORD MARKET';
    panelBody.innerHTML = TITLE_BODY.join('');
    panelPrompt.textContent = best > START_CASH ? `Best balance so far: $${best}. Press SPACE or click START.` : 'Press SPACE or click START TRADING';
    panelButton.textContent = 'START TRADING';
    overlayEl.classList.remove('hidden');
  }

  function drawOver(world, best) {
    const rank = rankFor(world.cash);
    const met = world.cash >= GOAL;
    panelTitle.textContent = met ? 'GOAL REACHED!' : 'MARKET CLOSED';
    panelBody.innerHTML = [
      `<p class="big-number">Final balance: $${world.cash} ${met ? '(goal $400 beaten!)' : `(goal was $400)`}</p>`,
      `<p><b>Best word:</b> ${world.best ? `${world.best.word} — $${world.best.payout} on day ${world.best.day}` : 'none sold'}</p>`,
      `<p><b>Your rank:</b> ${rank.title} — ${rank.line}</p>`,
      `<p>Best balance so far: $${Math.max(best, world.cash)}. Ten more days? The prices will be different.</p>`,
    ].join('');
    panelPrompt.textContent = 'Press SPACE or click PLAY AGAIN';
    panelButton.textContent = 'PLAY AGAIN';
    overlayEl.classList.remove('hidden');
  }

  /** Paint one frame of state: HUD, event, rack, preview, feedback, history, overlays. */
  function draw(world, best) {
    $('day').textContent = `DAY ${Math.min(world.day, DAYS)}/${DAYS}`;
    $('cash').textContent = `CASH $${world.cash}`;
    $('goal-label').textContent = `GOAL $${GOAL}`;
    $('goal-fill').style.width = `${Math.min(100, Math.round((world.cash / GOAL) * 100))}%`;
    const eventEl = $('event');
    eventEl.textContent = eventLine(world.event);
    eventEl.classList.toggle('crash', world.event !== null && world.event.id === 'crash');
    drawRack(world);
    const word = currentWord(world);
    wordEl.textContent = word || '—';
    const prev = preview(world);
    previewEl.textContent = prev ? `${prev.word} → $${prev.sum} ×${prev.mult} = $${prev.payout}` : '';
    feedbackEl.textContent = world.message.text;
    feedbackEl.className = world.message.kind;
    $('sell').disabled = world.soldToday !== null || world.screen !== SCREEN_PLAY;
    $('reroll').disabled = world.soldToday !== null || world.rerolled || world.screen !== SCREEN_PLAY;
    $('reroll').textContent = `REROLL $${REROLL_COST} (R)`;
    $('close').disabled = world.screen !== SCREEN_PLAY;
    drawHistory(world);
    if (world.screen === SCREEN_TITLE) drawTitle(world, best);
    else if (world.screen === SCREEN_OVER) drawOver(world, best);
    else overlayEl.classList.add('hidden');
  }

  function announce(message) {
    statusEl.textContent = message;
  }

  return { draw, announce, panelButton };
}

// Input only: mouse clicks on tiles and buttons, and the keyboard. Every
// action goes through the world's own functions, so a click and a keypress
// can never disagree about the rules.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, clearSelection, closeDay, dropLast, reroll, selectLetter, selectTile, sell, startGame } from './world.js';

export const ACTION = { NONE: 0 };

/**
 * Wire the page's input to `world` and repaint through `onChange`. Returns a
 * function that re-reads the current screen (title, play, over) for the
 * Space/Enter keys, so one handler serves every screen.
 */
export function createInput(world, renderer, onChange) {
  const panelButton = renderer.panelButton;

  function start() {
    startGame(world);
    renderer.announce(`Playing. Day 1 of 10, $${world.cash}.`);
    onChange();
  }

  function doSell() {
    if (world.screen !== SCREEN_PLAY) return;
    const ok = sell(world);
    renderer.announce(ok ? world.message.text : world.message.text);
    onChange();
  }

  function doReroll() {
    if (world.screen !== SCREEN_PLAY) return;
    reroll(world);
    onChange();
  }

  function doClose() {
    if (world.screen !== SCREEN_PLAY) return;
    const wasOver = closeDay(world);
    renderer.announce(world.screen === SCREEN_OVER ? `Game over. Final balance $${world.cash}.` : `Day ${world.day}.`);
    onChange();
    return wasOver;
  }

  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    if (world.screen !== SCREEN_PLAY) return;
    selectTile(world, Number(tile.dataset.index));
    onChange();
  });
  document.getElementById('sell').addEventListener('click', doSell);
  document.getElementById('clear').addEventListener('click', () => {
    clearSelection(world);
    onChange();
  });
  document.getElementById('reroll').addEventListener('click', doReroll);
  document.getElementById('close').addEventListener('click', doClose);
  panelButton.addEventListener('click', () => {
    if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) start();
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === ' ') {
      event.preventDefault();
      if (world.screen === SCREEN_TITLE || world.screen === SCREEN_OVER) start();
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (/^[a-zA-Z]$/.test(key)) {
      selectLetter(world, key.toUpperCase());
      onChange();
    } else if (key === 'Enter') {
      event.preventDefault();
      doSell();
    } else if (key === 'Backspace') {
      event.preventDefault();
      dropLast(world);
      onChange();
    } else if (key === 'r' || key === 'R') {
      doReroll();
    } else if (key === 'n' || key === 'N') {
      doClose();
    }
  });
}

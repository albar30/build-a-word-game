// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world with a fixed seed, steered by the greedy
// autopilot (sell the best word the rack can spell each day), so the frame
// is what a short game really looks like and the same seed always gives the
// same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, autopilotDay, bestWordForRack, closeDay, selectTile, startGame } from './world.js';

/**
 * Set `world` to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best balance to show.
 */
export function stageShot(name, world) {
  if (name !== 'play' && name !== 'end') {
    world.screen = SCREEN_TITLE;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  startGame(world);
  const daysToPlay = name === 'end' ? 10 : 3;
  for (let day = 0; day < daysToPlay; day += 1) {
    autopilotDay(world);
    closeDay(world);
  }
  if (name === 'end') {
    return { screen: SCREEN_OVER, best: world.cash };
  }
  // Play scene: day 4 in progress, the first three letters of the day's best
  // word already picked, so the live preview is on screen.
  const best = bestWordForRack(world);
  if (best) {
    for (const letter of best.word.slice(0, 3)) {
      for (let i = 0; i < world.rack.length; i += 1) {
        if (world.rack[i] === letter && !world.selected.includes(i)) {
          selectTile(world, i);
          break;
        }
      }
    }
  }
  return { screen: SCREEN_PLAY, best: world.cash };
}

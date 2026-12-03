// Boot: read ?seed=N and ?shot=start|play|end, build the world, paint it.
// A shot stages its scene instead of running the game, paints it, and sets
// window.__shotReady for a screenshot. Otherwise the title screen waits for
// the player, and every change repaints.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const world = createWorld(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

let best = readBest();

function repaint() {
  if (world.cash > best) {
    best = world.cash;
    saveBest(best);
  }
  renderer.draw(world, best);
}

if (shot) {
  const scene = stageShot(shot, world);
  repaint();
  window.__shotReady = true;
} else {
  createInput(world, renderer, repaint);
  renderer.announce('Word Market. Press Space or click Start Trading.');
  repaint();
}

// Senja di Danau Kail — the game itself: state machine, loop, shop, day.
// One clear job: tie the world, the fish and the panels into a playable game.

import { VIEW, WATER_TOP, ROD_TIP, DAY_SECONDS, SHOP, COLORS } from './config.js';
import { mulberry32, range, clamp } from './random.js';
import { makeSounds } from './audio.js';
import { chooseSpecies, rollFish, makeFighter, updateFighter } from './fish.js';
import { makeInput, inRect } from './input.js';
import {
  drawWorld, drawLine, drawBobber, drawFishShadow, drawFish, splashRings,
} from './world.js';
import {
  drawHud, drawPowerMeter, drawTensionMeter, drawBiteAlert,
  drawCatchCard, drawLogPanel, drawShopPanel, drawMenu, drawSummary,
} from './render.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
const SEED = Number(params.get('seed') || Date.now() % 2147483647);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const rng = mulberry32(SEED);
const sounds = makeSounds();

const s = {
  state: 'menu', // menu | aim | wait | bite | fight | caught | shop | summary
  returnState: 'aim',
  t: 0,
  power: 0,
  powerDir: 1,
  castPower: 0.6,
  bobber: { x: 700, y: 500 },
  shadows: [],
  biteAt: 0,
  biteWindow: 1.2,
  fighter: null,
  splashes: [],
  lastCatch: null,
  caughtCount: 0,
  totalKg: 0,
  coins: 0,
  dayValue: 0,
  dayLeft: DAY_SECONDS,
  log: [],
  upgrades: { bait: 0, rod: 0, hook: 0 },
  bucket: [],
  lostCount: 0,
  biggest: null,
  hint: 'Click to start fishing.',
  combo: 0,
  bestCombo: 0,
  biteStartedAt: 0,
  reeling: false,
};

function setHint(text) { s.hint = text; }

function spawnShadows() {
  s.shadows = [];
  for (let i = 0; i < 3; i++) {
    s.shadows.push({
      x: range(rng, 520, 1150),
      y: range(rng, WATER_TOP + 40, 660),
      len: range(rng, 40, 90),
      dir: rng() > 0.5 ? 1 : -1,
      speed: range(rng, 12, 30),
    });
  }
}

function castLine() {
  s.castPower = s.power;
  s.bobber.x = 480 + s.power * 500;
  s.bobber.y = WATER_TOP + 30 + s.power * 130;
  s.state = 'wait';
  const baitLvl = s.upgrades.bait;
  const waitSecs = range(rng, 2.2, 6.0) / (1 + baitLvl * 0.25);
  s.biteAt = s.t + waitSecs;
  spawnShadows();
  sounds.cast();
  setTimeout(() => sounds.plop(), 350);
  setHint('Waiting for a bite… watch the bobber and the fish shadows.');
}

function startBite() {
  s.state = 'bite';
  s.biteStartedAt = s.t;
  s.biteAt = s.t + s.biteWindow;
  s.splashes.push({ x: s.bobber.x, y: s.bobber.y, age: 0 });
  sounds.bite();
  setHint('FISH BITING! Click now — fast hooks build your combo!');
}

function hookFish() {
  const dayProgress = 1 - s.dayLeft / DAY_SECONDS;
  const species = chooseSpecies(rng, s.castPower, s.upgrades.hook, dayProgress);
  const fish = rollFish(rng, species);
  // Perfect Hook: reacting within 0.35s builds a combo that raises value.
  const reaction = s.t - s.biteStartedAt;
  fish.perfect = reaction <= 0.35;
  s.combo = fish.perfect ? s.combo + 1 : 0;
  s.bestCombo = Math.max(s.bestCombo, s.combo);
  fish.combo = s.combo;
  if (fish.perfect) fish.value = Math.round(fish.value * (1 + 0.25 * s.combo));
  s.fighter = makeFighter(fish, rng);
  s.state = 'fight';
  sounds.hook();
  setHint(`${fish.perfect ? '⚡ PERFECT HOOK x' + s.combo + '! ' : ''}Hooked: ${species.name}! Hold click to reel, keep the line in the green.`);
}

function landFish() {
  const fish = s.fighter.fish;
  s.lastCatch = fish;
  s.caughtCount++;
  s.totalKg += fish.kg;
  s.bucket.push(fish);
  s.log.push({ name: fish.species.name, kg: fish.kg, value: fish.value });
  s.dayValue += fish.value;
  if (!s.biggest || fish.kg > s.biggest.kg) s.biggest = fish;
  s.fighter = null;
  s.state = 'caught';
  sounds.catch();
  setHint(`Caught a ${fish.species.name}, ${fish.kg.toFixed(2)} kg! Click to continue.`);
}

function loseFish(why) {
  s.combo = 0;
  s.lostCount++;
  s.fighter = null;
  s.state = 'aim';
  if (why === 'snap') {
    sounds.snap();
    setHint('The line snapped! That big one got away… cast again.');
  } else {
    sounds.escape();
    setHint('Too much slack — the fish slipped off. Cast again.');
  }
}

function sellAll() {
  if (s.bucket.length === 0) {
    sounds.deny();
    setHint('Bucket is empty — nothing to sell yet.');
    return;
  }
  const total = s.bucket.reduce((sum, f) => sum + f.value, 0);
  s.coins += total;
  s.bucket = [];
  sounds.coin();
  setHint(`Sold everything: +${total} coins. You now have ${s.coins}.`);
}

function buy(key) {
  const item = SHOP.find((i) => i.key === key);
  if (!item || s.state !== 'shop') return;
  const lvl = s.upgrades[item.id];
  if (lvl >= item.levels.length) { sounds.deny(); return; }
  const price = item.levels[lvl];
  if (s.coins < price) {
    sounds.deny();
    setHint(`Not enough coins — ${item.name} costs ${price}.`);
    return;
  }
  s.coins -= price;
  s.upgrades[item.id] = lvl + 1;
  sounds.buy();
  setHint(`${item.name} upgraded to level ${lvl + 1}!`);
}

function endDay() {
  s.state = 'summary';
  sounds.dayEnd();
}

function nextDay() {
  s.dayLeft = DAY_SECONDS;
  s.dayValue = 0;
  s.caughtCount = 0;
  s.totalKg = 0;
  s.log = [];
  s.bucket = [];
  s.biggest = null;
  s.lostCount = 0;
  s.state = 'aim';
  setHint('A new day! Click to cast.');
}

// ---- input ----

const input = makeInput(canvas, {
  press(x, y, key) {
    sounds.unlock();
    if (s.state === 'menu') { s.state = 'aim'; setHint('The power meter sweeps on its own — click at the power you want to cast.'); return; }
    if (s.state === 'summary') { nextDay(); return; }
    if (s.state === 'caught') { s.state = s.dayLeft <= 0 ? 'summary' : 'aim'; if (s.state === 'aim') setHint('Click to cast again.'); return; }
    if (s.state === 'shop') {
      // clicks on a shop row buy that item (panel at x 90..650, rows 84 tall from y 208)
      const rowTops = [208, 292, 376];
      const keys = ['1', '2', '3'];
      for (let i = 0; i < 3; i++) {
        if (inRect(x, y, 90, rowTops[i], 560, 84)) { buy(keys[i]); return; }
      }
      return;
    }
    if (s.state === 'aim') { castLine(); return; }
    if (s.state === 'bite') { hookFish(); return; }
    if (s.state === 'fight') { s.reeling = true; return; }
  },
  toggleShop() {
    if (s.state === 'aim' || s.state === 'wait') {
      s.returnState = s.state;
      s.state = 'shop';
      setHint('Shop open — buy bait and tackle, or sell your catch.');
    } else if (s.state === 'shop') {
      s.state = s.returnState;
    }
  },
  toggleMute() {
    const muted = sounds.toggleMute();
    setHint(muted ? 'Sound off (M to turn it back on).' : 'Sound on.');
  },
  sellAll() { if (s.state === 'shop') sellAll(); },
  closePanels() { if (s.state === 'shop') s.state = s.returnState; },
  buy(key) { buy(key); },
});

// ---- update ----

function update(dt) {
  s.t += dt;
  if (s.state === 'aim') {
    s.power += s.powerDir * dt * 1.4;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
  }
  if (s.state === 'wait') {
    for (const sh of s.shadows) {
      sh.x += sh.dir * sh.speed * dt;
      if (sh.x > 1180) sh.dir = -1;
      if (sh.x < 520) sh.dir = 1;
    }
    if (s.t >= s.biteAt) startBite();
  }
  if (s.state === 'bite' && s.t >= s.biteAt) {
    s.state = 'wait';
    const baitLvl = s.upgrades.bait;
    s.biteAt = s.t + range(rng, 2.0, 5.0) / (1 + baitLvl * 0.25);
    s.combo = 0;
    setHint('Too slow! The fish left… wait for the next bite.');
  }
  if (s.state === 'fight' && s.fighter) {
    s.reeling = input.holding;
    const outcome = updateFighter(s.fighter, dt, s.reeling, s.upgrades.rod, rng);
    if (s.reeling && Math.random() < dt * 6) sounds.reelTick();
    if (s.fighter.tension > 0.72 && Math.random() < dt * 3) sounds.strain();
    if (outcome === 'caught') landFish();
    else if (outcome === 'snap') loseFish('snap');
    else if (outcome === 'escape') loseFish('escape');
  }
  for (const sp of s.splashes) sp.age += dt;
  s.splashes = s.splashes.filter((sp) => sp.age < 1);
  if (['aim', 'wait', 'bite'].includes(s.state)) {
    s.dayLeft -= dt;
    if (s.dayLeft <= 0) { s.dayLeft = 0; endDay(); }
  }
}

// ---- render ----

function fishPosition() {
  const f = s.fighter;
  const depth = WATER_TOP + 46 + (1 - f.distance / 100) * 46;
  const swing = Math.sin(s.t * 2.2) * 40 * f.direction + Math.sin(s.t * 7) * f.thrash * 4;
  return { x: clamp(s.bobber.x + swing, 480, 1200), y: depth };
}

function render() {
  drawWorld(ctx, s.t, s.state === 'aim');
  if (s.state === 'menu') {
    drawMenu(ctx, s.t);
    return;
  }
  drawHud(ctx, s);

  if (s.state === 'wait' || s.state === 'bite') {
    for (const sh of s.shadows) {
      drawFishShadow(ctx, sh.x, sh.y, sh.len, sh.dir, s.t, 0.5);
    }
    drawLine(ctx, ROD_TIP, s.bobber, 0.1);
    drawBobber(ctx, s.bobber.x, s.bobber.y, s.t, s.state === 'bite');
  }
  if (s.state === 'bite') drawBiteAlert(ctx, s.t);
  if (s.state === 'aim') {
    drawLine(ctx, ROD_TIP, { x: ROD_TIP.x + 40, y: ROD_TIP.y + 90 }, 0.5);
    drawPowerMeter(ctx, s.power);
  }
  if (s.state === 'fight' && s.fighter) {
    const fp = fishPosition();
    const surface = { x: fp.x, y: WATER_TOP + 4 };
    drawLine(ctx, ROD_TIP, surface, 0.05);
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(surface.x, surface.y);
    ctx.lineTo(fp.x, fp.y);
    ctx.stroke();
    drawFish(ctx, fp.x, fp.y, s.fighter.fish, s.fighter.direction, s.t, s.fighter.thrash);
    for (const sp of s.splashes) splashRings(ctx, sp.x, sp.y, sp.age);
    drawTensionMeter(ctx, s.fighter.tension, s.fighter.redSeconds);
    // distance bar: label on the left, fill bar on the right
    ctx.fillStyle = 'rgba(10, 14, 30, 0.75)';
    ctx.fillRect(830, 664, 300, 30);
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Distance: ${Math.round(s.fighter.distance)} m`, 840, 685);
    ctx.fillStyle = '#222a44';
    ctx.fillRect(975, 671, 140, 16);
    ctx.fillStyle = '#7ddb8a';
    ctx.fillRect(975, 671, 140 * (1 - s.fighter.distance / 100), 16);
  }
  for (const sp of s.splashes) splashRings(ctx, sp.x, sp.y, sp.age);
  if (s.state === 'caught') drawCatchCard(ctx, s, s.t);
  if (s.state === 'shop') {
    drawShopPanel(ctx, s, 90, 150, 560, 420);
    drawLogPanel(ctx, s, 680, 150, 510, 420);
  }
  if (s.state === 'summary') drawSummary(ctx, s);
}

// ---- deterministic screenshot setups (?shot=...) ----

function fakeLog(entries) {
  return entries.map(([name, kg, value]) => ({ name, kg, value }));
}

function setupShot() {
  if (!SHOT) return;
  const demo = (name, kg, value) => ({ name, kg, value });
  if (SHOT === 'start') {
    s.state = 'menu';
  } else if (SHOT === 'cast') {
    s.state = 'wait';
    s.castPower = 0.6;
    s.bobber = { x: 780, y: 538 };
    s.biteAt = s.t + 999;
    spawnShadows();
    s.caughtCount = 0;
    setHint('Waiting for a bite… watch the bobber and the fish shadows.');
  } else if (SHOT === 'fight') {
    const species = { id: 'koi', name: 'Golden Koi', latin: 'Cyprinus', rarity: 'rare', minKg: 0.8, maxKg: 2.8, coinsPerKg: 26, color: '#d9a441', belly: '#fff3c4', length: 78, fight: 1.4, depth: 0.75, bite: 0.45, blurb: 'A flash of gold in the dusk water. Rare!' };
    s.state = 'fight';
    s.castPower = 0.8;
    s.bobber = { x: 880, y: 560 };
    s.fighter = makeFighter({ species, kg: 2.14, value: 56, length: 82 }, rng);
    s.fighter.distance = 55;
    s.fighter.tension = 0.58;
    s.fighter.pull = 0.7;
    s.caughtCount = 3;
    s.totalKg = 3.4;
    s.coins = 42;
    s.dayValue = 86;
    s.log = fakeLog([['Catfish', 1.2, 7], ['Tilapia', 0.8, 6], ['Snakehead', 1.9, 19]]);
    s.combo = 2; s.bestCombo = 2;
    setHint('⚡ PERFECT HOOK x2! Hooked: Golden Koi! Hold click to reel, keep the line in the green.');
  } else if (SHOT === 'catch') {
    const species = { id: 'koi', name: 'Golden Koi', latin: 'Cyprinus', rarity: 'rare', minKg: 0.8, maxKg: 2.8, coinsPerKg: 26, color: '#d9a441', belly: '#fff3c4', length: 78, fight: 1.4, depth: 0.75, bite: 0.45, blurb: 'A flash of gold in the dusk water. Rare!' };
    s.state = 'caught';
    s.lastCatch = { species, kg: 2.14, value: 84, length: 82, perfect: true, combo: 2 };
    s.caughtCount = 4;
    s.totalKg = 5.5;
    s.coins = 42;
    s.dayValue = 142;
    s.log = fakeLog([['Catfish', 1.2, 7], ['Tilapia', 0.8, 6], ['Snakehead', 1.9, 19], ['Golden Koi', 2.14, 84]]);
    s.biggest = { name: 'Golden Koi', kg: 2.14 };
    setHint('Caught a Golden Koi, 2.14 kg! Click to continue.');
  } else if (SHOT === 'shop') {
    s.state = 'shop';
    s.coins = 128;
    s.upgrades = { bait: 1, rod: 1, hook: 0 };
    s.caughtCount = 5;
    s.totalKg = 6.1;
    s.dayValue = 168;
    s.log = fakeLog([['Catfish', 1.2, 7], ['Tilapia', 0.8, 6], ['Snakehead', 1.9, 19], ['Golden Koi', 2.14, 84], ['Goldfish', 0.6, 13]]);
    setHint('Shop open — buy bait and tackle, or sell your catch.');
  } else if (SHOT === 'end') {
    s.state = 'summary';
    s.caughtCount = 7;
    s.totalKg = 9.3;
    s.dayValue = 214;
    s.lostCount = 2;
    s.biggest = { name: 'Golden Koi', kg: 2.14 };
    s.log = fakeLog([['Catfish', 1.2, 7], ['Tilapia', 0.8, 6], ['Snakehead', 1.9, 19], ['Golden Koi', 2.14, 84]]);
  }
}

// ---- loop ----

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt);
  else s.t += dt;
  render();
  requestAnimationFrame(frame);
}

setupShot();
window.__senja = { state: s, input, sounds, castLine, hookFish, landFish, sellAll, buy, nextDay };
requestAnimationFrame(frame);

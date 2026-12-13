// Senja di Danau Kail — fish: species choice, the hooked fish, its fight.
// One clear job: which fish bites, and how it fights on the line.

import { SPECIES, TENSION } from './config.js';
import { pickWeighted, range } from './random.js';

export function chooseSpecies(rng, castDepth, hookLevel, dayProgress) {
  // Deeper casts and later in the day meet rarer fish; a bigger hook helps too.
  const entries = SPECIES.map((sp) => {
    let w = sp.bite;
    if (castDepth >= sp.depth) w *= 1.6;
    else w *= 0.35;
    if (sp.rarity === 'rare' || sp.rarity === 'legendary') {
      w *= 1 + dayProgress * 0.8 + hookLevel * 0.35;
    }
    return { value: sp, weight: w };
  });
  return pickWeighted(rng, entries);
}

export function rollFish(rng, species) {
  const kg = range(rng, species.minKg, species.maxKg);
  const value = Math.max(1, Math.round(kg * species.coinsPerKg));
  return {
    species,
    kg: Math.round(kg * 100) / 100,
    value,
    length: Math.round(species.length * (0.8 + kg / species.maxKg * 0.5)),
  };
}

// A hooked fish mid-fight: distance shrinks as the player reels, the fish
// pulls in bursts; tension is the tug-of-war between the two.
export function makeFighter(fish, rng) {
  return {
    fish,
    distance: 100,
    stamina: 100,
    tension: 0.35,
    pull: 0, // current pull strength, 0..1
    pullTimer: range(rng, 0.4, 1.2),
    direction: rng() > 0.5 ? -1 : 1,
    thrash: 0,
    redSeconds: 0,
    slackSeconds: 0,
  };
}

export function updateFighter(f, dt, reeling, rodLevel, rng) {
  // Fish pulls in bursts: a pull builds, holds, then rests.
  f.pullTimer -= dt;
  if (f.pullTimer <= 0) {
    f.pull = rng() < 0.55 ? range(rng, 0.35, 1) : 0;
    f.pullTimer = range(rng, 0.35, 1.1);
    if (rng() < 0.4) f.direction = -f.direction;
  }
  const fishStrength = f.fish.species.fight * (0.6 + f.fish.kg / f.fish.species.maxKg);

  // Tension: reeling against a pulling fish strains the line; slack when
  // the player lets go while the fish rests.
  const target = reeling
    ? 0.3 + f.pull * 0.55 * fishStrength
    : f.pull * 0.45 * fishStrength;
  f.tension += (target - f.tension) * Math.min(1, dt * 5);

  // Reeling in only works while the line is taut but not over-strained.
  if (reeling && f.tension < TENSION.safeHigh) {
    f.distance -= dt * (9 + f.stamina * 0.06);
    f.stamina -= dt * 4 * fishStrength;
  } else if (!reeling) {
    f.distance += dt * f.pull * 3.5 * fishStrength;
    f.stamina -= dt * 1.2;
  }
  if (f.tension >= TENSION.safeHigh) f.redSeconds += dt;
  else f.redSeconds = Math.max(0, f.redSeconds - dt * 2);
  if (f.tension < 0.12 && !reeling) f.slackSeconds += dt;
  else f.slackSeconds = Math.max(0, f.slackSeconds - dt * 2);

  f.thrash = Math.max(0, f.thrash - dt * 2) + (f.pull > 0.6 ? dt * 3 : 0);
  f.stamina = Math.max(0, f.stamina);
  f.distance = Math.max(0, Math.min(120, f.distance));

  const rodTolerance = 1 + rodLevel * 0.2;
  if (f.redSeconds > TENSION.snapSeconds * rodTolerance) return 'snap';
  if (f.slackSeconds > TENSION.slackSeconds) return 'escape';
  if (f.distance <= 0) return 'caught';
  return 'fighting';
}

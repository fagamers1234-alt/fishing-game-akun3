// Senja di Danau Kail — the lake at sunset: sky, water, pier, angler.
// One clear job: paint the world behind the game, nothing else.

import { VIEW, WATER_TOP, ANGLER, ROD_TIP, COLORS } from './config.js';
import { clamp, lerp } from './random.js';

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_TOP);
  g.addColorStop(0, COLORS.skyTop);
  g.addColorStop(0.45, COLORS.skyMid);
  g.addColorStop(1, COLORS.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, WATER_TOP + 2);
}

function sun(ctx, t) {
  const x = 1000, y = 330;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 190);
  glow.addColorStop(0, 'rgba(255, 190, 110, 0.85)');
  glow.addColorStop(0.5, 'rgba(255, 126, 95, 0.28)');
  glow.addColorStop(1, 'rgba(255, 126, 95, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 200, y - 200, 400, 400);
  ctx.fillStyle = COLORS.sunCore;
  ctx.beginPath();
  ctx.arc(x, y, 52, 0, Math.PI * 2);
  ctx.fill();
  // sun path shimmering on the water
  ctx.fillStyle = 'rgba(255, 190, 110, 0.20)';
  for (let i = 0; i < 5; i++) {
    const w = 90 + i * 34;
    const yy = WATER_TOP + 24 + i * 42;
    const wob = Math.sin(t * 1.4 + i * 2.1) * 8;
    ctx.fillRect(x - w / 2 + wob, yy, w, 5);
  }
}

function clouds(ctx, t) {
  ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
  const puffs = [
    [180, 90, 150, 20], [420, 150, 190, 24], [760, 80, 170, 20], [1080, 170, 210, 26],
  ];
  for (const [x, y, w, h] of puffs) {
    const drift = Math.sin(t * 0.12 + x) * 12;
    ctx.beginPath();
    ctx.ellipse(x + drift, y, w / 2, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function treeLine(ctx) {
  // Far shore: a dark silhouette of trees and reeds.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(0, WATER_TOP);
  for (let x = 0; x <= VIEW.width; x += 24) {
    const h = 26 + 18 * Math.abs(Math.sin(x * 0.021)) + 10 * Math.abs(Math.sin(x * 0.057 + 2));
    ctx.lineTo(x, WATER_TOP - h);
  }
  ctx.lineTo(VIEW.width, WATER_TOP);
  ctx.closePath();
  ctx.fill();
  // a few reeds at the near shore
  ctx.strokeStyle = '#1c2f22';
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = 60 + i * 22 + (i % 3) * 6;
    const h = 34 + (i % 4) * 9;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.height);
    ctx.quadraticCurveTo(x + 8, VIEW.height - h * 0.6, x + 4, VIEW.height - h);
    ctx.stroke();
  }
}

function water(ctx, t) {
  const g = ctx.createLinearGradient(0, WATER_TOP, 0, VIEW.height);
  g.addColorStop(0, COLORS.waterMid);
  g.addColorStop(0.25, '#26587e');
  g.addColorStop(1, COLORS.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_TOP, VIEW.width, VIEW.height - WATER_TOP);
  // drifting ripple lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) {
    const y = WATER_TOP + 22 + r * 30;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 1.2 + r * 1.7) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function pier(ctx) {
  // Wooden pier from the bottom-left, the angler stands at its end.
  ctx.fillStyle = COLORS.pierDark;
  ctx.fillRect(150, 560, 260, 160);
  ctx.fillStyle = COLORS.pierWood;
  for (let i = 0; i < 5; i++) {
    const y = 566 + i * 30;
    ctx.fillRect(150, y, 260, 22);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(150, y + 20, 260, 3);
    ctx.fillStyle = COLORS.pierWood;
  }
  ctx.fillStyle = COLORS.pierDark;
  ctx.fillRect(170, 560, 14, 160);
  ctx.fillRect(376, 560, 14, 160);
}

export function drawAngler(ctx, t, casting) {
  // A simple warm silhouette: hat, body, legs, and the rod.
  const { x, y } = ANGLER;
  const sway = Math.sin(t * 1.1) * 2;
  ctx.strokeStyle = '#1d1526';
  ctx.fillStyle = '#1d1526';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  // legs
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 52); ctx.lineTo(x - 12, y);
  ctx.moveTo(x + 6, y - 52); ctx.lineTo(x + 14, y);
  ctx.stroke();
  // body
  ctx.beginPath();
  ctx.moveTo(x, y - 96); ctx.lineTo(x - 2, y - 50);
  ctx.stroke();
  // head + hat
  ctx.beginPath();
  ctx.arc(x + 2, y - 108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 2, y - 116, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // arm to the rod
  const armY = y - 84 + sway;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x, y - 88);
  ctx.lineTo(ROD_TIP.x - 26, armY + 6);
  ctx.stroke();
  // the rod, angled up-right toward the water
  const castDip = casting ? 14 : Math.sin(t * 0.9) * 3;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(ROD_TIP.x - 60, ROD_TIP.y + 52);
  ctx.quadraticCurveTo(ROD_TIP.x - 10, ROD_TIP.y + 18, ROD_TIP.x, ROD_TIP.y + castDip);
  ctx.stroke();
  ctx.fillStyle = '#d9c49a';
  ctx.beginPath();
  ctx.arc(ROD_TIP.x, ROD_TIP.y + castDip, 4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLine(ctx, tip, bobber, slack) {
  ctx.strokeStyle = 'rgba(255, 250, 235, 0.92)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const midX = (tip.x + bobber.x) / 2;
  const midY = Math.max(tip.y, bobber.y) - 26 + slack * 30;
  ctx.quadraticCurveTo(midX, midY, bobber.x, bobber.y);
  ctx.stroke();
}

export function drawBobber(ctx, x, y, t, biting) {
  const dip = biting ? 10 + Math.sin(t * 22) * 3 : Math.sin(t * 2.2) * 2;
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath();
  ctx.arc(x, y + dip, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2483d';
  ctx.beginPath();
  ctx.arc(x, y + dip - 4, 7, Math.PI, 0);
  ctx.fill();
  // ripple ring
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + dip + 4, 16 + Math.sin(t * 3) * 4, 5, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawFishShadow(ctx, x, y, len, dir, t, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0e2438';
  ctx.beginPath();
  ctx.ellipse(x, y, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + dir * len / 2, y);
  ctx.lineTo(x + dir * (len / 2 + 12), y - 7 + Math.sin(t * 6) * 2);
  ctx.lineTo(x + dir * (len / 2 + 12), y + 7 + Math.sin(t * 6) * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFish(ctx, x, y, fish, dir, t, thrash) {
  const sp = fish.species;
  const len = fish.length;
  const wiggle = Math.sin(t * 10) * (2 + thrash * 3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // tail
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.moveTo(-len / 2 + 6, 0);
  ctx.lineTo(-len / 2 - 14, -10 - wiggle);
  ctx.lineTo(-len / 2 - 14, 10 + wiggle);
  ctx.closePath();
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -len / 5, 0, len / 5);
  g.addColorStop(0, sp.color);
  g.addColorStop(1, sp.belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, len / 4.6, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal fin
  ctx.fillStyle = sp.color;
  ctx.beginPath();
  ctx.moveTo(-len * 0.1, -len / 5);
  ctx.quadraticCurveTo(0, -len / 2.6, len * 0.14, -len / 5);
  ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(len * 0.3, -3, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(len * 0.31, -3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  // gill + mouth
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(len * 0.18, 0, 7, -1.2, 1.2);
  ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, t, casting) {
  sky(ctx, t);
  sun(ctx, t);
  clouds(ctx, t);
  treeLine(ctx);
  water(ctx, t);
  pier(ctx);
  drawAngler(ctx, t, casting);
}

export function splashRings(ctx, x, y, age) {
  const r = 8 + age * 90;
  ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.7 - age)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();
}

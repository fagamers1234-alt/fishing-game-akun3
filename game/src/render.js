// Senja di Danau Kail — HUD, panels and menus drawn over the lake.
// One clear job: every word and panel the player reads.

import { VIEW, WATER_TOP, COLORS, SHOP, TENSION } from './config.js';
import { clamp } from './random.js';
import { drawFish } from './world.js';

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.strokeStyle = COLORS.hudLine;
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(title, x + 18, y + 30);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawHud(ctx, s) {
  const dayLeft = Math.max(0, Math.ceil(s.dayLeft));
  const mm = String(Math.floor(dayLeft / 60)).padStart(1, '0');
  const ss = String(dayLeft % 60).padStart(2, '0');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  // top bar
  ctx.fillStyle = COLORS.hudPanel;
  roundRect(ctx, 12, 10, 560, 52, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText(`🎣 Senja di Danau Kail`, 26, 42);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText(`Hari 1  •  ⏱ ${mm}:${ss}`, 330, 41);

  // counters: catches, weight, coins, day value
  ctx.fillStyle = COLORS.hudPanel;
  roundRect(ctx, 12, 70, 560, 40, 12);
  ctx.fill();
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`🐟 ${s.caughtCount} ekor`, 26, 97);
  ctx.fillText(`⚖ ${s.totalKg.toFixed(1)} kg`, 150, 97);
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`🪙 ${s.coins} koin`, 290, 97);
  ctx.fillStyle = COLORS.green;
  ctx.fillText(`Hari ini: ${s.dayValue} koin`, 420, 97);

  // hint line
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,247,232,0.75)';
  ctx.fillText(s.hint, 26, 136);
}

export function drawPowerMeter(ctx, power) {
  const x = 480, y = 620, w = 320, h = 22;
  ctx.fillStyle = 'rgba(10, 14, 30, 0.75)';
  roundRect(ctx, x - 10, y - 34, w + 20, 66, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KEKUATAN LEMPARAN — KLIK / SPASI', x + w / 2, y - 14);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#7ddb8a');
  g.addColorStop(0.6, '#f6c453');
  g.addColorStop(1, '#ff6b5e');
  ctx.fillStyle = '#222a44';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = g;
  if (power > 0.01) {
    roundRect(ctx, x, y, w * clamp(power, 0, 1), h, 8);
    ctx.fill();
  }
  ctx.strokeStyle = COLORS.text;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w * clamp(power, 0, 1), y - 4);
  ctx.lineTo(x + w * clamp(power, 0, 1), y + h + 4);
  ctx.stroke();
  ctx.textAlign = 'left';
}

export function drawTensionMeter(ctx, tension, redSeconds) {
  const x = 830, y = 620, w = 300, h = 20;
  ctx.fillStyle = 'rgba(10, 14, 30, 0.75)';
  roundRect(ctx, x - 10, y - 34, w + 20, 66, 12);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KETEGANGAN TALI — TAHAN KLIK / SPASI', x + w / 2, y - 14);
  ctx.fillStyle = '#222a44';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  // green zone then red zone
  ctx.fillStyle = '#7ddb8a';
  roundRect(ctx, x, y, w * TENSION.safeHigh, h, 8);
  ctx.fill();
  ctx.fillStyle = '#ff6b5e';
  roundRect(ctx, x + w * TENSION.safeHigh, y, w * (1 - TENSION.safeHigh), h, 8);
  ctx.fill();
  const tx = x + w * clamp(tension, 0, 1);
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.moveTo(tx, y - 6);
  ctx.lineTo(tx - 7, y - 16);
  ctx.lineTo(tx + 7, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(tx - 2, y - 2, 4, h + 4);
  if (redSeconds > 0.2) {
    ctx.fillStyle = COLORS.red;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('TALI HAMPIR PUTUS — LEPAS SEBENTAR!', x + w / 2, y + 38);
  }
  ctx.textAlign = 'left';
}

export function drawBiteAlert(ctx, t) {
  const pulse = 1 + Math.sin(t * 14) * 0.08;
  ctx.save();
  ctx.translate(640, 200);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(10, 14, 30, 0.8)';
  roundRect(ctx, -150, -52, 300, 104, 16);
  ctx.fill();
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, 22);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('IKAN MENGGIGIT — KLIK SEKARANG!', 0, 48 - 14);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawCatchCard(ctx, s, t) {
  const f = s.lastCatch;
  if (!f) return;
  const x = 390, y = 130, w = 500, h = 300;
  ctx.fillStyle = 'rgba(10, 14, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, x, y, w, h, '🎉 TANGKAPAN BARU!');
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(f.species.name, 640, y + 84);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = 'italic 16px system-ui, sans-serif';
  ctx.fillText(`${f.species.latin}  •  ${f.species.rarity.toUpperCase()}`, 640, y + 110);
  drawFish(ctx, 640, y + 178, f, 1, t, 0.4);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText(`⚖ ${f.kg.toFixed(2)} kg    🪙 ${f.value} koin`, 640, y + 238);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`“${f.species.blurb}”`, 640, y + 266);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Klik / Enter untuk lanjut  •  total tangkapan: ' + s.caughtCount + ' ekor', 640, y + 292 - 8);
  ctx.textAlign = 'left';
}

export function drawLogPanel(ctx, s, x, y, w, h) {
  panel(ctx, x, y, w, h, '📋 Log Harian');
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  let yy = y + 58;
  if (s.log.length === 0) {
    ctx.fillStyle = COLORS.textDim;
    ctx.fillText('Belum ada tangkapan. Lempar kailmu!', x + 18, yy);
    return;
  }
  const shown = s.log.slice(-7);
  for (const entry of shown) {
    ctx.fillStyle = COLORS.text;
    ctx.fillText(`${entry.name} — ${entry.kg.toFixed(2)} kg`, x + 18, yy);
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'right';
    ctx.fillText(`+${entry.value} koin`, x + w - 18, yy);
    ctx.textAlign = 'left';
    yy += 24;
  }
  ctx.strokeStyle = COLORS.hudLine;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h - 44);
  ctx.lineTo(x + w - 18, y + h - 44);
  ctx.stroke();
  ctx.fillStyle = COLORS.green;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Nilai hari ini: ${s.dayValue} koin`, x + 18, y + h - 16);
}

export function drawShopPanel(ctx, s, x, y, w, h) {
  panel(ctx, x, y, w, h, '🏪 Toko — Umpan & Peralatan');
  let yy = y + 58;
  for (const item of SHOP) {
    const lvl = s.upgrades[item.id] || 0;
    const maxed = lvl >= item.levels.length;
    const price = maxed ? null : item.levels[lvl];
    const afford = price !== null && s.coins >= price;
    ctx.fillStyle = COLORS.text;
    ctx.font = 'bold 17px system-ui, sans-serif';
    const nameText = `${item.name}  [${item.key}]`;
    ctx.fillText(nameText, x + 18, yy);
    // level pips right after the name, clear of the price at the far right
    const nameW = ctx.measureText(nameText).width;
    for (let i = 0; i < item.levels.length; i++) {
      ctx.fillStyle = i < lvl ? COLORS.gold : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(x + 18 + nameW + 16 + i * 18, yy - 4, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = COLORS.gold;
    ctx.textAlign = 'right';
    ctx.fillText(maxed ? 'MAKS' : `${price} koin`, x + w - 18, yy);
    ctx.textAlign = 'left';
    ctx.fillStyle = afford ? COLORS.green : COLORS.textDim;
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(maxed ? 'Sudah maksimal.' : (afford ? '✓ Bisa dibeli — tekan ' + item.key : 'Butuh ' + price + ' koin'), x + 18, yy + 20);
    ctx.fillStyle = COLORS.textDim;
    ctx.fillText(item.desc, x + 18, yy + 40);
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(item.effect(lvl), x + 18, yy + 60);
    yy += 84;
  }
  ctx.strokeStyle = COLORS.hudLine;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h - 44);
  ctx.lineTo(x + w - 18, y + h - 44);
  ctx.stroke();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Koinmu: ${s.coins}   •   [J] Jual semua tangkapan   •   [Esc] Tutup toko`, x + 18, y + h - 16);
}

export function drawMenu(ctx, t) {
  ctx.fillStyle = 'rgba(10, 14, 30, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 58px system-ui, sans-serif';
  ctx.fillText('Senja di Danau Kail', 640, 190);
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Memancing santai di danau saat senja — lempar, tunggu, tarik, jual.', 640, 232);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Klik / Spasi: lempar & gulung  •  S: toko  •  M: suara  •  1/2/3: beli di toko', 640, 268);
  const pulse = 0.75 + Math.sin(t * 3) * 0.25;
  ctx.fillStyle = `rgba(246, 196, 83, ${pulse})`;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('— KLIK UNTUK MULAI —', 640, 330);
  ctx.textAlign = 'left';
  // species strip
  ctx.fillStyle = COLORS.hudPanel;
  roundRect(ctx, 190, 380, 900, 110, 14);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Enam ikan menunggu di danau — dari Lele sampai Raja Danau yang legendaris', 640, 408);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = COLORS.textDim;
  ctx.fillText('Lele • Nila • Gabus • Mas Koki • Koi Emas • Raja Danau', 640, 438);
  ctx.fillText('Makin jauh lemparanmu dan makin larut harinya, makin langka ikannya.', 640, 466);
  ctx.textAlign = 'left';
}

export function drawSummary(ctx, s) {
  ctx.fillStyle = 'rgba(10, 14, 30, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 340, y = 110, w = 600, h = 420;
  panel(ctx, x, y, w, h, '🌅 Hari Berakhir — Hasil Memancingmu');
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.text;
  ctx.font = '20px system-ui, sans-serif';
  const rows = [
    ['Ikan ditangkap', `${s.caughtCount} ekor`],
    ['Berat total', `${s.totalKg.toFixed(2)} kg`],
    ['Tangkapan terbesar', s.biggest ? `${s.biggest.name} — ${s.biggest.kg.toFixed(2)} kg` : '—'],
    ['Ikan terlepas', `${s.lostCount} ekor`],
    ['Nilai hari ini', `${s.dayValue} koin`],
  ];
  let yy = y + 78;
  for (const [label, value] of rows) {
    ctx.fillStyle = COLORS.textDim;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 30, yy);
    ctx.fillStyle = label === 'Nilai hari ini' ? COLORS.gold : COLORS.text;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, x + w - 30, yy);
    ctx.font = '20px system-ui, sans-serif';
    yy += 44;
  }
  ctx.fillStyle = COLORS.gold;
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SKOR: ${s.dayValue + s.caughtCount * 5}`, 640, y + h - 58);
  ctx.fillStyle = COLORS.textDim;
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Tekan Enter untuk memancing hari berikutnya', 640, y + h - 26);
  ctx.textAlign = 'left';
}

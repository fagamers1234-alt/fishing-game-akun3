// Senja di Danau Kail — tiny synthesized sounds.
// One clear job: every sound effect, made with WebAudio, no audio files.

export function makeSounds() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const now = ac.currentTime;
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(vol || 0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noise(dur, vol, lowpass) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = ac.createGain();
    gain.gain.value = vol || 0.15;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    cast() { noise(0.35, 0.2, 900); tone(320, 0.18, 'sine', 0.08, 140); },
    plop() { noise(0.25, 0.25, 700); tone(180, 0.2, 'sine', 0.12, 70); },
    bite() { tone(880, 0.12, 'triangle', 0.16); setTimeout(() => tone(1174, 0.16, 'triangle', 0.16), 110); },
    hook() { tone(520, 0.1, 'square', 0.08, 780); },
    reelTick() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.04); },
    strain() { tone(220, 0.3, 'sawtooth', 0.05, 160); },
    snap() { noise(0.2, 0.3, 2500); tone(300, 0.25, 'sawtooth', 0.1, 60); },
    escape() { tone(420, 0.3, 'sine', 0.1, 180); },
    catch() {
      tone(523, 0.14, 'triangle', 0.14);
      setTimeout(() => tone(659, 0.14, 'triangle', 0.14), 130);
      setTimeout(() => tone(784, 0.22, 'triangle', 0.16), 260);
    },
    coin() { tone(1568, 0.1, 'sine', 0.12); setTimeout(() => tone(2093, 0.18, 'sine', 0.12), 90); },
    buy() { tone(740, 0.1, 'triangle', 0.12); setTimeout(() => tone(988, 0.16, 'triangle', 0.12), 100); },
    deny() { tone(200, 0.18, 'square', 0.08, 140); },
    dayEnd() {
      tone(392, 0.2, 'triangle', 0.12);
      setTimeout(() => tone(523, 0.2, 'triangle', 0.12), 190);
      setTimeout(() => tone(659, 0.34, 'triangle', 0.13), 380);
    },
  };
}

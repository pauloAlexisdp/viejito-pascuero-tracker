// Background audio: sleigh bells loop with one "ho ho ho" per lap.
// It starts as soon as the page loads when the browser allows autoplay;
// otherwise it starts silently on the visitor's first touch, click or key.

const LOOP_URL = 'assets/sleigh-loop.m4a';
const LOOP_SECONDS = 10.4;   // exact length of the loop built from the original clip
const HOHOHO_AT = 1.0;       // where the laugh sits inside the loop
const VOLUME = 0.8;
const UNLOCK_EVENTS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];

// AAC files start with a few ms of encoder padding; skip it so the loop has no gap.
function firstAudibleSecond(buffer) {
  const data = buffer.getChannelData(0);
  const limit = Math.min(data.length, buffer.sampleRate * 0.25);
  for (let i = 0; i < limit; i++) {
    if (Math.abs(data[i]) > 0.001) return i / buffer.sampleRate;
  }
  return 0;
}

export function createSleighSound({ onHoHoHo = () => {}, onStart = () => {} } = {}) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioCtx = new AudioCtx();
  const loopBuffer = fetch(`${LOOP_URL}?v=8`)
    .then((res) => res.arrayBuffer())
    .then((bytes) => audioCtx.decodeAudioData(bytes));
  let started = false;

  // Fire onHoHoHo in sync with the laugh in the audio, every lap.
  function scheduleHoHoHo(startTime) {
    const elapsed = audioCtx.currentTime - startTime;
    const lap = Math.floor((elapsed - HOHOHO_AT) / LOOP_SECONDS) + 1;
    const next = startTime + HOHOHO_AT + Math.max(0, lap) * LOOP_SECONDS;
    setTimeout(() => {
      onHoHoHo();
      scheduleHoHoHo(startTime);
    }, Math.max(0, (next - audioCtx.currentTime) * 1000) + 50);
  }

  async function start() {
    if (started || audioCtx.state !== 'running') return;
    started = true;
    try {
      const buffer = await loopBuffer;
      const gain = audioCtx.createGain();
      gain.gain.value = VOLUME;
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = firstAudibleSecond(buffer);
      source.loopEnd = Math.min(buffer.duration, source.loopStart + LOOP_SECONDS);
      source.connect(gain).connect(audioCtx.destination);
      const startTime = audioCtx.currentTime;
      source.start(startTime, source.loopStart);
      scheduleHoHoHo(startTime);
      onStart();
      for (const ev of UNLOCK_EVENTS) document.removeEventListener(ev, unlock);
    } catch {
      started = false;
    }
  }

  function unlock() {
    audioCtx.resume().then(start).catch(() => {});
  }

  // Try right away (works where autoplay is allowed), and keep a silent fallback.
  for (const ev of UNLOCK_EVENTS) document.addEventListener(ev, unlock, { passive: true });
  unlock();
  // Some browsers report "running" only after a tick.
  setTimeout(start, 300);
}

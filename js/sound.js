// Page audio: a looping sleigh-bells background plus the "Jo jo jo" greeting.
// Browsers block audio until the visitor interacts with the page, so the sound
// starts on autoplay when allowed, or on the first tap/click/key otherwise.

const BACKGROUND_URL = 'assets/sleigh-loop.m4a';
const BACKGROUND_VOLUME = 0.45;
const EDGE_FADE_SECONDS = 0.04;
const CUSTOM_GREETING_URLS = ['assets/jojojo.mp3', 'assets/jojojo.m4a'];

// Soften both ends of the clip so the loop seam doesn't click.
function fadeEdges(buffer) {
  const fadeSamples = Math.floor(buffer.sampleRate * EDGE_FADE_SECONDS);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < fadeSamples; i++) {
      const gain = i / fadeSamples;
      data[i] *= gain;
      data[data.length - 1 - i] *= gain;
    }
  }
  return buffer;
}

// AAC files often start with encoder padding; skip it so the loop has no gap.
function firstAudibleSecond(buffer) {
  const data = buffer.getChannelData(0);
  const limit = Math.min(data.length, buffer.sampleRate * 0.25);
  for (let i = 0; i < limit; i++) {
    if (Math.abs(data[i]) > 0.002) return i / buffer.sampleRate;
  }
  return 0;
}

export function createHoHoHo() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioCtx = new AudioCtx();
  let unlocked = false;
  let backgroundStarted = false;
  let onUnlockCallback = () => {};

  // Optional recorded greeting; falls back to speech synthesis.
  let hasCustomGreeting = false;
  let greetingIndex = 0;
  const customGreeting = new Audio();
  customGreeting.preload = 'auto';
  customGreeting.addEventListener('canplaythrough', () => (hasCustomGreeting = true), { once: true });
  customGreeting.addEventListener('error', () => {
    hasCustomGreeting = false;
    greetingIndex += 1;
    if (greetingIndex < CUSTOM_GREETING_URLS.length) customGreeting.src = CUSTOM_GREETING_URLS[greetingIndex];
  });
  customGreeting.src = CUSTOM_GREETING_URLS[0];

  const backgroundBuffer = fetch(BACKGROUND_URL)
    .then((res) => res.arrayBuffer())
    .then((bytes) => audioCtx.decodeAudioData(bytes))
    .then(fadeEdges);

  async function startBackground() {
    if (backgroundStarted) return;
    backgroundStarted = true;
    try {
      const buffer = await backgroundBuffer;
      const gain = audioCtx.createGain();
      gain.gain.value = BACKGROUND_VOLUME;
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = firstAudibleSecond(buffer);
      source.loopEnd = buffer.duration;
      source.connect(gain).connect(audioCtx.destination);
      source.start(0, source.loopStart);
    } catch {
      backgroundStarted = false;
    }
  }

  function markUnlocked() {
    if (unlocked || audioCtx.state !== 'running') return;
    unlocked = true;
    startBackground();
    onUnlockCallback();
  }

  const jingleBells = () => {
    const now = audioCtx.currentTime;
    for (let i = 0; i < 12; i++) {
      const t = now + i * 0.08 + Math.random() * 0.03;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 1800 + Math.random() * 1400;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.1, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    }
  };

  const speak = () => {
    if (!('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance('¡Jo, jo, jo! ¡Feliz Navidad!');
    utterance.lang = 'es-CL';
    utterance.pitch = 0.2;
    utterance.rate = 0.75;
    const spanish = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('es'));
    if (spanish) utterance.voice = spanish;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  return {
    get unlocked() {
      return unlocked;
    },
    onUnlock(callback) {
      onUnlockCallback = callback;
    },
    // Autoplay attempt: succeeds only if the browser already allows audio.
    tryAutoStart() {
      audioCtx.resume().then(markUnlocked).catch(() => {});
      setTimeout(markUnlocked, 300);
    },
    // Call from a user gesture handler.
    unlock() {
      if (unlocked) return;
      audioCtx.resume().then(markUnlocked);
    },
    play() {
      if (!unlocked) return;
      jingleBells();
      setTimeout(() => {
        if (hasCustomGreeting) {
          customGreeting.currentTime = 0;
          customGreeting.play().catch(speak);
        } else {
          speak();
        }
      }, 300);
    },
  };
}

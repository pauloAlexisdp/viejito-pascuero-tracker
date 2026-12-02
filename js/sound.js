// "Jo jo jo" + sleigh bells.
// If assets/jojojo.mp3 (or .m4a) exists it is used; otherwise the browser's speech synthesis says it.
// Browsers only allow audio after a user tap, so enable() must be called from a click handler.

const CUSTOM_AUDIO_URLS = ['assets/jojojo.mp3', 'assets/jojojo.m4a'];

export function createHoHoHo() {
  let enabled = false;
  let audioCtx = null;
  let hasCustomAudio = false;

  const customAudio = new Audio();
  customAudio.preload = 'auto';
  let sourceIndex = 0;
  customAudio.addEventListener('canplaythrough', () => (hasCustomAudio = true), { once: true });
  customAudio.addEventListener('error', () => {
    hasCustomAudio = false;
    sourceIndex += 1;
    if (sourceIndex < CUSTOM_AUDIO_URLS.length) customAudio.src = CUSTOM_AUDIO_URLS[sourceIndex];
  });
  customAudio.src = CUSTOM_AUDIO_URLS[0];

  const jingleBells = () => {
    if (!audioCtx) return;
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
    enable() {
      enabled = true;
      audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
      audioCtx.resume();
    },
    disable() {
      enabled = false;
      window.speechSynthesis?.cancel();
      customAudio.pause();
    },
    get enabled() {
      return enabled;
    },
    play() {
      if (!enabled) return;
      jingleBells();
      setTimeout(() => {
        if (hasCustomAudio) {
          customAudio.currentTime = 0;
          customAudio.play().catch(speak);
        } else {
          speak();
        }
      }, 300);
    },
  };
}

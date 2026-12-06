/**
 * Sound & Voice Guidance Engine for shohojtype
 * Supports 5 synthesized sound profiles (off, tactile, mechanical, typewriter, pop),
 * configurable error tone, and optional voice completion praise.
 */

class SoundController {
  constructor() {
    this.audioCtx = null;
    this.soundPack = "tactile"; // 'off' | 'tactile' | 'mechanical' | 'typewriter' | 'pop'
    this.errorSound = true;
    this.voiceEnabled = false;
    this.speechSynth = window.speechSynthesis || null;
    this.preferredVoice = null;

    this.initAudioContext();
    this.initVoices();
  }

  initAudioContext() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContext();
    } catch (e) {
      console.warn("Web Audio API not supported:", e);
    }
  }

  resumeContext() {
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  }

  initVoices() {
    if (!this.speechSynth) return;
    const loadVoices = () => {
      const voices = this.speechSynth.getVoices();
      this.preferredVoice =
        voices.find(v => v.lang.startsWith("en") && (v.name.includes("Natural") || v.name.includes("Google"))) ||
        voices.find(v => v.lang.startsWith("en")) ||
        null;
    };
    loadVoices();
    if (this.speechSynth.onvoiceschanged !== undefined) {
      this.speechSynth.onvoiceschanged = loadVoices;
    }
  }

  setSoundPack(pack) {
    this.soundPack = pack;
  }

  setErrorSound(enabled) {
    this.errorSound = Boolean(enabled);
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
  }

  playKeyClick() {
    if (this.soundPack === "off" || !this.audioCtx) return;
    this.resumeContext();

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    if (this.soundPack === "mechanical") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.045);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    } else if (this.soundPack === "typewriter") {
      osc.type = "square";
      osc.frequency.setValueAtTime(860, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.035);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    } else if (this.soundPack === "pop") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.04);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    } else {
      // tactile default
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.038);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
    }

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playErrorSound() {
    if (this.soundPack === "off" || !this.errorSound || !this.audioCtx) return;
    this.resumeContext();

    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.09);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playLevelComplete() {
    if (this.soundPack === "off" || !this.audioCtx) return;
    this.resumeContext();

    const chords = [523.25, 659.25, 783.99, 1046.5];
    chords.forEach((freq, idx) => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      const startTime = this.audioCtx.currentTime + idx * 0.08;

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.13, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.36);
    });
  }

  speak(text, lang = "en-US") {
    if (!this.voiceEnabled || !this.speechSynth) return;
    try {
      const cleanText = text.replace(/\([^)]*[\u0980-\u09FF][^)]*\)/g, "").replace(/[\u0980-\u09FF]+/g, "").trim();
      if (!cleanText) return;
      this.speechSynth.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = lang;
      utterance.rate = 0.95;
      utterance.pitch = 1.05;
      if (this.preferredVoice) utterance.voice = this.preferredVoice;
      this.speechSynth.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
    }
  }
}

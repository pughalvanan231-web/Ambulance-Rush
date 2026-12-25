// Web Audio API Synthesizer for Ambulance Rush
const AUDIO_CONSTANTS = {
  SIREN_LOW_HZ: 620,
  SIREN_HIGH_HZ: 880,
  SIREN_INIT_HZ: 660,
  SIREN_SWITCH_MS: 260,
  WIN_NOTES: [523.25, 659.25, 783.99, 1046.5],
  LOSE_NOTES: [330, 277, 220, 165],
};

const MUTE_STORAGE_KEY = 'ambulance_rush_muted_v1';

/**
 * Synthesizes procedural sound effects and siren audio using the Web Audio API.
 */
class SoundFX {
  /**
   * Initializes audio context state and siren oscillator handles.
   */
  constructor() {
    this.ctx = null;
    this.muted = this.loadMuteState();
    this.sirenOsc = null;
    this.sirenGain = null;
    this.sirenInterval = null;
  }

  /**
   * Loads the saved mute preference from localStorage.
   * @returns {boolean}
   */
  loadMuteState() {
    try {
      return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch (_) {
      return false;
    }
  }

  /**
   * Lazily initializes and resumes the browser AudioContext on user gesture.
   */
  ensureCtx() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (_) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    } catch (_) {}
    if (this.muted) this.stopSiren();
    return this.muted;
  }

  /** Stops active siren and suspends AudioContext when gameplay pauses. */
  suspendAll() {
    this.stopSiren();
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  /** Resumes AudioContext when gameplay resumes. */
  resumeAll() {
    if (!this.muted && this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  /**
   * Plays a synthesized oscillator tone with optional frequency slide.
   * @param {number} freq - Starting frequency in Hz.
   * @param {number} duration - Tone duration in seconds.
   * @param {OscillatorType} [type='sine'] - Oscillator waveform type.
   * @param {number} [volume=0.14] - Peak gain level.
   * @param {number|null} [slideTo=null] - Optional target frequency for exponential ramp.
   */
  playTone(freq, duration, type = 'sine', volume = 0.14, slideTo = null) {
    if (this.muted) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  /** Plays a short UI button click chirp. */
  playClick() {
    this.playTone(520, 0.06, 'triangle', 0.1, 680);
  }

  /** Plays a low collision impact thud. */
  playHit() {
    this.playTone(130, 0.22, 'sawtooth', 0.18, 45);
  }

  /** Plays an ascending triad for patient pickup. */
  playPickup() {
    this.playTone(523.25, 0.12, 'triangle', 0.16);
    setTimeout(() => this.playTone(659.25, 0.12, 'triangle', 0.16), 90);
    setTimeout(() => this.playTone(783.99, 0.2, 'triangle', 0.18), 180);
  }

  /** Plays a celebratory arpeggio on level completion. */
  playWin() {
    AUDIO_CONSTANTS.WIN_NOTES.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.16), i * 110);
    });
  }

  /** Plays a descending sequence when a mission fails. */
  playLose() {
    AUDIO_CONSTANTS.LOSE_NOTES.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.24, 'sawtooth', 0.12), i * 130);
    });
  }

  /** Plays a dual-tone train horn warning. */
  playTrainHorn() {
    this.playTone(220, 0.35, 'sawtooth', 0.12, 210);
    setTimeout(() => this.playTone(277, 0.4, 'sawtooth', 0.1, 265), 60);
  }

  /** Starts the alternating two-tone ambulance siren loop. */
  startSiren() {
    if (this.muted || this.sirenOsc) return;
    this.ensureCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = AUDIO_CONSTANTS.SIREN_INIT_HZ;
    gain.gain.value = 0.08;

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();

    this.sirenOsc = osc;
    this.sirenGain = gain;

    let high = true;
    this.sirenInterval = setInterval(() => {
      if (!this.sirenOsc || !this.ctx) return;
      high = !high;
      const targetHz = high ? AUDIO_CONSTANTS.SIREN_HIGH_HZ : AUDIO_CONSTANTS.SIREN_LOW_HZ;
      this.sirenOsc.frequency.setTargetAtTime(targetHz, this.ctx.currentTime, 0.08);
    }, AUDIO_CONSTANTS.SIREN_SWITCH_MS);
  }

  /** Stops and disconnects the active siren oscillator. */
  stopSiren() {
    if (this.sirenInterval) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
    if (this.sirenOsc) {
      try {
        this.sirenOsc.stop();
        this.sirenOsc.disconnect();
      } catch (_) {}
      this.sirenOsc = null;
    }
    if (this.sirenGain) {
      try {
        this.sirenGain.disconnect();
      } catch (_) {}
      this.sirenGain = null;
    }
  }
}

window.SFX = new SoundFX();

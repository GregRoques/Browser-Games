/**
 * audio.js — Heart Girl's Kitchen
 * =================================
 * 8-bit sound effects generated via the Web Audio API.
 * No external audio files are required.
 *
 * Public API
 * ----------
 *   SFX.init()       — create the AudioContext (call after user gesture)
 *   SFX.play(name)   — play a named sound effect
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */
let _audioCtx = null;

/* ---------------------------------------------------------------
   LOW-LEVEL TONE HELPERS
   --------------------------------------------------------------- */

/**
 * Play a simple square-wave beep.
 * @param {number} freq      — frequency in Hz
 * @param {number} duration  — length in seconds
 * @param {number} [volume]  — gain 0-1
 * @param {number} [delay]   — start delay in seconds
 * @param {string} [type]    — oscillator type
 */
function _beep(freq, duration, volume = 0.15, delay = 0, type = 'square') {
  if (!_audioCtx) return;
  const osc  = _audioCtx.createOscillator();
  const gain = _audioCtx.createGain();

  osc.type            = type;
  osc.frequency.value = freq;
  gain.gain.value     = volume;

  osc.connect(gain);
  gain.connect(_audioCtx.destination);

  const t = _audioCtx.currentTime + delay;
  osc.start(t);
  /* quick fade-out to avoid click */
  gain.gain.setValueAtTime(volume, t + duration - 0.02);
  gain.gain.linearRampToValueAtTime(0, t + duration);
  osc.stop(t + duration + 0.01);
}

/**
 * Play a quick noise burst (for percussive / sizzle effects).
 * @param {number} duration
 * @param {number} [volume]
 * @param {number} [delay]
 */
function _noise(duration, volume = 0.08, delay = 0) {
  if (!_audioCtx) return;
  const bufferSize = _audioCtx.sampleRate * duration;
  const buffer     = _audioCtx.createBuffer(1, bufferSize, _audioCtx.sampleRate);
  const data       = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const src  = _audioCtx.createBufferSource();
  const gain = _audioCtx.createGain();
  src.buffer = buffer;
  gain.gain.value = volume;
  src.connect(gain);
  gain.connect(_audioCtx.destination);

  const t = _audioCtx.currentTime + delay;
  src.start(t);
  gain.gain.setValueAtTime(volume, t + duration * 0.8);
  gain.gain.linearRampToValueAtTime(0, t + duration);
  src.stop(t + duration + 0.01);
}

/* ---------------------------------------------------------------
   NAMED SOUND EFFECTS
   Each function composes low-level helpers into a recognisable SFX.
   --------------------------------------------------------------- */

const _sounds = {
  /** Pick up an item */
  pickup() {
    _beep(600, 0.06, 0.12);
    _beep(800, 0.06, 0.12, 0.06);
  },

  /** Put down an item */
  putdown() {
    _beep(400, 0.06, 0.1);
    _beep(300, 0.08, 0.1, 0.06);
  },

  /** Single chop hit */
  chop() {
    _noise(0.06, 0.12);
    _beep(220, 0.04, 0.08);
  },

  /** Chopping complete */
  chopDone() {
    _beep(523, 0.08, 0.12);
    _beep(659, 0.08, 0.12, 0.08);
    _beep(784, 0.1,  0.12, 0.16);
  },

  /** Food placed on stove / starts cooking */
  cookStart() {
    _beep(300, 0.1, 0.1, 0, 'sawtooth');
    _noise(0.15, 0.05, 0.1);
  },

  /** Cooking finished (ding!) */
  cookDone() {
    _beep(880, 0.12, 0.15);
    _beep(1100, 0.15, 0.15, 0.12);
  },

  /** Food is about to burn (warning) */
  burnWarning() {
    _beep(440, 0.08, 0.1);
    _beep(220, 0.08, 0.1, 0.1);
    _beep(440, 0.08, 0.1, 0.2);
  },

  /** Fire erupts! */
  fire() {
    _noise(0.3, 0.15);
    _beep(150, 0.3, 0.1, 0, 'sawtooth');
  },

  /** Fire extinguished */
  extinguish() {
    _noise(0.4, 0.1);
    _beep(600, 0.08, 0.1, 0.3);
    _beep(800, 0.1,  0.1, 0.38);
  },

  /** Order served successfully */
  serve() {
    _beep(523, 0.08, 0.12);
    _beep(659, 0.08, 0.12, 0.08);
    _beep(784, 0.08, 0.12, 0.16);
    _beep(1047, 0.15, 0.15, 0.24);
  },

  /** Order expired (sad trombone) */
  orderExpired() {
    _beep(400, 0.15, 0.1);
    _beep(350, 0.15, 0.1, 0.15);
    _beep(300, 0.15, 0.1, 0.3);
    _beep(250, 0.25, 0.12, 0.45);
  },

  /** Dish washed */
  wash() {
    _noise(0.08, 0.06);
    _beep(500, 0.05, 0.08, 0.08);
  },

  /** Dish wash complete */
  washDone() {
    _beep(600, 0.08, 0.1);
    _beep(750, 0.1,  0.1, 0.08);
  },

  /** Trash / discard item */
  trash() {
    _beep(200, 0.08, 0.08);
    _beep(150, 0.1,  0.08, 0.08);
  },

  /** Level complete fanfare */
  levelComplete() {
    _beep(523, 0.1, 0.12);
    _beep(659, 0.1, 0.12, 0.1);
    _beep(784, 0.1, 0.12, 0.2);
    _beep(1047, 0.2, 0.15, 0.3);
    _beep(784, 0.1, 0.12, 0.5);
    _beep(1047, 0.3, 0.15, 0.6);
  },

  /** Game over */
  gameOver() {
    _beep(400, 0.2, 0.12);
    _beep(350, 0.2, 0.12, 0.2);
    _beep(300, 0.2, 0.12, 0.4);
    _beep(200, 0.4, 0.15, 0.6);
  },

  /** Menu select / confirm */
  select() {
    _beep(700, 0.06, 0.1);
    _beep(900, 0.08, 0.1, 0.06);
  },

  /** Menu navigate */
  navigate() {
    _beep(500, 0.04, 0.08);
  },

  /** Error / cannot do action */
  error() {
    _beep(200, 0.08, 0.1);
    _beep(180, 0.1,  0.1, 0.08);
  }
};

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const SFX = {
  /**
   * Initialise the AudioContext. Must be called in response to a
   * user gesture (click / keypress) due to browser autoplay policies.
   */
  init() {
    if (_audioCtx) return;
    _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  },

  /**
   * Play a named sound effect.
   * @param {string} name — key into _sounds (e.g. 'pickup', 'chop')
   */
  play(name) {
    if (_sounds[name]) {
      _sounds[name]();
    }
  }
};

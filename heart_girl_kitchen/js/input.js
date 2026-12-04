/**
 * input.js — Heart Girl's Kitchen
 * =================================
 * Unified keyboard + touch + gamepad input handling.
 *
 * Desktop  : Arrow keys for movement, Space for action
 * Mobile   : Virtual D-pad + Action button (created in ui.js)
 * Gamepad  : D-pad/analog for movement, face buttons for action
 *
 * Public API
 * ----------
 *   Input.init()              — attach event listeners
 *   Input.update()            — call once per frame; updates edge flags
 *   Input.pollGamepad()       — call once per frame before game logic
 *   Input.direction()         — returns current DIR constant
 *   Input.isActionDown()      — true while action button held
 *   Input.isActionPressed()   — true only on the frame action was pressed
 *   Input.isGamepadStartPressed() — true on the frame Start was pressed
 *   Input.isGamepadActive()   — true if a gamepad is actively in use
 *   Input.reset()             — clear all state (e.g. on screen change)
 *   Input.isMobile()          — true if touch device detected
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */

/** Current keyboard state: key → true/false */
const _keys = {};

/** Previous frame keyboard state (for edge detection) */
const _prevKeys = {};

/** Virtual D-pad state from touch controls */
const _touch = { up: false, down: false, left: false, right: false, action: false };

/** Was action pressed last frame? (edge detection for touch) */
let _prevAction = false;

/** Detected as touch device */
let _isMobile = false;

/** Gamepad state (polled each frame) */
const _gamepad = {
  connected: false,
  up: false, down: false, left: false, right: false,
  action: false,
  startPressed: false,
  _prevButtons: {},
};

/* ---------------------------------------------------------------
   KEYBOARD EVENT HANDLERS
   --------------------------------------------------------------- */

/**
 * Handle keydown — mark key as held.
 * Prevents default on game keys so the page doesn't scroll.
 * @param {KeyboardEvent} e
 */
function _onKeyDown(e) {
  const key = e.key;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','z','x'].includes(key)) {
    e.preventDefault();
  }
  _keys[key] = true;
}

/**
 * Handle keyup — mark key as released.
 * @param {KeyboardEvent} e
 */
function _onKeyUp(e) {
  _keys[e.key] = false;
}

/* ---------------------------------------------------------------
   GAMEPAD POLLING
   --------------------------------------------------------------- */

/**
 * Poll the first connected gamepad and update _gamepad state.
 * Auto-hides mobile controls when a gamepad is actively used,
 * and shows them again if the gamepad disconnects.
 */
function _pollGamepad() {
  var gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  var gp = null;

  for (var i = 0; i < gamepads.length; i++) {
    if (gamepads[i]) {
      gp = gamepads[i];
      break;
    }
  }

  if (!gp) {
    if (_gamepad.connected) {
      _gamepad.connected = false;
      var mc = document.getElementById('mobile-controls');
      if (mc) mc.classList.remove('gamepad-active');
    }
    _gamepad.up = _gamepad.down = _gamepad.left = _gamepad.right = false;
    _gamepad.action = false;
    _gamepad.startPressed = false;
    return;
  }

  // Left analog stick (axes 0 & 1) with deadzone
  var ax0 = Math.abs(gp.axes[0]) > 0.15 ? gp.axes[0] : 0;
  var ax1 = Math.abs(gp.axes[1]) > 0.15 ? gp.axes[1] : 0;

  // D-pad buttons (standard mapping: 12=up, 13=down, 14=left, 15=right)
  _gamepad.up    = !!(gp.buttons[12] && gp.buttons[12].pressed) || ax1 < -0.15;
  _gamepad.down  = !!(gp.buttons[13] && gp.buttons[13].pressed) || ax1 > 0.15;
  _gamepad.left  = !!(gp.buttons[14] && gp.buttons[14].pressed) || ax0 < -0.15;
  _gamepad.right = !!(gp.buttons[15] && gp.buttons[15].pressed) || ax0 > 0.15;

  // Fallback for non-standard controllers (d-pad on axes 6 & 7)
  if (gp.mapping !== 'standard' && gp.axes.length > 7) {
    if (gp.axes[7] < -0.5) _gamepad.up = true;
    if (gp.axes[7] > 0.5) _gamepad.down = true;
    if (gp.axes[6] < -0.5) _gamepad.left = true;
    if (gp.axes[6] > 0.5) _gamepad.right = true;
  }

  // All face buttons → action (button 0=A/Cross, 1=B/Circle, 2=X/Square, 3=Y/Triangle)
  _gamepad.action = !!(gp.buttons[0] && gp.buttons[0].pressed) ||
                    !!(gp.buttons[1] && gp.buttons[1].pressed) ||
                    !!(gp.buttons[2] && gp.buttons[2].pressed) ||
                    !!(gp.buttons[3] && gp.buttons[3].pressed);

  // Start button (9) — edge-detected
  var startNow = !!(gp.buttons[9] && gp.buttons[9].pressed);
  var startPrev = !!_gamepad._prevButtons[9];
  _gamepad.startPressed = startNow && !startPrev;

  // Store previous button state for edge detection
  _gamepad._prevButtons = {};
  for (var bi = 0; bi < gp.buttons.length; bi++) {
    _gamepad._prevButtons[bi] = !!(gp.buttons[bi] && gp.buttons[bi].pressed);
  }

  // Only hide mobile controls once gamepad is actively used
  // (prevents idle/paired Bluetooth controllers from hiding touch UI)
  if (!_gamepad.connected) {
    var active = Math.abs(ax0) > 0.5 || Math.abs(ax1) > 0.5;
    for (var ai = 0; ai < gp.buttons.length && !active; ai++) {
      if (gp.buttons[ai] && gp.buttons[ai].pressed) active = true;
    }
    if (active) {
      _gamepad.connected = true;
      var mc = document.getElementById('mobile-controls');
      if (mc) mc.classList.add('gamepad-active');
    }
  }
}

/* ---------------------------------------------------------------
   DIRECTION RESOLUTION
   --------------------------------------------------------------- */

/**
 * Convert raw up/down/left/right booleans into a DIR constant.
 * Supports 8-way (diagonals).
 * @param {boolean} up
 * @param {boolean} down
 * @param {boolean} left
 * @param {boolean} right
 * @returns {number} DIR constant
 */
function _resolveDirection(up, down, left, right) {
  /* cancel opposing axes */
  if (up && down)    { up = false; down = false; }
  if (left && right) { left = false; right = false; }

  if (up && left)    return DIR.UP_LEFT;
  if (up && right)   return DIR.UP_RIGHT;
  if (down && left)  return DIR.DOWN_LEFT;
  if (down && right) return DIR.DOWN_RIGHT;
  if (up)            return DIR.UP;
  if (down)          return DIR.DOWN;
  if (left)          return DIR.LEFT;
  if (right)         return DIR.RIGHT;
  return DIR.NONE;
}

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const Input = {
  /**
   * Attach keyboard listeners and detect mobile.
   */
  init() {
    window.addEventListener('keydown', _onKeyDown);
    window.addEventListener('keyup',   _onKeyUp);

    /* Detect touch-capable device */
    _isMobile = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  },

  /**
   * Per-frame update — snapshot previous state for edge detection.
   */
  update() {
    /* copy current action state to prev (includes gamepad) */
    _prevAction = _touch.action || _keys[' '] || _keys['z'] || _gamepad.action || false;
    /* store previous keys */
    Object.keys(_keys).forEach(k => { _prevKeys[k] = _keys[k]; });
  },

  /**
   * Post-frame update — call AFTER game logic to finalise edges.
   * (Keeps action-pressed accurate for one frame only.)
   */
  lateUpdate() {
    /* intentionally empty — edge detection handled via prev snapshots */
  },

  /**
   * Get the current movement direction (supports 8-way).
   * @returns {number} DIR constant
   */
  direction() {
    const up    = !!_keys['ArrowUp']    || _touch.up    || _gamepad.up;
    const down  = !!_keys['ArrowDown']  || _touch.down  || _gamepad.down;
    const left  = !!_keys['ArrowLeft']  || _touch.left  || _gamepad.left;
    const right = !!_keys['ArrowRight'] || _touch.right || _gamepad.right;
    return _resolveDirection(up, down, left, right);
  },

  /**
   * True while the action button (Space / Z / touch-A) is held down.
   * @returns {boolean}
   */
  isActionDown() {
    return !!_keys[' '] || !!_keys['z'] || _touch.action || _gamepad.action;
  },

  /**
   * True only on the frame the action button was first pressed.
   * @returns {boolean}
   */
  isActionPressed() {
    const current = !!_keys[' '] || !!_keys['z'] || _touch.action || _gamepad.action;
    return current && !_prevAction;
  },

  /**
   * Clear all input state.
   */
  reset() {
    Object.keys(_keys).forEach(k => { _keys[k] = false; });
    Object.keys(_prevKeys).forEach(k => { _prevKeys[k] = false; });
    _touch.up = _touch.down = _touch.left = _touch.right = _touch.action = false;
    _gamepad.up = _gamepad.down = _gamepad.left = _gamepad.right = _gamepad.action = false;
    _gamepad.startPressed = false;
    _prevAction = false;
  },

  /**
   * Whether the device supports touch.
   * @returns {boolean}
   */
  isMobile() {
    return _isMobile;
  },

  /**
   * Set a virtual D-pad direction (called by touch UI).
   * @param {string} dir — 'up','down','left','right'
   * @param {boolean} state
   */
  setTouch(dir, state) {
    if (dir in _touch) {
      _touch[dir] = state;
    }
  },

  /**
   * Set the virtual action button (called by touch UI).
   * @param {boolean} state
   */
  setTouchAction(state) {
    _touch.action = state;
  },

  /**
   * Poll the gamepad. Call once per frame BEFORE game logic.
   */
  pollGamepad() {
    _pollGamepad();
  },

  /**
   * True only on the frame the gamepad Start button was pressed.
   * @returns {boolean}
   */
  isGamepadStartPressed() {
    return _gamepad.startPressed;
  },

  /**
   * Whether a gamepad is actively in use.
   * @returns {boolean}
   */
  isGamepadActive() {
    return _gamepad.connected;
  }
};

/**
 * input.js — Heart Girl's Kitchen
 * =================================
 * Unified keyboard + touch input handling.
 *
 * Desktop  : Arrow keys for movement, Space for action
 * Mobile   : Virtual D-pad + Action button (created in ui.js)
 *
 * Public API
 * ----------
 *   Input.init()              — attach event listeners
 *   Input.update()            — call once per frame; updates edge flags
 *   Input.direction()         — returns current DIR constant
 *   Input.isActionDown()      — true while action button held
 *   Input.isActionPressed()   — true only on the frame action was pressed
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
    /* copy current action state to prev */
    _prevAction = _touch.action || _keys[' '] || _keys['z'] || false;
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
    const up    = !!_keys['ArrowUp']    || _touch.up;
    const down  = !!_keys['ArrowDown']  || _touch.down;
    const left  = !!_keys['ArrowLeft']  || _touch.left;
    const right = !!_keys['ArrowRight'] || _touch.right;
    return _resolveDirection(up, down, left, right);
  },

  /**
   * True while the action button (Space / Z / touch-A) is held down.
   * @returns {boolean}
   */
  isActionDown() {
    return !!_keys[' '] || !!_keys['z'] || _touch.action;
  },

  /**
   * True only on the frame the action button was first pressed.
   * @returns {boolean}
   */
  isActionPressed() {
    const current = !!_keys[' '] || !!_keys['z'] || _touch.action;
    return current && !_prevAction;
  },

  /**
   * Clear all input state.
   */
  reset() {
    Object.keys(_keys).forEach(k => { _keys[k] = false; });
    Object.keys(_prevKeys).forEach(k => { _prevKeys[k] = false; });
    _touch.up = _touch.down = _touch.left = _touch.right = _touch.action = false;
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
  }
};

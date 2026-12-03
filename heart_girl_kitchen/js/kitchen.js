/**
 * kitchen.js — Heart Girl's Kitchen
 * ====================================
 * Manages the kitchen grid, station state (items on counters,
 * cooking progress, fires), and collision queries.
 *
 * Public API
 * ----------
 *   Kitchen.init(levelIndex)         — build kitchen from level data
 *   Kitchen.update(dt)               — tick cooking timers, fire logic
 *   Kitchen.getTile(col, row)        — raw tile type at grid position
 *   Kitchen.getStation(col, row)     — station state object (or null)
 *   Kitchen.isWalkable(col, row)     — can an entity occupy this cell?
 *   Kitchen.getIngredientType(c, r)  — which ingredient does a box hold?
 *   Kitchen.getStations()            — all station states (array)
 *   Kitchen.reset()                  — clear everything
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */

/** 2-D array [row][col] of tile types */
let _map = [];

/** Ingredient lookup: "col,row" → ITEM type */
let _ingredientMap = {};

/**
 * Station state objects keyed by "col,row".
 * Each station can hold one item (or a plate with items).
 * Additional properties depend on station type:
 *   - cuttingBoard: { item, chopProgress (0-3) }
 *   - stove:        { item, cookProgress (0–1), burning, fire }
 *   - sink:         { item, washProgress (0-3) }
 *   - counter/plate/serving: { item }
 */
let _stations = {};

/** List of active fires: { col, row, timer } */
let _fires = [];

/** Current level config reference */
let _levelCfg = null;

/* ---------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------- */

/** Create a station-state object for a tile type. */
function _createStationState(type) {
  const base = { item: null };
  switch (type) {
    case TILE.CUTTING_BOARD: return { ...base, chopProgress: 0 };
    case TILE.STOVE:         return { ...base, cookProgress: 0, burning: false, fire: false, cookDone: false };
    case TILE.SINK:          return { ...base, washProgress: 0 };
    case TILE.PLATE_STATION: return { ...base, hasPlates: true };
    default:                 return base;
  }
}

/** Key helper */
function _key(col, row) { return `${col},${row}`; }

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const Kitchen = {
  /**
   * Initialise the kitchen from a level definition.
   * @param {number} levelIndex — index into LEVELS array
   */
  init(levelIndex) {
    _levelCfg = LEVELS[levelIndex];
    _map = _levelCfg.map.map(row => [...row]);
    _ingredientMap = { ..._levelCfg.ingredients };
    _stations = {};
    _fires = [];

    /* Create station state for every interactive tile */
    for (let r = 0; r < _map.length; r++) {
      for (let c = 0; c < _map[r].length; c++) {
        const t = _map[r][c];
        if (t !== TILE.FLOOR && t !== TILE.WALL && t !== TILE.INGREDIENT_BOX) {
          _stations[_key(c, r)] = _createStationState(t);
        }
      }
    }
  },

  /**
   * Per-frame update: advance stove cooking timers, handle fire logic.
   * @param {number} dt — delta time in seconds
   */
  update(dt) {
    Object.keys(_stations).forEach(key => {
      const st   = _stations[key];
      const [c, r] = key.split(',').map(Number);
      const tile = _map[r][c];

      /* ---- Stove logic ---------------------------------------- */
      if (tile === TILE.STOVE && st.item && !st.fire) {
        if (!st.cookDone) {
          /* advance cooking */
          st.cookProgress += dt / CONFIG.COOK_TIME;
          if (st.cookProgress >= 1) {
            st.cookProgress = 1;
            st.cookDone = true;
            st.burnTimer = 0;
            SFX.play('cookDone');
          }
        } else if (!st.burning) {
          /* food is done — start burn countdown */
          st.burnTimer = (st.burnTimer || 0) + dt;
          if (st.burnTimer >= CONFIG.BURN_TIME * 0.6) {
            SFX.play('burnWarning');
          }
          if (st.burnTimer >= CONFIG.BURN_TIME) {
            st.burning = true;
          }
        } else {
          /* burning — might catch fire */
          st.burnTimer = (st.burnTimer || 0) + dt;
          if (st.burnTimer >= CONFIG.BURN_TIME + 3) {
            st.fire = true;
            st.item = null;
            _fires.push({ col: c, row: r, timer: 0 });
            SFX.play('fire');
          }
        }
      }
    });

    /* update fire timers */
    _fires.forEach(f => { f.timer += dt; });
  },

  /* ---- Grid queries ----------------------------------------- */

  /**
   * @param {number} col
   * @param {number} row
   * @returns {number} TILE constant
   */
  getTile(col, row) {
    if (row < 0 || row >= _map.length || col < 0 || col >= _map[0].length) return TILE.WALL;
    return _map[row][col];
  },

  /**
   * @param {number} col
   * @param {number} row
   * @returns {Object|null} station state
   */
  getStation(col, row) {
    return _stations[_key(col, row)] || null;
  },

  /**
   * Can an entity stand on this cell?
   * @param {number} col
   * @param {number} row
   * @returns {boolean}
   */
  isWalkable(col, row) {
    const t = Kitchen.getTile(col, row);
    return t === TILE.FLOOR;
  },

  /**
   * Which ingredient does an ingredient box at (col, row) dispense?
   * @param {number} col
   * @param {number} row
   * @returns {string|null} ITEM constant or null
   */
  getIngredientType(col, row) {
    return _ingredientMap[_key(col, row)] || null;
  },

  /**
   * @returns {Object} all station states keyed by "col,row"
   */
  getStations() {
    return _stations;
  },

  /**
   * @returns {Array} active fire objects
   */
  getFires() {
    return _fires;
  },

  /**
   * Extinguish a fire at the given position.
   * @param {number} col
   * @param {number} row
   * @returns {boolean} true if a fire was extinguished
   */
  extinguishFire(col, row) {
    const idx = _fires.findIndex(f => f.col === col && f.row === row);
    if (idx === -1) return false;
    _fires.splice(idx, 1);
    const st = _stations[_key(col, row)];
    if (st) {
      st.fire = false;
      st.burning = false;
      st.cookProgress = 0;
      st.cookDone = false;
      st.burnTimer = 0;
      st.item = null;
    }
    SFX.play('extinguish');
    return true;
  },

  /**
   * @returns {number[][]} the raw map array
   */
  getMap() {
    return _map;
  },

  /**
   * @returns {Object} ingredient map
   */
  getIngredientMap() {
    return _ingredientMap;
  },

  /**
   * @returns {Object|null} current level config
   */
  getLevelConfig() {
    return _levelCfg;
  },

  /**
   * Has any fire at a given position?
   * @param {number} col
   * @param {number} row
   * @returns {boolean}
   */
  hasFireAt(col, row) {
    return _fires.some(f => f.col === col && f.row === row);
  },

  /**
   * Clear all state.
   */
  reset() {
    _map = [];
    _ingredientMap = {};
    _stations = {};
    _fires = [];
    _levelCfg = null;
  }
};

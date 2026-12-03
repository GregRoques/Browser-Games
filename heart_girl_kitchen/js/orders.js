/**
 * orders.js — Heart Girl's Kitchen
 * ===================================
 * Manages the queue of customer orders.
 * Orders spawn periodically, each with its own countdown timer.
 * When a plate is served, the best-matching order is fulfilled.
 *
 * Public API
 * ----------
 *   OrderManager.init(levelIndex)        — set up for a level
 *   OrderManager.update(dt)              — tick timers, spawn orders
 *   OrderManager.tryServe(plate)         — check plate vs active orders
 *   OrderManager.getOrders()             — current order list
 *   OrderManager.getCompletedCount()     — orders served this level
 *   OrderManager.getExpiredCount()       — orders that timed out
 *   OrderManager.reset()                 — clear all
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */

/** Active orders: { recipeId, recipe, timeLeft, timeTotal } */
let _orders     = [];

/** Counters */
let _completed  = 0;
let _expired    = 0;

/** Timing */
let _spawnTimer = 0;
let _spawnInterval = 10;
let _maxOrders  = 3;

/** Available recipe pool for current level */
let _recipePool = [];

/** Callback for scoring (set by Game) */
let _onExpire   = null;

/* ---------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------- */

/**
 * Find a recipe definition by its id.
 * @param {string} id
 * @returns {Object|undefined}
 */
function _findRecipe(id) {
  return RECIPES.find(r => r.id === id);
}

/**
 * Pick a random recipe from the pool.
 * @returns {Object} recipe definition
 */
function _randomRecipe() {
  const idx = Math.floor(Math.random() * _recipePool.length);
  return _recipePool[idx];
}

/**
 * Create a new order object.
 * @param {Object} recipe — recipe definition from RECIPES
 * @returns {Object}
 */
function _createOrder(recipe) {
  return {
    id:         Math.random().toString(36).substring(2, 8),
    recipeId:   recipe.id,
    recipe:     recipe,
    timeLeft:   recipe.timeLimit,
    timeTotal:  recipe.timeLimit,
    fulfilled:  false
  };
}

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const OrderManager = {
  /**
   * Set up orders for a level.
   * @param {number} levelIndex
   */
  init(levelIndex) {
    const level = LEVELS[levelIndex];
    _orders     = [];
    _completed  = 0;
    _expired    = 0;
    _spawnTimer = 0;
    _spawnInterval = level.orderInterval;
    _maxOrders     = level.maxOrders;
    _recipePool    = level.recipes.map(id => _findRecipe(id)).filter(Boolean);

    /* Spawn first order immediately */
    if (_recipePool.length > 0) {
      _orders.push(_createOrder(_randomRecipe()));
    }
  },

  /**
   * Per-frame update.
   * @param {number} dt — seconds
   * @param {Object} gameState — { score, ... }
   */
  update(dt, gameState) {
    /* ---- Spawn new orders ----------------------------------- */
    _spawnTimer += dt;
    if (_spawnTimer >= _spawnInterval && _orders.length < _maxOrders) {
      _orders.push(_createOrder(_randomRecipe()));
      _spawnTimer = 0;
    }

    /* ---- Tick existing order timers ------------------------- */
    for (let i = _orders.length - 1; i >= 0; i--) {
      _orders[i].timeLeft -= dt;
      if (_orders[i].timeLeft <= 0) {
        /* order expired */
        _orders.splice(i, 1);
        _expired++;
        if (gameState) {
          gameState.score = Math.max(0, gameState.score + CONFIG.ORDER_EXPIRE_PENALTY);
        }
        SFX.play('orderExpired');
      }
    }
  },

  /**
   * Try to serve a plate. Checks if its contents match any active order.
   * @param {Object} plate — { type:'plate', contents:[], recipeId, cooked }
   * @returns {{ success: boolean, points: number }}
   */
  tryServe(plate) {
    if (!plate || !plate.recipeId) {
      return { success: false, points: 0 };
    }

    /* find the matching order */
    const idx = _orders.findIndex(o => o.recipeId === plate.recipeId);
    if (idx === -1) {
      return { success: false, points: 0 };
    }

    /* check if recipe needs cooking and food is cooked */
    const recipe = plate.recipe || _findRecipe(plate.recipeId);
    if (recipe && recipe.needsCooking && !plate.cooked) {
      return { success: false, points: 0 };
    }

    /* success! */
    const order = _orders[idx];
    _orders.splice(idx, 1);
    _completed++;

    /* bonus points for quick delivery */
    const timeRatio = order.timeLeft / order.timeTotal;
    const bonus     = Math.floor(timeRatio * 50);
    const points    = (recipe ? recipe.points : 100) + bonus;

    return { success: true, points };
  },

  /**
   * @returns {Array} current active orders
   */
  getOrders() {
    return _orders;
  },

  /**
   * @returns {number}
   */
  getCompletedCount() {
    return _completed;
  },

  /**
   * @returns {number}
   */
  getExpiredCount() {
    return _expired;
  },

  /**
   * Clear all state.
   */
  reset() {
    _orders    = [];
    _completed = 0;
    _expired   = 0;
    _spawnTimer = 0;
  }
};

/**
 * game.js — Heart Girl's Kitchen
 * =================================
 * Top-level game controller.
 * Owns the state machine, the main loop, and orchestrates
 * every other module (kitchen, entities, orders, renderer, UI).
 *
 * Public API
 * ----------
 *   Game.init()   — boot everything up (call on DOMContentLoaded)
 */

/* ---------------------------------------------------------------
   STATE
   --------------------------------------------------------------- */

/** Current game state (GAME_STATES value) */
let _state = GAME_STATES.TITLE;

/** Selected character ID */
let _selectedChar = null;

/** Current level index (0-based) */
let _currentLevel = 0;

/** Player entity */
let _player = null;

/** NPC entity */
let _npc = null;

/** Shared mutable game state passed to sub-systems */
let _gameState = {
  score: 0,
  timeLeft: 0,
  dirtyDishTimer: 0
};

/** requestAnimationFrame ID */
let _rafId = null;

/** Previous timestamp for delta-time */
let _lastTime = 0;

/* ---------------------------------------------------------------
   DIRTY DISH SPAWNING
   --------------------------------------------------------------- */

/**
 * Periodically spawn dirty dishes at the serving window
 * after orders are completed.
 * @param {number} dt
 */
function _updateDirtyDishes(dt) {
  if (_gameState.dirtyDishTimer > 0) {
    _gameState.dirtyDishTimer -= dt;
    if (_gameState.dirtyDishTimer <= 0) {
      _gameState.dirtyDishTimer = 0;
      /* find an empty serving window station to put a dirty dish */
      const stations = Kitchen.getStations();
      for (const key of Object.keys(stations)) {
        const [c, r] = key.split(',').map(Number);
        if (Kitchen.getTile(c, r) === TILE.SERVING_WINDOW && stations[key].item === null) {
          stations[key].item = ITEM.DIRTY_PLATE;
          break;
        }
      }
    }
  }
}

/* ---------------------------------------------------------------
   STATE TRANSITIONS
   --------------------------------------------------------------- */

/** Show the title screen. */
function _goTitle() {
  _state = GAME_STATES.TITLE;
  _currentLevel = 0;
  _gameState.score = 0;
  UI.hideMobileControls();
  UI.showTitle(() => _goCharacterSelect());
}

/** Show character select screen. */
function _goCharacterSelect() {
  _state = GAME_STATES.CHARACTER_SELECT;
  UI.showCharacterSelect((charId) => {
    _selectedChar = charId;
    _goLevelIntro();
  });
}

/** Show level intro splash, then start the level. */
function _goLevelIntro() {
  _state = GAME_STATES.LEVEL_INTRO;
  UI.showLevelIntro(_currentLevel, () => _startLevel());
}

/** Initialise and start gameplay for the current level. */
function _startLevel() {
  _state = GAME_STATES.PLAYING;
  UI.hideAll();

  const levelCfg = LEVELS[_currentLevel];

  /* Reset systems */
  Kitchen.init(_currentLevel);
  OrderManager.init(_currentLevel);
  Input.reset();

  /* Create entities */
  _player = createPlayer(_selectedChar, levelCfg.playerStart.col, levelCfg.playerStart.row);

  /* NPC partner */
  const charDef = CHARACTERS.find(c => c.id === _selectedChar);
  const npcId   = charDef ? charDef.npcPartner : CHARACTERS[0].id;
  _npc = createNPC(npcId, levelCfg.npcStart.col, levelCfg.npcStart.row);

  /* Game state */
  _gameState.timeLeft       = levelCfg.timeLimit;
  _gameState.dirtyDishTimer = 0;
  /* preserve cumulative score across levels */

  /* Mobile controls */
  if (Input.isMobile()) {
    UI.showMobileControls();
  }
}

/** Transition to level-complete screen. */
function _goLevelComplete() {
  _state = GAME_STATES.LEVEL_COMPLETE;
  UI.hideMobileControls();
  SFX.play('levelComplete');

  const levelCfg   = LEVELS[_currentLevel];
  const thresholds = levelCfg.starThresholds;
  let stars = 0;
  if (_gameState.score >= thresholds[0]) stars = 1;
  if (_gameState.score >= thresholds[1]) stars = 2;
  if (_gameState.score >= thresholds[2]) stars = 3;

  const hasNext = _currentLevel < LEVELS.length - 1;

  UI.showLevelComplete(_gameState.score, stars, hasNext,
    /* onNext */
    () => {
      _currentLevel++;
      _goLevelIntro();
    },
    /* onMenu */
    () => {
      _goTitle();
    }
  );
}

/** Transition to game-over screen. */
function _goGameOver() {
  _state = GAME_STATES.GAME_OVER;
  UI.hideMobileControls();
  SFX.play('gameOver');

  const levelCfg = LEVELS[_currentLevel];
  const completed = OrderManager.getCompletedCount();
  const reason = (completed < levelCfg.minOrders)
    ? `Not enough orders! (${completed}/${levelCfg.minOrders})`
    : null;

  UI.showGameOver(_gameState.score, _currentLevel,
    /* onContinue (retry) */
    () => {
      _gameState.score = Math.max(0, _gameState.score - 100);
      _goLevelIntro();
    },
    /* onMenu */
    () => {
      _goTitle();
    },
    reason
  );
}

/* ---------------------------------------------------------------
   PAUSE
   --------------------------------------------------------------- */

function _togglePause() {
  if (_state === GAME_STATES.PLAYING) {
    _state = GAME_STATES.PAUSED;
    UI.showPause(
      /* resume */ () => { _state = GAME_STATES.PLAYING; UI.hideAll(); },
      /* quit */   () => { _goTitle(); }
    );
  }
}

/* ---------------------------------------------------------------
   MAIN LOOP
   --------------------------------------------------------------- */

/**
 * Single frame tick.
 * @param {DOMHighResTimeStamp} timestamp
 */
function _gameLoop(timestamp) {
  _rafId = requestAnimationFrame(_gameLoop);

  /* delta time in seconds, capped to prevent spiral of death */
  const dt = Math.min((timestamp - _lastTime) / 1000, 0.1);
  _lastTime = timestamp;

  /* Poll gamepad every frame */
  Input.pollGamepad();

  /* Gamepad Start → pause / unpause */
  if (Input.isGamepadStartPressed()) {
    if (_state === GAME_STATES.PLAYING) {
      _togglePause();
    } else if (_state === GAME_STATES.PAUSED) {
      _state = GAME_STATES.PLAYING;
      UI.hideAll();
    }
  }

  /* ---- Only update gameplay in PLAYING state ---------------- */
  if (_state === GAME_STATES.PLAYING) {
    /* input */
    const prevAction = Input.isActionDown();
    /* (Input.update captures prevAction internally) */

    /* countdown */
    _gameState.timeLeft -= dt;
    if (_gameState.timeLeft <= 0) {
      _gameState.timeLeft = 0;
      const levelCfg = LEVELS[_currentLevel];
      if (OrderManager.getCompletedCount() >= levelCfg.minOrders) {
        _goLevelComplete();
      } else {
        _goGameOver();
      }
      return;
    }

    /* entities */
    updatePlayer(_player, dt, _gameState);
    updateNPC(_npc, dt, _player, _gameState);

    /* kitchen (stove timers, fires) */
    Kitchen.update(dt);

    /* orders */
    OrderManager.update(dt, _gameState);

    /* dirty dishes */
    _updateDirtyDishes(dt);

    /* update input edge detection */
    Input.update();

    /* ---- Render ---------------------------------------------- */
    Renderer.clear();
    Renderer.drawKitchen();
    Renderer.drawStationItems();
    Renderer.drawProgressBars();
    Renderer.drawFireEffects(dt);
    Renderer.drawEntity(_npc);
    Renderer.drawEntity(_player);
    Renderer.drawHUD(OrderManager.getOrders(), _gameState.timeLeft, _gameState.score, _currentLevel, OrderManager.getCompletedCount(), LEVELS[_currentLevel].minOrders);
  }
}

/* ---------------------------------------------------------------
   KEYBOARD SHORTCUTS (pause, etc.)
   --------------------------------------------------------------- */

function _onGlobalKey(e) {
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (_state === GAME_STATES.PLAYING || _state === GAME_STATES.PAUSED) {
      _togglePause();
    }
  }
}

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const Game = {
  /**
   * Boot up the game.  Call once after DOM is ready.
   */
  init() {
    /* Initialise canvas */
    const canvas = document.getElementById('game-canvas');
    canvas.width  = CONFIG.CANVAS_W;
    canvas.height = CONFIG.CANVAS_H;
    Renderer.init(canvas);

    /* Build sprite cache */
    Sprites.init();

    /* Input */
    Input.init();

    /* UI */
    UI.init();
    if (Input.isMobile()) {
      UI.initMobileControls();
    }

    /* Global key listener (pause) */
    window.addEventListener('keydown', _onGlobalKey);

    /* Start on title */
    _goTitle();

    /* Kick off the loop */
    _lastTime = performance.now();
    _rafId    = requestAnimationFrame(_gameLoop);
  }
};

/* ---------------------------------------------------------------
   BOOTSTRAP — wait for DOM, then init
   --------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  Game.init();
});

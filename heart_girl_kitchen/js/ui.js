/**
 * ui.js — Heart Girl's Kitchen
 * ===============================
 * Manages HTML overlay screens: title, character select,
 * level intro, level complete, game over, and mobile touch controls.
 *
 * All overlays sit on top of the game canvas and use Bootstrap classes.
 *
 * Public API
 * ----------
 *   UI.init()                      — cache DOM references
 *   UI.showTitle()                 — show title screen
 *   UI.showCharacterSelect(cb)     — show character picker
 *   UI.showLevelIntro(idx, cb)     — flash level name, then callback
 *   UI.showLevelComplete(score, stars, hasNext, cbNext, cbMenu)
 *   UI.showGameOver(score, cbContinue, cbMenu)
 *   UI.showPause(cbResume, cbQuit)
 *   UI.hideAll()                   — hide every overlay
 *   UI.initMobileControls()        — create D-pad + action button
 *   UI.showMobileControls()
 *   UI.hideMobileControls()
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */

/** Cached DOM references (populated in init) */
const _el = {};

/* ---------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------- */

/**
 * Create a DOM element with optional classes and content.
 * @param {string} tag
 * @param {string} [classes] — space-separated Bootstrap/custom classes
 * @param {string} [html]   — innerHTML
 * @returns {HTMLElement}
 */
function _make(tag, classes = '', html = '') {
  const el = document.createElement(tag);
  if (classes) el.className = classes;
  if (html)    el.innerHTML = html;
  return el;
}

/**
 * Remove all children from an element.
 * @param {HTMLElement} el
 */
function _empty(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/**
 * Draw a character preview on a small canvas (for select screen).
 * @param {string} charId
 * @returns {HTMLCanvasElement}
 */
function _charPreviewCanvas(charId) {
  const canvas = document.createElement('canvas');
  canvas.width  = 96;
  canvas.height = 96;
  canvas.className = 'char-preview-canvas';
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const sprite = Sprites.getCharFrame(charId, 0, 0);
  if (sprite) {
    ctx.drawImage(sprite, 0, 0, 32, 32, 0, 0, 96, 96);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   RECIPE-CARD HELPERS
   --------------------------------------------------------------- */

/**
 * Map an ITEM constant to a human-readable display name.
 * @param {string} itemId — an ITEM constant value
 * @returns {string}
 */
function _itemDisplayName(itemId) {
  const map = {
    [ITEM.BREAD]:           'Bread',
    [ITEM.PEANUT_BUTTER]:   'Peanut Butter',
    [ITEM.JELLY]:           'Jelly',
    [ITEM.CHEESE]:          'Cheese',
    [ITEM.APPLE]:           'Apple',
    [ITEM.BANANA]:          'Banana',
    [ITEM.LEMON]:           'Lemon',
    [ITEM.SUGAR]:           'Sugar',
    [ITEM.LETTUCE]:         'Lettuce',
    [ITEM.TOMATO]:          'Tomato',
    [ITEM.CHOPPED_APPLE]:   'Chopped Apple',
    [ITEM.CHOPPED_BANANA]:  'Chopped Banana',
    [ITEM.CHOPPED_LEMON]:   'Chopped Lemon',
    [ITEM.CHOPPED_LETTUCE]: 'Chopped Lettuce',
    [ITEM.CHOPPED_TOMATO]:  'Chopped Tomato',
    [ITEM.PLATE]:           'Plate',
    [ITEM.CUP]:             'Cup',
    [ITEM.DIRTY_PLATE]:     'Dirty Plate',
    [ITEM.EXTINGUISHER]:    'Extinguisher'
  };
  return map[itemId] || itemId;
}

/**
 * Given a chopped item ID, return the base ingredient it comes from.
 * Uses ITEM_META reverse lookup (find entry whose choppedResult matches).
 * @param {string} choppedItemId
 * @returns {string|null} base item ID or null
 */
function _getBaseIngredient(choppedItemId) {
  for (const [baseId, meta] of Object.entries(ITEM_META)) {
    if (meta.choppedResult === choppedItemId) return baseId;
  }
  return null;
}

/**
 * Returns true if the given item ID is a chopped variant.
 * @param {string} itemId
 * @returns {boolean}
 */
function _isChoppedItem(itemId) {
  return _getBaseIngredient(itemId) !== null;
}

/**
 * Create a small canvas element that renders a sprite from the cache.
 * @param {string} spriteKey — Sprites.get() key (e.g. 'item_bread', 'tile_3')
 * @param {number} [displaySize=20] — rendered pixel size (square)
 * @returns {HTMLCanvasElement}
 */
function _spriteIcon(spriteKey, displaySize = 20) {
  const canvas = document.createElement('canvas');
  canvas.width  = displaySize;
  canvas.height = displaySize;
  canvas.style.cssText = `display:inline-block;vertical-align:middle;image-rendering:pixelated;margin:0 2px;`;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const sprite = Sprites.get(spriteKey);
  if (sprite) {
    ctx.drawImage(sprite, 0, 0, sprite.width, sprite.height, 0, 0, displaySize, displaySize);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const UI = {
  /**
   * Cache DOM element references and create overlay container.
   */
  init() {
    _el.overlay = document.getElementById('overlay');
    _el.mobileControls = document.getElementById('mobile-controls');

    if (!_el.overlay) {
      const ov = _make('div', 'game-overlay');
      ov.id = 'overlay';
      document.getElementById('game-container').appendChild(ov);
      _el.overlay = ov;
    }
  },

  /* ---- TITLE SCREEN ----------------------------------------- */

  /**
   * Show the main title screen.
   * @param {Function} onStart — called when player presses Start
   */
  showTitle(onStart) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';

    /* title graphic */
    const title = _make('div', 'title-text text-center mb-3',
      '<span class="title-heart">&hearts;</span> Heart Girl\'s<br>Kitchen <span class="title-heart">&hearts;</span>');
    _el.overlay.appendChild(title);

    /* subtitle */
    const sub = _make('p', 'subtitle-text text-center mb-4', 'Serving Fresh Adventure 24/7');
    _el.overlay.appendChild(sub);

    /* start button */
    const btn = _make('button', 'btn btn-nes btn-lg px-4 py-2', 'PRESS START');
    btn.addEventListener('click', () => {
      SFX.init();
      SFX.play('select');
      onStart();
    });
    _el.overlay.appendChild(btn);

    /* also listen for Space / Enter */
    const _startHandler = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        window.removeEventListener('keydown', _startHandler);
        SFX.init();
        SFX.play('select');
        onStart();
      }
    };
    window.addEventListener('keydown', _startHandler);

    /* controls hint */
    const hint = _make('p', 'hint-text text-center mt-4',
      'Arrows: Move &nbsp; Space: Action');
    _el.overlay.appendChild(hint);
  },

  /* ---- CHARACTER SELECT ------------------------------------- */

  /**
   * Show the character selection screen.
   * @param {Function} onSelect — called with selected charId
   */
  showCharacterSelect(onSelect) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';

    const heading = _make('h2', 'select-heading text-center mb-3', 'Choose Your Chef!');
    _el.overlay.appendChild(heading);

    const grid = _make('div', 'char-select-grid d-flex flex-wrap justify-content-center gap-3');

    CHARACTERS.forEach(ch => {
      const card = _make('div', 'char-card text-center p-3');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `Select ${ch.name}`);

      /* character preview */
      const preview = _charPreviewCanvas(ch.id);
      card.appendChild(preview);

      /* name */
      const name = _make('div', 'char-name mt-1', ch.name);
      card.appendChild(name);

      /* description */
      const desc = _make('div', 'char-desc', ch.description);
      card.appendChild(desc);

      /* click handler */
      card.addEventListener('click', () => {
        SFX.play('select');
        onSelect(ch.id);
      });

      grid.appendChild(card);
    });

    _el.overlay.appendChild(grid);
  },

  /* ---- LEVEL INTRO ------------------------------------------ */

  /**
   * Level intro screen with recipe cards showing ingredients with icons.
   * Player must click START (or press Space/Enter) to begin.
   * @param {number} levelIdx
   * @param {Function} onReady — called when player clicks START
   */
  showLevelIntro(levelIdx, onReady) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';
    _el.overlay.style.overflowY = 'auto';

    const level = LEVELS[levelIdx];

    /* ---- Title ---- */
    const title = _make('h2', 'level-title text-center',
      `Level ${levelIdx + 1} &mdash; ${level.name}`);
    _el.overlay.appendChild(title);

    /* ---- Minimum orders requirement ---- */
    const minInfo = _make('p', 'inst-line text-center mt-1',
      `Complete at least <strong>${level.minOrders}</strong> orders to pass!`);
    _el.overlay.appendChild(minInfo);

    /* ---- Recipe cards ---- */
    const cardRow = _make('div', 'd-flex flex-wrap justify-content-center gap-2 mt-2');
    cardRow.style.cssText = 'max-width:500px;width:100%;';

    level.recipes.forEach(recipeId => {
      const recipe = RECIPES.find(r => r.id === recipeId);
      if (!recipe) return;

      const card = _make('div', '');
      card.style.cssText = 'background:#2a2a3e;border:2px solid #444466;border-radius:8px;padding:10px 12px;min-width:130px;max-width:220px;flex:1 1 130px;';

      /* recipe name */
      const rName = _make('div', '', `<strong style="color:#F8D800;font-size:12px;">${recipe.name}</strong>`);
      card.appendChild(rName);

      /* dish sprite (larger) */
      const dishCanvas = document.createElement('canvas');
      dishCanvas.width = 40;
      dishCanvas.height = 40;
      dishCanvas.style.cssText = 'display:block;margin:4px auto;image-rendering:pixelated;';
      const dctx = dishCanvas.getContext('2d');
      dctx.imageSmoothingEnabled = false;
      const dishSprite = Sprites.get('dish_' + recipe.id);
      if (dishSprite) {
        dctx.drawImage(dishSprite, 0, 0, dishSprite.width, dishSprite.height, 0, 0, 40, 40);
      }
      card.appendChild(dishCanvas);

      /* ingredient list */
      const list = _make('div', '');
      list.style.cssText = 'margin:4px 0 0 0;font-size:10px;color:#FCFCFC;';

      recipe.ingredients.forEach(ing => {
        const row = _make('div', '');
        row.style.cssText = 'display:flex;align-items:center;margin-bottom:3px;gap:3px;';

        if (_isChoppedItem(ing)) {
          /* Chopped item: show base icon + name "=" base icon + cutting board icon + "Chop" */
          const baseId = _getBaseIngredient(ing);
          row.appendChild(_spriteIcon('item_' + baseId, 18));
          const lbl = _make('span', '', `${_itemDisplayName(baseId)} + `);
          row.appendChild(lbl);
          row.appendChild(_spriteIcon('tile_' + TILE.CUTTING_BOARD, 18));
          const chopLbl = _make('span', '', '');
          chopLbl.style.color = '#00A844';
          chopLbl.textContent = 'Chop';
          row.appendChild(chopLbl);
        } else {
          /* Plain item: show item icon + name */
          row.appendChild(_spriteIcon('item_' + ing, 18));
          const lbl = _make('span', '', _itemDisplayName(ing));
          row.appendChild(lbl);
        }

        list.appendChild(row);
      });

      /* Cooking step */
      if (recipe.needsCooking) {
        const cookRow = _make('div', '');
        cookRow.style.cssText = 'display:flex;align-items:center;margin-top:4px;gap:3px;color:#FC9838;font-size:10px;';
        cookRow.appendChild(_spriteIcon('tile_' + TILE.STOVE, 18));
        const cookLbl = _make('span', '', 'Then Cook on Stove');
        cookRow.appendChild(cookLbl);
        list.appendChild(cookRow);
      }

      card.appendChild(list);
      cardRow.appendChild(card);
    });

    _el.overlay.appendChild(cardRow);

    /* ---- Tips section ---- */
    const tipsBox = _make('div', 'text-center mt-2');
    tipsBox.style.cssText = 'font-size:9px;color:#BCBCBC;max-width:460px;line-height:1.6;';

    const tipLines = [];

    /* Trash */
    tipLines.push('Trash Can: discard unwanted items');

    /* Fires — only relevant if the level has fire chance */
    if (level.fireChance > 0) {
      tipLines.push('Food left on the stove too long will burn and start a fire! Use the extinguisher to put it out.');
    }

    /* Dirty dishes */
    tipLines.push('Dirty dishes come back after serving — bring them to the sink and press Space to wash.');

    tipsBox.innerHTML = tipLines.join('<br>');
    _el.overlay.appendChild(tipsBox);

    /* ---- Controls (separate line) ---- */
    const controls = _make('div', 'text-center mt-1');
    controls.style.cssText = 'font-size:9px;color:#7C7C7C;';
    controls.innerHTML = 'Arrows = Move &nbsp;&nbsp; Space = Action &nbsp;&nbsp; Esc = Pause';
    _el.overlay.appendChild(controls);

    /* ---- START button ---- */
    let started = false;
    const doStart = () => {
      if (started) return;
      started = true;
      window.removeEventListener('keydown', _startKeyHandler);
      SFX.play('select');
      _el.overlay.style.overflowY = '';
      onReady();
    };

    const btn = _make('button', 'btn btn-nes px-4 py-2 mt-2', 'START');
    btn.addEventListener('click', doStart);
    _el.overlay.appendChild(btn);

    /* Space / Enter to start */
    const _startKeyHandler = (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        doStart();
      }
    };
    window.addEventListener('keydown', _startKeyHandler);
  },

  /* ---- LEVEL COMPLETE --------------------------------------- */

  /**
   * Level complete screen with star rating.
   * @param {number} score
   * @param {number} stars     — 0-3
   * @param {boolean} hasNext  — is there a next level?
   * @param {Function} onNext  — continue to next level
   * @param {Function} onMenu  — return to title
   */
  showLevelComplete(score, stars, hasNext, onNext, onMenu) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';

    const heading = _make('h2', 'complete-heading text-center mb-2', 'Level Complete!');
    _el.overlay.appendChild(heading);

    /* stars */
    const starRow = _make('div', 'star-row d-flex justify-content-center gap-2 my-2');
    for (let i = 0; i < 3; i++) {
      const starCanvas = document.createElement('canvas');
      starCanvas.width  = 32;
      starCanvas.height = 32;
      starCanvas.className = 'star-canvas';
      const sctx = starCanvas.getContext('2d');
      sctx.imageSmoothingEnabled = false;
      const sprite = Sprites.get(i < stars ? 'star_filled' : 'star_empty');
      if (sprite) sctx.drawImage(sprite, 0, 0, 16, 16, 0, 0, 32, 32);
      starRow.appendChild(starCanvas);
    }
    _el.overlay.appendChild(starRow);

    /* score */
    const scoreEl = _make('p', 'score-display text-center my-2', `Score: ${score}`);
    _el.overlay.appendChild(scoreEl);

    /* buttons */
    const btnRow = _make('div', 'd-flex gap-3 mt-3');

    if (hasNext) {
      const nextBtn = _make('button', 'btn btn-nes px-3 py-2', 'Next Level');
      nextBtn.addEventListener('click', () => {
        SFX.play('select');
        onNext();
      });
      btnRow.appendChild(nextBtn);
    }

    const menuBtn = _make('button', 'btn btn-nes-alt px-3 py-2', 'Main Menu');
    menuBtn.addEventListener('click', () => {
      SFX.play('select');
      onMenu();
    });
    btnRow.appendChild(menuBtn);

    _el.overlay.appendChild(btnRow);
  },

  /* ---- GAME OVER -------------------------------------------- */

  /**
   * Game over screen.
   * @param {number} score
   * @param {number} levelIdx
   * @param {Function} onContinue — retry level
   * @param {Function} onMenu     — return to title
   * @param {string} [reason]     — optional reason message
   */
  showGameOver(score, levelIdx, onContinue, onMenu, reason) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';

    const heading = _make('h2', 'gameover-heading text-center mb-2', 'Time\'s Up!');
    _el.overlay.appendChild(heading);

    if (reason) {
      const reasonEl = _make('p', 'inst-line text-center mb-1', reason);
      _el.overlay.appendChild(reasonEl);
    }

    const scoreEl = _make('p', 'score-display text-center my-2', `Score: ${score}`);
    _el.overlay.appendChild(scoreEl);

    const btnRow = _make('div', 'd-flex gap-3 mt-3');

    const retryBtn = _make('button', 'btn btn-nes px-3 py-2', 'Try Again');
    retryBtn.addEventListener('click', () => {
      SFX.play('select');
      onContinue();
    });
    btnRow.appendChild(retryBtn);

    const menuBtn = _make('button', 'btn btn-nes-alt px-3 py-2', 'Main Menu');
    menuBtn.addEventListener('click', () => {
      SFX.play('select');
      onMenu();
    });
    btnRow.appendChild(menuBtn);

    _el.overlay.appendChild(btnRow);
  },

  /* ---- PAUSE ------------------------------------------------ */

  showPause(onResume, onQuit) {
    _empty(_el.overlay);
    _el.overlay.classList.remove('d-none');
    _el.overlay.className = 'game-overlay d-flex flex-column align-items-center justify-content-center';

    const heading = _make('h2', 'pause-heading text-center mb-3', 'Paused');
    _el.overlay.appendChild(heading);

    const btnRow = _make('div', 'd-flex gap-3');

    const resumeBtn = _make('button', 'btn btn-nes px-3 py-2', 'Resume');
    resumeBtn.addEventListener('click', () => {
      SFX.play('select');
      onResume();
    });
    btnRow.appendChild(resumeBtn);

    const quitBtn = _make('button', 'btn btn-nes-alt px-3 py-2', 'Quit');
    quitBtn.addEventListener('click', () => {
      SFX.play('select');
      onQuit();
    });
    btnRow.appendChild(quitBtn);

    _el.overlay.appendChild(btnRow);
  },

  /* ---- HIDE ------------------------------------------------- */

  hideAll() {
    if (_el.overlay) {
      _el.overlay.classList.add('d-none');
      _empty(_el.overlay);
    }
  },

  /* ---- MOBILE CONTROLS -------------------------------------- */

  /**
   * Build the virtual D-pad and action button.
   * Attaches touch event listeners that feed into Input.
   */
  initMobileControls() {
    if (!_el.mobileControls) {
      const mc = _make('div', 'mobile-controls-wrapper');
      mc.id = 'mobile-controls';
      document.getElementById('game-container').appendChild(mc);
      _el.mobileControls = mc;
    }
    _empty(_el.mobileControls);

    /* ---- D-pad ---------------------------------------------- */
    const dpad = _make('div', 'dpad');

    const dirs = [
      { dir: 'up',    label: '&#9650;', cls: 'dpad-up' },
      { dir: 'left',  label: '&#9664;', cls: 'dpad-left' },
      { dir: 'right', label: '&#9654;', cls: 'dpad-right' },
      { dir: 'down',  label: '&#9660;', cls: 'dpad-down' }
    ];

    dirs.forEach(d => {
      const btn = _make('button', `dpad-btn ${d.cls}`, d.label);
      btn.setAttribute('aria-label', d.dir);
      dpad.appendChild(btn);
    });

    /* centre of dpad (decorative) */
    const centre = _make('div', 'dpad-centre');
    dpad.appendChild(centre);

    /* ---- 8-way angle-based touch handling on entire dpad ---- */
    let activeDpadTouchId = null;

    function resetDpad() {
      Input.setTouch('up', false);
      Input.setTouch('down', false);
      Input.setTouch('left', false);
      Input.setTouch('right', false);
    }

    function handleDpadTouch(touch) {
      const rect = dpad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = touch.clientX - cx;
      const dy = touch.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxDist = rect.width / 2;

      resetDpad();

      if (dist < maxDist * 0.15 || dist > maxDist * 1.5) return;

      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      if (angle > -22.5 && angle <= 22.5)        { Input.setTouch('right', true); }
      else if (angle > 22.5 && angle <= 67.5)     { Input.setTouch('right', true); Input.setTouch('down', true); }
      else if (angle > 67.5 && angle <= 112.5)    { Input.setTouch('down', true); }
      else if (angle > 112.5 && angle <= 157.5)   { Input.setTouch('left', true); Input.setTouch('down', true); }
      else if (angle > 157.5 || angle <= -157.5)  { Input.setTouch('left', true); }
      else if (angle > -157.5 && angle <= -112.5) { Input.setTouch('left', true); Input.setTouch('up', true); }
      else if (angle > -112.5 && angle <= -67.5)  { Input.setTouch('up', true); }
      else if (angle > -67.5 && angle <= -22.5)   { Input.setTouch('right', true); Input.setTouch('up', true); }
    }

    dpad.addEventListener('touchstart', (e) => {
      e.preventDefault();
      if (activeDpadTouchId === null) {
        const touch = e.changedTouches[0];
        activeDpadTouchId = touch.identifier;
        handleDpadTouch(touch);
      }
    }, { passive: false });

    dpad.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeDpadTouchId) {
          handleDpadTouch(e.changedTouches[i]);
          break;
        }
      }
    }, { passive: false });

    dpad.addEventListener('touchend', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeDpadTouchId) {
          activeDpadTouchId = null;
          resetDpad();
          break;
        }
      }
    }, { passive: false });

    dpad.addEventListener('touchcancel', (e) => {
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === activeDpadTouchId) {
          activeDpadTouchId = null;
          resetDpad();
          break;
        }
      }
    }, { passive: false });

    _el.mobileControls.appendChild(dpad);

    /* ---- Action button -------------------------------------- */
    const actionBtn = _make('button', 'action-btn', 'A');
    actionBtn.setAttribute('aria-label', 'Action button');
    actionBtn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      Input.setTouchAction(true);
    });
    actionBtn.addEventListener('touchend', (e) => {
      e.preventDefault();
      Input.setTouchAction(false);
    });
    actionBtn.addEventListener('touchcancel', () => {
      Input.setTouchAction(false);
    });

    _el.mobileControls.appendChild(actionBtn);
  },

  showMobileControls() {
    if (_el.mobileControls) _el.mobileControls.classList.remove('d-none');
  },

  hideMobileControls() {
    if (_el.mobileControls) _el.mobileControls.classList.add('d-none');
  }
};

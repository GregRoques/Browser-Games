/**
 * renderer.js — Heart Girl's Kitchen
 * =====================================
 * All canvas drawing logic, updated for 32px SNES-style tiles.
 * Renders the kitchen grid, entities, items, HUD, and effects.
 *
 * Public API
 * ----------
 *   Renderer.init(canvas)                — bind to canvas element
 *   Renderer.clear()                     — clear the frame
 *   Renderer.drawKitchen()               — draw floor + stations
 *   Renderer.drawEntity(entity)          — draw a character
 *   Renderer.drawHUD(orders, time, score, level, completedCount, minOrders) — draw top HUD
 *   Renderer.drawFireEffects(dt)         — animated fire overlay
 *   Renderer.drawStationItems()          — items sitting on stations
 *   Renderer.drawHeldItem(entity)        — item above character's head
 *   Renderer.drawProgressBars()          — cooking / chopping bars
 */

/* ---------------------------------------------------------------
   INTERNAL STATE
   --------------------------------------------------------------- */
let _canvas = null;
let _ctx = null;
let _fireFrame = 0;
let _fireTimer = 0;

/* ---------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------- */

/**
 * Convert grid coordinates to pixel coordinates on the canvas.
 * @param {number} col
 * @param {number} row
 * @returns {{ x: number, y: number }}
 */
function _toPixel(col, row) {
  return {
    x: col * CONFIG.TILE,
    y: (row + CONFIG.HUD_ROWS) * CONFIG.TILE
  };
}

/**
 * Draw a sprite canvas at pixel position.
 * @param {HTMLCanvasElement} sprite
 * @param {number} x
 * @param {number} y
 */
function _blit(sprite, x, y) {
  if (sprite) {
    _ctx.drawImage(sprite, Math.floor(x), Math.floor(y));
  }
}

/**
 * Draw text using canvas fillText.
 * @param {string} text
 * @param {number} x
 * @param {number} y
 * @param {string} [color]
 * @param {number} [size]
 */
function _text(text, x, y, color = PALETTE.WHITE, size = 10) {
  _ctx.fillStyle = color;
  _ctx.font = `bold ${size}px monospace`;
  _ctx.textBaseline = 'top';
  _ctx.fillText(text, Math.floor(x), Math.floor(y));
}

/**
 * Draw a progress bar.
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 * @param {number} progress — 0 to 1
 * @param {string} fgColor
 * @param {string} [bgColor]
 */
function _progressBar(x, y, w, h, progress, fgColor, bgColor = PALETTE.DARK_GRAY) {
  /* border */
  _ctx.fillStyle = PALETTE.BLACK;
  _ctx.fillRect(Math.floor(x) - 1, Math.floor(y) - 1, w + 2, h + 2);
  /* background */
  _ctx.fillStyle = bgColor;
  _ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  /* fill */
  _ctx.fillStyle = fgColor;
  _ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w * Math.min(1, progress)), h);
}

/* ---------------------------------------------------------------
   ITEM DRAWING OFFSETS — centre 16×16 items on 32×32 tiles
   --------------------------------------------------------------- */
const ITEM_OX = 8;   /* (32 - 16) / 2 */
const ITEM_OY = 4;   /* slightly above centre for visual clarity */

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */
const Renderer = {
  init(canvas) {
    _canvas = canvas;
    _ctx    = canvas.getContext('2d');
    _ctx.imageSmoothingEnabled = false;
  },

  clear() {
    _ctx.clearRect(0, 0, _canvas.width, _canvas.height);
    _ctx.fillStyle = PALETTE.BLACK;
    _ctx.fillRect(0, 0, _canvas.width, _canvas.height);
  },

  /* ---- Kitchen grid ----------------------------------------- */
  drawKitchen() {
    const map    = Kitchen.getMap();
    const ingMap = Kitchen.getIngredientMap();

    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < map[r].length; c++) {
        const tile = map[r][c];
        const { x, y } = _toPixel(c, r);

        if (tile === TILE.INGREDIENT_BOX) {
          const ingType = ingMap[`${c},${r}`];
          const sprite  = Sprites.getIngredientBox(ingType);
          _blit(sprite, x, y);
        } else {
          const sprite = Sprites.get(`tile_${tile}`);
          _blit(sprite, x, y);
        }
      }
    }
  },

  /* ---- Station items ---------------------------------------- */
  drawStationItems() {
    const stations = Kitchen.getStations();

    Object.keys(stations).forEach(key => {
      const st     = stations[key];
      const [c, r] = key.split(',').map(Number);
      const { x, y } = _toPixel(c, r);

      if (!st.item) return;

      if (typeof st.item === 'string') {
        const sprite = Sprites.get(`item_${st.item}`);
        _blit(sprite, x + ITEM_OX, y + ITEM_OY);
      } else if (typeof st.item === 'object' && st.item.type === 'plate') {
        if (st.item.recipeId && st.item.cooked) {
          const dishSprite = Sprites.get(`dish_${st.item.recipeId}`);
          _blit(dishSprite, x + ITEM_OX, y + ITEM_OY);
        } else if (st.item.recipeId) {
          const plateSprite = Sprites.get(`item_${ITEM.PLATE}`);
          _blit(plateSprite, x + ITEM_OX, y + ITEM_OY);
          _ctx.fillStyle = PALETTE.ORANGE;
          _ctx.fillRect(x + 10, y + 2, 12, 2);
        } else {
          const plateSprite = Sprites.get(`item_${ITEM.PLATE}`);
          _blit(plateSprite, x + ITEM_OX, y + ITEM_OY);
          if (st.item.contents.length > 0) {
            _text(`${st.item.contents.length}`, x + 22, y + 2, PALETTE.YELLOW, 8);
          }
        }
      }
    });
  },

  /* ---- Progress bars ---------------------------------------- */
  drawProgressBars() {
    const stations = Kitchen.getStations();
    const T = CONFIG.TILE;

    Object.keys(stations).forEach(key => {
      const st     = stations[key];
      const [c, r] = key.split(',').map(Number);
      const { x, y } = _toPixel(c, r);
      const tile   = Kitchen.getTile(c, r);

      if (tile === TILE.CUTTING_BOARD && st.item && st.chopProgress > 0 && st.chopProgress < CONFIG.CHOP_PRESSES) {
        _progressBar(x + 4, y - 5, T - 8, 4, st.chopProgress / CONFIG.CHOP_PRESSES, PALETTE.GREEN);
      }

      if (tile === TILE.STOVE && st.item) {
        let barColor = PALETTE.GREEN;
        if (st.cookDone && !st.burning) barColor = PALETTE.YELLOW;
        if (st.burning) barColor = PALETTE.RED;
        _progressBar(x + 4, y - 5, T - 8, 4, st.cookProgress, barColor);
      }

      if (tile === TILE.SINK && st.item === ITEM.DIRTY_PLATE && st.washProgress > 0) {
        _progressBar(x + 4, y - 5, T - 8, 4, st.washProgress / CONFIG.WASH_PRESSES, PALETTE.LIGHT_BLUE);
      }
    });
  },

  /* ---- Fire effects ----------------------------------------- */
  drawFireEffects(dt) {
    _fireTimer += dt;
    if (_fireTimer >= 0.2) {
      _fireFrame = _fireFrame === 0 ? 1 : 0;
      _fireTimer = 0;
    }

    Kitchen.getFires().forEach(f => {
      const { x, y } = _toPixel(f.col, f.row);
      const sprite = Sprites.get(`fire_${_fireFrame}`);
      _blit(sprite, x, y);
    });
  },

  /* ---- Entity (character) ----------------------------------- */
  drawEntity(entity) {
    const { x, y } = _toPixel(entity.col, entity.row);
    const frame    = entity.isMoving ? entity.walkFrame : 0;
    const sprite   = Sprites.getCharFrame(entity.charId, entity.spriteDir, frame);
    _blit(sprite, x, y);

    if (entity.heldItem) {
      Renderer.drawHeldItem(entity);
    }
  },

  /* ---- Held item (above head) ------------------------------- */
  drawHeldItem(entity) {
    const { x, y } = _toPixel(entity.col, entity.row);
    const item = entity.heldItem;

    if (typeof item === 'string') {
      const sprite = Sprites.get(`item_${item}`);
      _blit(sprite, x + ITEM_OX, y - 14);
    } else if (typeof item === 'object' && item.type === 'plate') {
      if (item.recipeId && item.cooked) {
        const dishSprite = Sprites.get(`dish_${item.recipeId}`);
        _blit(dishSprite, x + ITEM_OX, y - 14);
      } else {
        const plateSprite = Sprites.get(`item_${ITEM.PLATE}`);
        _blit(plateSprite, x + ITEM_OX, y - 14);
        if (item.contents.length > 0) {
          _text(`${item.contents.length}`, x + 22, y - 16, PALETTE.YELLOW, 8);
        }
      }
    }
  },

  /* ---- HUD (top bar) ---------------------------------------- */
  drawHUD(orders, timeLeft, score, levelIdx, completedCount, minOrders) {
    const T  = CONFIG.TILE;
    const HH = CONFIG.HUD_ROWS * T;  /* 96px for 32px tiles */

    /* HUD background */
    _ctx.fillStyle = '#1a1a2e';
    _ctx.fillRect(0, 0, CONFIG.CANVAS_W, HH);

    /* ---- Timer ---- */
    const mins = Math.floor(timeLeft / 60);
    const secs = Math.floor(timeLeft % 60);
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    _text('TIME', CONFIG.CANVAS_W - 56, 4, PALETTE.LIGHT_GRAY, 8);
    _text(timeStr, CONFIG.CANVAS_W - 50, 18, timeLeft <= 15 ? PALETTE.RED : PALETTE.WHITE, 12);

    /* ---- Score ---- */
    _text('SCORE', CONFIG.CANVAS_W - 60, 38, PALETTE.LIGHT_GRAY, 8);
    _text(`${score}`, CONFIG.CANVAS_W - 50, 52, PALETTE.YELLOW, 11);

    /* ---- Level ---- */
    _text(`Lv${levelIdx + 1}`, 4, 4, PALETTE.LIGHT_GRAY, 9);

    /* ---- Orders completed counter ---- */
    if (minOrders != null) {
      const ordersStr = `Orders: ${completedCount || 0}/${minOrders}`;
      const ordersColor = (completedCount || 0) >= minOrders ? PALETTE.GREEN : PALETTE.WHITE;
      _text(ordersStr, 4, 18, ordersColor, 9);
    }

    /* ---- Orders ---- */
    const orderAreaX = 40;
    const orderW     = 72;
    const orderH     = HH - 8;

    orders.forEach((order, i) => {
      if (i >= 5) return;  /* max 5 visible */
      const ox = orderAreaX + i * (orderW + 4);
      const oy = 4;

      /* order card background */
      _ctx.fillStyle = '#2a2a3e';
      _ctx.fillRect(ox, oy, orderW, orderH);
      _ctx.strokeStyle = '#444466';
      _ctx.strokeRect(ox, oy, orderW, orderH);

      /* recipe name */
      const abbr = order.recipe.name.substring(0, 8);
      _text(abbr, ox + 2, oy + 2, PALETTE.WHITE, 7);

      /* dish icon (16×16) */
      const dishSprite = Sprites.get(`dish_${order.recipeId}`);
      if (dishSprite) {
        _ctx.drawImage(dishSprite, ox + 4, oy + 14, 20, 20);
      }

      /* ingredient icons */
      order.recipe.ingredients.forEach((ing, j) => {
        const ingSprite = Sprites.get(`item_${ing}`);
        if (ingSprite && j < 3) {
          _ctx.drawImage(ingSprite, ox + 28 + j * 14, oy + 18, 12, 12);
        }
      });

      /* time bar */
      const ratio = order.timeLeft / order.timeTotal;
      let barColor = PALETTE.GREEN;
      if (ratio < 0.3)      barColor = PALETTE.RED;
      else if (ratio < 0.6) barColor = PALETTE.YELLOW;
      _progressBar(ox + 2, oy + orderH - 8, orderW - 4, 5, ratio, barColor);

      /* urgency flash */
      if (ratio < 0.2 && Math.floor(Date.now() / 300) % 2 === 0) {
        _ctx.fillStyle = 'rgba(255, 0, 0, 0.25)';
        _ctx.fillRect(ox, oy, orderW, orderH);
      }
    });

    /* separator line */
    _ctx.fillStyle = PALETTE.GOLD;
    _ctx.fillRect(0, HH - 2, CONFIG.CANVAS_W, 2);
  },

  getCtx()    { return _ctx; },
  getCanvas() { return _canvas; }
};

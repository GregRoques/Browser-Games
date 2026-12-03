/**
 * entities.js — Heart Girl's Kitchen
 * =====================================
 * Player and NPC entity logic.
 * Entities live on the kitchen grid with sub-pixel movement.
 *
 * Public API
 * ----------
 *   createPlayer(charId, col, row)  — factory for the player entity
 *   createNPC(charId, col, row)     — factory for the NPC helper
 *   updatePlayer(player, dt)        — per-frame player update
 *   updateNPC(npc, dt, player)      — per-frame NPC AI update
 */

/* ---------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------- */

/**
 * Direction vector table.
 * Index matches DIR constants: DOWN, UP, LEFT, RIGHT, and diagonals.
 */
const _dirVectors = {
  [DIR.NONE]:       { dx: 0, dy: 0 },
  [DIR.DOWN]:       { dx: 0, dy: 1 },
  [DIR.UP]:         { dx: 0, dy:-1 },
  [DIR.LEFT]:       { dx:-1, dy: 0 },
  [DIR.RIGHT]:      { dx: 1, dy: 0 },
  [DIR.DOWN_LEFT]:  { dx:-0.707, dy: 0.707 },
  [DIR.DOWN_RIGHT]: { dx: 0.707, dy: 0.707 },
  [DIR.UP_LEFT]:    { dx:-0.707, dy:-0.707 },
  [DIR.UP_RIGHT]:   { dx: 0.707, dy:-0.707 }
};

/**
 * Map an 8-way direction to its 4-way sprite direction (for animation).
 * @param {number} dir — DIR constant (0-7)
 * @returns {number} — 0=down, 1=up, 2=left, 3=right
 */
function _toSpriteDir(dir) {
  switch (dir) {
    case DIR.UP:   case DIR.UP_LEFT:   case DIR.UP_RIGHT:   return 1;
    case DIR.LEFT: case DIR.DOWN_LEFT:                       return 2;
    case DIR.RIGHT:case DIR.DOWN_RIGHT:                      return 3;
    default:                                                  return 0;
  }
}

/**
 * Get the grid cell the entity is facing (one tile ahead).
 * @param {Object} entity
 * @returns {{ col: number, row: number }}
 */
function _facingCell(entity) {
  const faceDirs = {
    0: { dc: 0, dr: 1 },   /* down */
    1: { dc: 0, dr: -1 },  /* up */
    2: { dc: -1, dr: 0 },  /* left */
    3: { dc: 1, dr: 0 }    /* right */
  };
  const d = faceDirs[entity.spriteDir] || { dc: 0, dr: 1 };
  return {
    col: Math.round(entity.col) + d.dc,
    row: Math.round(entity.row) + d.dr
  };
}

/**
 * Try to move an entity by (dx, dy) tiles, with collision.
 * @param {Object} entity
 * @param {number} dx
 * @param {number} dy
 */
function _moveWithCollision(entity, dx, dy) {
  /* try X axis */
  const newX = entity.col + dx;
  const roundedRow = Math.round(entity.row);
  if (Kitchen.isWalkable(Math.round(newX), roundedRow)) {
    entity.col = newX;
  }

  /* try Y axis */
  const newY = entity.row + dy;
  const roundedCol = Math.round(entity.col);
  if (Kitchen.isWalkable(roundedCol, Math.round(newY))) {
    entity.row = newY;
  }
}

/* ---------------------------------------------------------------
   ENTITY FACTORY
   --------------------------------------------------------------- */

/**
 * Create a base entity object.
 * @param {string} charId — character identifier
 * @param {number} col    — starting grid column
 * @param {number} row    — starting grid row
 * @returns {Object} entity
 */
function _createEntity(charId, col, row) {
  return {
    charId,
    col,
    row,
    spriteDir:   0,       /* 0=down,1=up,2=left,3=right */
    walkFrame:   0,       /* 0 or 1 */
    walkTimer:   0,
    heldItem:    null,    /* string (ITEM) or object { type, contents } */
    isMoving:    false
  };
}

/* ---------------------------------------------------------------
   INTERACTION LOGIC (shared by player and NPC)
   --------------------------------------------------------------- */

/**
 * Perform a context-sensitive action at the cell the entity faces.
 * Returns true if an action was taken.
 * @param {Object} entity
 * @param {Object} gameState — { score, orderManager, ... }
 * @returns {boolean}
 */
function performAction(entity, gameState) {
  const target = _facingCell(entity);
  const tile   = Kitchen.getTile(target.col, target.row);
  const st     = Kitchen.getStation(target.col, target.row);

  /* ---- 1. Extinguish fire ----------------------------------- */
  if (Kitchen.hasFireAt(target.col, target.row)) {
    /* need extinguisher */
    if (entity.heldItem === ITEM.EXTINGUISHER) {
      Kitchen.extinguishFire(target.col, target.row);
      entity.heldItem = null;
      return true;
    }
    SFX.play('error');
    return false;
  }

  /* ---- 2. Pick up extinguisher ------------------------------ */
  if (tile === TILE.EXTINGUISHER && entity.heldItem === null) {
    entity.heldItem = ITEM.EXTINGUISHER;
    SFX.play('pickup');
    return true;
  }

  /* ---- 3. Ingredient box ------------------------------------ */
  if (tile === TILE.INGREDIENT_BOX && entity.heldItem === null) {
    const ingredient = Kitchen.getIngredientType(target.col, target.row);
    if (ingredient) {
      entity.heldItem = ingredient;
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  /* ---- 4. Plate station (pick up clean plate/cup) ----------- */
  if (tile === TILE.PLATE_STATION && st) {
    if (entity.heldItem === null) {
      /* pick up a plate */
      entity.heldItem = { type: 'plate', contents: [], recipeId: null, cooked: false };
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  /* ---- 5. Trash --------------------------------------------- */
  if (tile === TILE.TRASH && entity.heldItem !== null) {
    entity.heldItem = null;
    SFX.play('trash');
    return true;
  }

  /* ---- 6. Cutting board ------------------------------------- */
  if (tile === TILE.CUTTING_BOARD && st) {
    /* Place choppable item on empty board */
    if (entity.heldItem && typeof entity.heldItem === 'string' && st.item === null) {
      const meta = ITEM_META[entity.heldItem];
      if (meta && meta.choppable) {
        st.item = entity.heldItem;
        st.chopProgress = 0;
        entity.heldItem = null;
        SFX.play('putdown');
        return true;
      }
    }
    /* Chop item on board */
    if (st.item && st.chopProgress < CONFIG.CHOP_PRESSES) {
      st.chopProgress++;
      SFX.play('chop');
      if (st.chopProgress >= CONFIG.CHOP_PRESSES) {
        const meta = ITEM_META[st.item];
        if (meta) {
          st.item = meta.choppedResult;
        }
        SFX.play('chopDone');
      }
      return true;
    }
    /* Pick up chopped item */
    if (st.item && st.chopProgress >= CONFIG.CHOP_PRESSES && entity.heldItem === null) {
      entity.heldItem = st.item;
      st.item = null;
      st.chopProgress = 0;
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  /* ---- 7. Stove --------------------------------------------- */
  if (tile === TILE.STOVE && st) {
    /* Place plate (with ingredients that need cooking) */
    if (entity.heldItem && typeof entity.heldItem === 'object' && entity.heldItem.type === 'plate' && st.item === null && !st.fire) {
      st.item = entity.heldItem;
      st.cookProgress = 0;
      st.cookDone = false;
      st.burning = false;
      st.burnTimer = 0;
      entity.heldItem = null;
      SFX.play('cookStart');
      return true;
    }
    /* Pick up cooked food from stove */
    if (st.item && st.cookDone && !st.fire && entity.heldItem === null) {
      entity.heldItem = st.item;
      if (typeof entity.heldItem === 'object') {
        entity.heldItem.cooked = true;
      }
      st.item = null;
      st.cookProgress = 0;
      st.cookDone = false;
      st.burning = false;
      st.burnTimer = 0;
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  /* ---- 8. Sink (wash dirty dishes) -------------------------- */
  if (tile === TILE.SINK && st) {
    /* Place dirty dish */
    if (entity.heldItem === ITEM.DIRTY_PLATE && st.item === null) {
      st.item = ITEM.DIRTY_PLATE;
      st.washProgress = 0;
      entity.heldItem = null;
      SFX.play('putdown');
      return true;
    }
    /* Wash */
    if (st.item === ITEM.DIRTY_PLATE && st.washProgress < CONFIG.WASH_PRESSES) {
      st.washProgress++;
      SFX.play('wash');
      if (st.washProgress >= CONFIG.WASH_PRESSES) {
        st.item = null;
        st.washProgress = 0;
        SFX.play('washDone');
        if (gameState) gameState.score += 10;
      }
      return true;
    }
    return false;
  }

  /* ---- 9. Serving window ------------------------------------ */
  if (tile === TILE.SERVING_WINDOW) {
    if (entity.heldItem && typeof entity.heldItem === 'object' && entity.heldItem.type === 'plate') {
      /* Check if the plate matches any active order */
      const result = OrderManager.tryServe(entity.heldItem);
      if (result.success) {
        entity.heldItem = null;
        SFX.play('serve');
        if (gameState) gameState.score += result.points;
        /* Spawn a dirty dish after a delay (simulate return) */
        if (gameState) {
          gameState.dirtyDishTimer = (gameState.dirtyDishTimer || 0) + 3;
        }
        return true;
      } else {
        SFX.play('error');
        return false;
      }
    }
    /* Pick up dirty dish from window */
    if (entity.heldItem === null && st && st.item === ITEM.DIRTY_PLATE) {
      entity.heldItem = ITEM.DIRTY_PLATE;
      st.item = null;
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  /* ---- 10. Counter (put / pick up / add to plate) ----------- */
  if (tile === TILE.COUNTER && st) {
    /* Place item on empty counter */
    if (entity.heldItem !== null && st.item === null) {
      st.item = entity.heldItem;
      entity.heldItem = null;
      SFX.play('putdown');
      return true;
    }
    /* Add ingredient to plate on counter */
    if (entity.heldItem && typeof entity.heldItem === 'string' && st.item && typeof st.item === 'object' && st.item.type === 'plate') {
      st.item.contents.push(entity.heldItem);
      entity.heldItem = null;
      SFX.play('putdown');
      /* Check if plate now matches a recipe */
      _checkPlateRecipe(st.item);
      return true;
    }
    /* Pick up item from counter */
    if (entity.heldItem === null && st.item !== null) {
      entity.heldItem = st.item;
      st.item = null;
      SFX.play('pickup');
      return true;
    }
    return false;
  }

  return false;
}

/**
 * Check if a plate's contents match any recipe and mark it.
 * @param {Object} plate — { type:'plate', contents:[], recipeId }
 */
function _checkPlateRecipe(plate) {
  for (const recipe of RECIPES) {
    const needed = [...recipe.ingredients].sort();
    const have   = [...plate.contents].sort();
    if (needed.length === have.length && needed.every((v, i) => v === have[i])) {
      plate.recipeId = recipe.id;
      /* if recipe doesn't need cooking, it's ready */
      if (!recipe.needsCooking) {
        plate.cooked = true;
      }
      return;
    }
  }
  plate.recipeId = null;
}

/* ---------------------------------------------------------------
   PLAYER FACTORY & UPDATE
   --------------------------------------------------------------- */

/**
 * Create a player entity.
 * @param {string} charId
 * @param {number} col
 * @param {number} row
 * @returns {Object}
 */
function createPlayer(charId, col, row) {
  return _createEntity(charId, col, row);
}

/**
 * Update player each frame.
 * @param {Object} player
 * @param {number} dt — seconds
 * @param {Object} gameState
 */
function updatePlayer(player, dt, gameState) {
  const dir = Input.direction();

  if (dir !== DIR.NONE) {
    const v = _dirVectors[dir];
    const speed = CONFIG.PLAYER_SPEED * dt;
    _moveWithCollision(player, v.dx * speed, v.dy * speed);
    player.spriteDir = _toSpriteDir(dir);
    player.isMoving  = true;

    /* walk animation */
    player.walkTimer += dt;
    if (player.walkTimer >= CONFIG.WALK_FRAME_RATE) {
      player.walkFrame = player.walkFrame === 0 ? 1 : 0;
      player.walkTimer = 0;
    }
  } else {
    player.isMoving = false;
    player.walkFrame = 0;
    player.walkTimer = 0;
  }

  /* action button */
  if (Input.isActionPressed()) {
    performAction(player, gameState);
  }
}

/* ---------------------------------------------------------------
   NPC FACTORY & AI
   --------------------------------------------------------------- */

/**
 * Create an NPC helper entity.
 * @param {string} charId
 * @param {number} col
 * @param {number} row
 * @returns {Object}
 */
function createNPC(charId, col, row) {
  const npc = _createEntity(charId, col, row);
  npc.isNPC        = true;
  npc.thinkTimer   = 0;
  npc.currentTask  = null;    /* { type, target: {col,row}, ... } */
  npc.pathQueue    = [];      /* simple path: array of {col,row} */
  npc.actionDelay  = 0;
  npc.idleTimer    = 0;
  return npc;
}

/**
 * Update NPC each frame — simple task-based AI.
 * @param {Object} npc
 * @param {number} dt
 * @param {Object} player  — player entity (to avoid collision)
 * @param {Object} gameState
 */
function updateNPC(npc, dt, player, gameState) {
  npc.thinkTimer += dt;

  /* ---- Re-evaluate task periodically ------------------------ */
  if (npc.thinkTimer >= CONFIG.NPC_THINK_INTERVAL || npc.currentTask === null) {
    npc.thinkTimer = 0;
    npc.currentTask = _pickNPCTask(npc, player, gameState);
  }

  if (!npc.currentTask) {
    /* idle — small wander */
    npc.isMoving = false;
    npc.walkFrame = 0;
    return;
  }

  const task = npc.currentTask;

  /* ---- Move toward target ----------------------------------- */
  if (task.target) {
    const dx = task.target.col - npc.col;
    const dy = task.target.row - npc.row;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > 0.3) {
      /* move toward target */
      const speed = CONFIG.NPC_SPEED * dt;
      const nx = dx / dist;
      const ny = dy / dist;
      _moveWithCollision(npc, nx * speed, ny * speed);

      /* update sprite direction */
      if (Math.abs(dx) > Math.abs(dy)) {
        npc.spriteDir = dx > 0 ? 3 : 2;
      } else {
        npc.spriteDir = dy > 0 ? 0 : 1;
      }
      npc.isMoving = true;
      npc.walkTimer += dt;
      if (npc.walkTimer >= CONFIG.WALK_FRAME_RATE) {
        npc.walkFrame = npc.walkFrame === 0 ? 1 : 0;
        npc.walkTimer = 0;
      }
    } else {
      /* arrived at target — perform action */
      npc.isMoving = false;
      npc.walkFrame = 0;
      npc.actionDelay += dt;

      if (npc.actionDelay >= CONFIG.NPC_ACTION_DELAY) {
        /* face the station */
        const stCol = task.stationCol !== undefined ? task.stationCol : task.target.col;
        const stRow = task.stationRow !== undefined ? task.stationRow : task.target.row;
        const sdx = stCol - Math.round(npc.col);
        const sdy = stRow - Math.round(npc.row);
        if (Math.abs(sdx) > Math.abs(sdy)) {
          npc.spriteDir = sdx > 0 ? 3 : 2;
        } else {
          npc.spriteDir = sdy > 0 ? 0 : 1;
        }

        const result = performAction(npc, gameState);
        npc.actionDelay = 0;

        /* if action succeeded or we've tried enough, clear task */
        if (result || task.attempts > 5) {
          npc.currentTask = null;
        }
        task.attempts = (task.attempts || 0) + 1;
      }
    }
  }
}

/**
 * Decide what the NPC should do next.
 * Priority: fires > dirty dishes > help with orders
 * @param {Object} npc
 * @param {Object} player
 * @param {Object} gameState
 * @returns {Object|null} task descriptor
 */
function _pickNPCTask(npc, player, gameState) {
  const fires = Kitchen.getFires();
  const stations = Kitchen.getStations();

  /* ---- Priority 1: Fight fires ------------------------------ */
  if (fires.length > 0 && npc.heldItem !== ITEM.EXTINGUISHER) {
    /* go get extinguisher */
    const extPos = _findTile(TILE.EXTINGUISHER);
    if (extPos) {
      const standPos = _findAdjacentWalkable(extPos.col, extPos.row);
      if (standPos) {
        return { type: 'getExtinguisher', target: standPos, stationCol: extPos.col, stationRow: extPos.row };
      }
    }
  }
  if (fires.length > 0 && npc.heldItem === ITEM.EXTINGUISHER) {
    const f = fires[0];
    const standPos = _findAdjacentWalkable(f.col, f.row);
    if (standPos) {
      return { type: 'extinguish', target: standPos, stationCol: f.col, stationRow: f.row };
    }
  }

  /* ---- Priority 2: Wash dirty dishes ------------------------ */
  for (const key of Object.keys(stations)) {
    const st = stations[key];
    const [c, r] = key.split(',').map(Number);
    const tile = Kitchen.getTile(c, r);
    if (tile === TILE.SERVING_WINDOW && st.item === ITEM.DIRTY_PLATE && npc.heldItem === null) {
      const standPos = _findAdjacentWalkable(c, r);
      if (standPos) {
        return { type: 'pickDirty', target: standPos, stationCol: c, stationRow: r };
      }
    }
    if (tile === TILE.SINK && st.item === ITEM.DIRTY_PLATE && st.washProgress < CONFIG.WASH_PRESSES) {
      const standPos = _findAdjacentWalkable(c, r);
      if (standPos) {
        return { type: 'wash', target: standPos, stationCol: c, stationRow: r };
      }
    }
  }
  if (npc.heldItem === ITEM.DIRTY_PLATE) {
    const sinkPos = _findTileWithCondition(TILE.SINK, (st) => st.item === null);
    if (sinkPos) {
      const standPos = _findAdjacentWalkable(sinkPos.col, sinkPos.row);
      if (standPos) {
        return { type: 'bringToSink', target: standPos, stationCol: sinkPos.col, stationRow: sinkPos.row };
      }
    }
  }

  /* ---- Priority 3: Pick up cooked food from stove ----------- */
  if (npc.heldItem === null) {
    for (const key of Object.keys(stations)) {
      const st = stations[key];
      const [c, r] = key.split(',').map(Number);
      if (Kitchen.getTile(c, r) === TILE.STOVE && st.cookDone && !st.fire && st.item) {
        const standPos = _findAdjacentWalkable(c, r);
        if (standPos) {
          return { type: 'pickupCooked', target: standPos, stationCol: c, stationRow: r };
        }
      }
    }
  }

  /* ---- Priority 4: Chop items on cutting board -------------- */
  for (const key of Object.keys(stations)) {
    const st = stations[key];
    const [c, r] = key.split(',').map(Number);
    if (Kitchen.getTile(c, r) === TILE.CUTTING_BOARD && st.item && st.chopProgress < CONFIG.CHOP_PRESSES) {
      const standPos = _findAdjacentWalkable(c, r);
      if (standPos) {
        return { type: 'chop', target: standPos, stationCol: c, stationRow: r };
      }
    }
  }

  /* ---- Otherwise idle --------------------------------------- */
  return null;
}

/**
 * Find first tile of a given type on the map.
 * @param {number} tileType
 * @returns {{ col: number, row: number }|null}
 */
function _findTile(tileType) {
  const map = Kitchen.getMap();
  for (let r = 0; r < map.length; r++) {
    for (let c = 0; c < map[r].length; c++) {
      if (map[r][c] === tileType) return { col: c, row: r };
    }
  }
  return null;
}

/**
 * Find first tile of given type whose station matches a condition.
 * @param {number} tileType
 * @param {Function} conditionFn — (stationState) => boolean
 * @returns {{ col: number, row: number }|null}
 */
function _findTileWithCondition(tileType, conditionFn) {
  const map = Kitchen.getMap();
  for (let r = 0; r < map.length; r++) {
    for (let c = 0; c < map[r].length; c++) {
      if (map[r][c] === tileType) {
        const st = Kitchen.getStation(c, r);
        if (st && conditionFn(st)) return { col: c, row: r };
      }
    }
  }
  return null;
}

/**
 * Find a walkable cell adjacent to (col, row).
 * @param {number} col
 * @param {number} row
 * @returns {{ col: number, row: number }|null}
 */
function _findAdjacentWalkable(col, row) {
  const offsets = [[0, 1], [0, -1], [-1, 0], [1, 0]];
  for (const [dc, dr] of offsets) {
    if (Kitchen.isWalkable(col + dc, row + dr)) {
      return { col: col + dc, row: row + dr };
    }
  }
  return null;
}

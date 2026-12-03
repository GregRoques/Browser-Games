/**
 * sprites.js — Heart Girl's Kitchen
 * ===================================
 * Procedural pixel-art sprite generator — SNES 16-bit quality.
 * Characters are 32x32 with 3-tone shading, black outlines, big kawaii eyes.
 * Items are 16x16, tiles are 32x32, stars/dishes are 16x16.
 *
 * Public API
 * ----------
 *   Sprites.init()                        — build all sprite caches (call once)
 *   Sprites.get(name)                     — returns a cached canvas
 *   Sprites.getCharFrame(id, dir, f)      — returns a character animation frame
 *   Sprites.getIngredientBox(type)        — returns ingredient box tile with icon
 */

/* ---------------------------------------------------------------
   INTERNAL HELPERS
   --------------------------------------------------------------- */

function _makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width  = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function _px(ctx, color, x, y) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function _rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function _flipH(src) {
  const { canvas, ctx } = _makeCanvas(src.width, src.height);
  ctx.translate(src.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(src, 0, 0);
  return canvas;
}

/** Draw a filled circle (approximated with rects for pixel art). */
function _circle(ctx, color, cx, cy, r) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const halfW = Math.round(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - halfW, cy + dy, halfW * 2 + 1, 1);
  }
}

/** Draw a black outline rectangle (1px border). */
function _outlineRect(ctx, x, y, w, h) {
  _rect(ctx, PALETTE.BLACK, x, y, w, 1);
  _rect(ctx, PALETTE.BLACK, x, y + h - 1, w, 1);
  _rect(ctx, PALETTE.BLACK, x, y, 1, h);
  _rect(ctx, PALETTE.BLACK, x + w - 1, y, 1, h);
}

/* ---------------------------------------------------------------
   SPRITE CACHE
   --------------------------------------------------------------- */
const _cache = {};

function _store(key, canvas) {
  _cache[key] = canvas;
}

/* ---------------------------------------------------------------
   CHEF HAT — shared by all characters (32x32 scale)
   Drawn at the top of the head. cx = centre x of head.
   --------------------------------------------------------------- */

function _drawChefHat(ctx, cx, topY, dir) {
  const P = PALETTE;
  const isSide = (dir === 3);

  if (isSide) {
    /* side-view hat — slightly offset */
    /* puff */
    _rect(ctx, P.BLACK, cx - 4, topY - 1, 10, 1);
    _rect(ctx, P.WHITE, cx - 3, topY, 8, 2);
    _rect(ctx, P.WHITE, cx - 4, topY + 1, 10, 2);
    _rect(ctx, P.LIGHT_GRAY, cx - 2, topY + 1, 6, 1);
    /* brim */
    _rect(ctx, P.BLACK, cx - 5, topY + 3, 12, 1);
    _rect(ctx, P.WHITE, cx - 5, topY + 3, 12, 2);
    _rect(ctx, P.LIGHT_GRAY, cx - 4, topY + 4, 10, 1);
    /* outline top */
    _rect(ctx, P.BLACK, cx - 3, topY - 1, 8, 1);
    _rect(ctx, P.BLACK, cx - 4, topY, 1, 3);
    _rect(ctx, P.BLACK, cx + 5, topY, 1, 3);
  } else {
    /* front/back hat */
    /* puff */
    _rect(ctx, P.WHITE, cx - 4, topY, 9, 2);
    _rect(ctx, P.WHITE, cx - 5, topY + 1, 11, 2);
    _rect(ctx, P.LIGHT_GRAY, cx - 3, topY + 1, 7, 1);
    /* brim */
    _rect(ctx, P.WHITE, cx - 6, topY + 3, 13, 2);
    _rect(ctx, P.LIGHT_GRAY, cx - 5, topY + 4, 11, 1);
    /* outline */
    _rect(ctx, P.BLACK, cx - 4, topY - 1, 9, 1);
    _rect(ctx, P.BLACK, cx - 5, topY, 1, 3);
    _rect(ctx, P.BLACK, cx + 5, topY, 1, 3);
    _rect(ctx, P.BLACK, cx - 6, topY + 3, 1, 2);
    _rect(ctx, P.BLACK, cx + 7, topY + 3, 1, 2);
    _rect(ctx, P.BLACK, cx - 6, topY + 5, 13, 1);
  }
}

/* ---------------------------------------------------------------
   HEART GIRL — 32x32
   Curly dark brown hair, gold crown, pink dress with red heart,
   pink cape, light skin, big kawaii eyes with shine, blush
   --------------------------------------------------------------- */

function _drawHeartGirl(dir, frame) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;

  if (dir === 0 || dir === 1) {
    const isFront = (dir === 0);

    /* ---- chef hat ---- */
    _drawChefHat(ctx, 15, 0, dir);

    /* ---- crown tips peeking from hat ---- */
    _px(ctx, P.GOLD, 11, 0);
    _px(ctx, P.GOLD_LIGHT, 12, 0);
    _px(ctx, P.GOLD, 15, 0);
    _px(ctx, P.GOLD_LIGHT, 16, 0);
    _px(ctx, P.GOLD, 19, 0);

    /* ---- hair (curly dark brown) ---- */
    _rect(ctx, P.DARK_BROWN, 7, 5, 18, 5);
    _rect(ctx, P.DARK_BROWN, 6, 6, 1, 6);
    _rect(ctx, P.DARK_BROWN, 25, 6, 1, 6);
    /* curls on sides */
    _rect(ctx, P.DARK_BROWN, 5, 8, 2, 5);
    _rect(ctx, P.DARK_BROWN, 25, 8, 2, 5);
    _rect(ctx, P.BROWN, 5, 10, 1, 3);
    _rect(ctx, P.BROWN, 26, 10, 1, 3);
    /* curls at bottom */
    _px(ctx, P.DARK_BROWN, 6, 13);
    _px(ctx, P.DARK_BROWN, 25, 13);
    _rect(ctx, P.BROWN, 7, 6, 2, 3);
    _rect(ctx, P.BROWN, 23, 6, 2, 3);

    /* ---- face ---- */
    _rect(ctx, P.SKIN_LIGHT, 8, 7, 16, 7);
    _rect(ctx, P.SKIN, 8, 12, 16, 2);
    _rect(ctx, P.SKIN_LIGHT, 10, 14, 12, 1);
    /* face outline */
    _rect(ctx, P.BLACK, 8, 7, 16, 1);
    _rect(ctx, P.BLACK, 8, 7, 1, 8);
    _rect(ctx, P.BLACK, 23, 7, 1, 8);
    _rect(ctx, P.BLACK, 10, 14, 12, 1);

    if (isFront) {
      /* ---- eyes — big kawaii (4px wide, 4px tall) ---- */
      _rect(ctx, P.BLACK, 10, 8, 4, 4);
      _rect(ctx, P.BLACK, 18, 8, 4, 4);
      /* iris */
      _rect(ctx, P.DARK_BLUE, 11, 9, 2, 2);
      _rect(ctx, P.DARK_BLUE, 19, 9, 2, 2);
      /* shine */
      _px(ctx, P.WHITE, 10, 8);
      _px(ctx, P.WHITE, 11, 8);
      _px(ctx, P.WHITE, 18, 8);
      _px(ctx, P.WHITE, 19, 8);
      /* lower lash */
      _px(ctx, P.BLACK, 9, 11);
      _px(ctx, P.BLACK, 22, 11);

      /* ---- blush ---- */
      _rect(ctx, P.PINK_LIGHT, 9, 12, 2, 1);
      _rect(ctx, P.PINK_LIGHT, 21, 12, 2, 1);

      /* ---- mouth ---- */
      _rect(ctx, P.HOT_PINK, 14, 12, 4, 1);
      _px(ctx, P.PINK, 14, 13);
      _px(ctx, P.PINK, 17, 13);

      /* ---- nose ---- */
      _px(ctx, P.SKIN_MED, 15, 11);
      _px(ctx, P.SKIN_MED, 16, 11);
    } else {
      /* ---- back of head — all hair ---- */
      _rect(ctx, P.DARK_BROWN, 8, 7, 16, 8);
      _rect(ctx, P.BROWN, 10, 8, 12, 5);
    }

    /* ---- dress (pink) ---- */
    _rect(ctx, P.PINK, 9, 15, 14, 6);
    _rect(ctx, P.PINK_LIGHT, 10, 15, 12, 2);
    _rect(ctx, P.PINK_SHADOW, 9, 19, 14, 2);
    /* outline */
    _rect(ctx, P.BLACK, 9, 15, 14, 1);
    _rect(ctx, P.BLACK, 9, 15, 1, 6);
    _rect(ctx, P.BLACK, 22, 15, 1, 6);

    /* ---- heart on dress (front only) ---- */
    if (isFront) {
      _px(ctx, P.RED, 14, 17);  _px(ctx, P.RED, 15, 17);
      _px(ctx, P.RED, 17, 17);  _px(ctx, P.RED, 18, 17);
      _rect(ctx, P.RED, 13, 18, 7, 1);
      _rect(ctx, P.RED_LIGHT, 14, 18, 5, 1);
      _rect(ctx, P.RED, 14, 19, 5, 1);
      _px(ctx, P.RED, 15, 20);  _px(ctx, P.RED, 16, 20);  _px(ctx, P.RED, 17, 20);
      _px(ctx, P.RED, 16, 21);
    }

    /* ---- cape ---- */
    _rect(ctx, P.HOT_PINK, 7, 15, 2, 6);
    _rect(ctx, P.HOT_PINK, 23, 15, 2, 6);
    _rect(ctx, P.PINK_SHADOW, 7, 19, 2, 2);
    _rect(ctx, P.PINK_SHADOW, 23, 19, 2, 2);
    /* cape outline */
    _rect(ctx, P.BLACK, 7, 15, 1, 6);
    _rect(ctx, P.BLACK, 24, 15, 1, 6);

    /* ---- arms ---- */
    _rect(ctx, P.SKIN_LIGHT, 7, 16, 2, 4);
    _rect(ctx, P.SKIN_LIGHT, 23, 16, 2, 4);
    _rect(ctx, P.SKIN, 7, 18, 2, 2);
    _rect(ctx, P.SKIN, 23, 18, 2, 2);

    /* ---- legs ---- */
    const lo = (frame === 1) ? 1 : 0;
    _rect(ctx, P.SKIN_LIGHT, 11 - lo, 21, 4, 5);
    _rect(ctx, P.SKIN_LIGHT, 17 + lo, 21, 4, 5);
    _rect(ctx, P.SKIN, 11 - lo, 24, 4, 2);
    _rect(ctx, P.SKIN, 17 + lo, 24, 4, 2);

    /* ---- shoes ---- */
    _rect(ctx, P.PINK, 11 - lo, 26, 4, 3);
    _rect(ctx, P.PINK, 17 + lo, 26, 4, 3);
    _rect(ctx, P.PINK_SHADOW, 11 - lo, 28, 4, 1);
    _rect(ctx, P.PINK_SHADOW, 17 + lo, 28, 4, 1);
    /* shoe outline */
    _rect(ctx, P.BLACK, 11 - lo, 29, 4, 1);
    _rect(ctx, P.BLACK, 17 + lo, 29, 4, 1);

  } else {
    /* ---- SIDE VIEW (dir=3, right-facing) ---- */

    /* chef hat */
    _drawChefHat(ctx, 14, 0, 3);

    /* crown peek */
    _px(ctx, P.GOLD, 12, 0);
    _px(ctx, P.GOLD, 15, 0);

    /* hair side */
    _rect(ctx, P.DARK_BROWN, 8, 5, 12, 5);
    _rect(ctx, P.DARK_BROWN, 7, 7, 2, 6);
    _rect(ctx, P.BROWN, 7, 10, 1, 3);
    _px(ctx, P.DARK_BROWN, 7, 13);

    /* face */
    _rect(ctx, P.SKIN_LIGHT, 10, 7, 12, 7);
    _rect(ctx, P.SKIN, 10, 12, 12, 2);
    _rect(ctx, P.SKIN_LIGHT, 12, 14, 8, 1);
    /* outline */
    _rect(ctx, P.BLACK, 10, 7, 12, 1);
    _rect(ctx, P.BLACK, 21, 7, 1, 8);
    _rect(ctx, P.BLACK, 12, 14, 8, 1);

    /* eye */
    _rect(ctx, P.BLACK, 17, 8, 4, 4);
    _rect(ctx, P.DARK_BLUE, 18, 9, 2, 2);
    _px(ctx, P.WHITE, 17, 8);
    _px(ctx, P.WHITE, 18, 8);
    _px(ctx, P.BLACK, 16, 11);

    /* blush */
    _rect(ctx, P.PINK_LIGHT, 19, 12, 2, 1);

    /* mouth */
    _rect(ctx, P.HOT_PINK, 19, 12, 2, 1);

    /* nose */
    _px(ctx, P.SKIN_MED, 20, 11);

    /* dress */
    _rect(ctx, P.PINK, 10, 15, 12, 6);
    _rect(ctx, P.PINK_LIGHT, 11, 15, 10, 2);
    _rect(ctx, P.PINK_SHADOW, 10, 19, 12, 2);
    _rect(ctx, P.BLACK, 10, 15, 12, 1);
    _rect(ctx, P.BLACK, 10, 15, 1, 6);
    _rect(ctx, P.BLACK, 21, 15, 1, 6);

    /* cape (back) */
    _rect(ctx, P.HOT_PINK, 8, 15, 2, 6);
    _rect(ctx, P.PINK_SHADOW, 8, 19, 2, 2);
    _rect(ctx, P.BLACK, 8, 15, 1, 6);

    /* arm */
    _rect(ctx, P.SKIN_LIGHT, 19, 16, 3, 4);
    _rect(ctx, P.SKIN, 19, 18, 3, 2);

    /* legs */
    if (frame === 0) {
      _rect(ctx, P.SKIN_LIGHT, 12, 21, 4, 5);
      _rect(ctx, P.SKIN_LIGHT, 17, 21, 4, 5);
      _rect(ctx, P.SKIN, 12, 24, 4, 2);
      _rect(ctx, P.SKIN, 17, 24, 4, 2);
      _rect(ctx, P.PINK, 12, 26, 4, 3);
      _rect(ctx, P.PINK, 17, 26, 4, 3);
      _rect(ctx, P.PINK_SHADOW, 12, 28, 4, 1);
      _rect(ctx, P.PINK_SHADOW, 17, 28, 4, 1);
      _rect(ctx, P.BLACK, 12, 29, 4, 1);
      _rect(ctx, P.BLACK, 17, 29, 4, 1);
    } else {
      _rect(ctx, P.SKIN_LIGHT, 10, 21, 4, 5);
      _rect(ctx, P.SKIN_LIGHT, 19, 21, 4, 5);
      _rect(ctx, P.SKIN, 10, 24, 4, 2);
      _rect(ctx, P.SKIN, 19, 24, 4, 2);
      _rect(ctx, P.PINK, 10, 26, 4, 3);
      _rect(ctx, P.PINK, 19, 26, 4, 3);
      _rect(ctx, P.PINK_SHADOW, 10, 28, 4, 1);
      _rect(ctx, P.PINK_SHADOW, 19, 28, 4, 1);
      _rect(ctx, P.BLACK, 10, 29, 4, 1);
      _rect(ctx, P.BLACK, 19, 29, 4, 1);
    }
  }
  return canvas;
}

/* ---------------------------------------------------------------
   KEY PAW — 32x32
   Brown bear cub, blue outfit with blue bow tie, round ears,
   inner ear pink, kawaii eyes, chef hat
   --------------------------------------------------------------- */

function _drawKeyPaw(dir, frame) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;

  if (dir === 0 || dir === 1) {
    const isFront = (dir === 0);

    /* ---- ears ---- */
    _rect(ctx, P.BROWN, 5, 1, 5, 4);
    _rect(ctx, P.BROWN, 22, 1, 5, 4);
    _rect(ctx, P.LIGHT_BROWN, 6, 2, 3, 2);
    _rect(ctx, P.LIGHT_BROWN, 23, 2, 3, 2);
    /* inner ear */
    _rect(ctx, P.PINK, 7, 2, 2, 2);
    _rect(ctx, P.PINK, 23, 2, 2, 2);
    /* ear outlines */
    _rect(ctx, P.BLACK, 5, 1, 5, 1);
    _rect(ctx, P.BLACK, 5, 1, 1, 4);
    _rect(ctx, P.BLACK, 9, 1, 1, 4);
    _rect(ctx, P.BLACK, 22, 1, 5, 1);
    _rect(ctx, P.BLACK, 22, 1, 1, 4);
    _rect(ctx, P.BLACK, 26, 1, 1, 4);

    /* ---- chef hat (between ears) ---- */
    _drawChefHat(ctx, 15, 0, dir);

    /* ---- head ---- */
    _rect(ctx, P.BROWN, 7, 5, 18, 8);
    _rect(ctx, P.LIGHT_BROWN, 9, 6, 14, 5);
    _rect(ctx, P.BROWN, 8, 13, 16, 1);
    /* head outline */
    _rect(ctx, P.BLACK, 7, 5, 18, 1);
    _rect(ctx, P.BLACK, 7, 5, 1, 9);
    _rect(ctx, P.BLACK, 24, 5, 1, 9);
    _rect(ctx, P.BLACK, 8, 13, 16, 1);

    if (isFront) {
      /* ---- muzzle ---- */
      _rect(ctx, P.SKIN_MED, 10, 10, 12, 3);
      _rect(ctx, P.SKIN_LIGHT, 11, 10, 10, 2);

      /* ---- eyes ---- */
      _rect(ctx, P.BLACK, 10, 7, 4, 3);
      _rect(ctx, P.BLACK, 18, 7, 4, 3);
      /* iris */
      _rect(ctx, P.DARK_BROWN, 11, 7, 2, 2);
      _rect(ctx, P.DARK_BROWN, 19, 7, 2, 2);
      /* shine */
      _px(ctx, P.WHITE, 10, 7);
      _px(ctx, P.WHITE, 11, 7);
      _px(ctx, P.WHITE, 18, 7);
      _px(ctx, P.WHITE, 19, 7);

      /* ---- nose ---- */
      _rect(ctx, P.BLACK, 14, 10, 4, 2);
      _px(ctx, P.DARK_BROWN, 14, 10);
      _px(ctx, P.DARK_BROWN, 17, 10);

      /* ---- mouth ---- */
      _px(ctx, P.BLACK, 15, 12);
      _px(ctx, P.BLACK, 16, 12);
      _px(ctx, P.BLACK, 14, 12);
      _px(ctx, P.BLACK, 17, 12);

      /* ---- blue cap detail ---- */
      _rect(ctx, P.DARK_BLUE, 10, 5, 12, 2);
    } else {
      /* back of head */
      _rect(ctx, P.BROWN, 8, 6, 16, 7);
      _rect(ctx, P.DARK_BROWN, 10, 7, 12, 4);
    }

    /* ---- blue outfit ---- */
    _rect(ctx, P.LIGHT_BLUE, 8, 14, 16, 6);
    _rect(ctx, P.BLUE, 9, 14, 14, 2);
    _rect(ctx, P.DARK_BLUE, 8, 18, 16, 2);
    /* outfit outline */
    _rect(ctx, P.BLACK, 8, 14, 16, 1);
    _rect(ctx, P.BLACK, 8, 14, 1, 6);
    _rect(ctx, P.BLACK, 23, 14, 1, 6);

    /* ---- bow tie ---- */
    if (isFront) {
      _rect(ctx, P.BLUE, 11, 14, 3, 2);
      _rect(ctx, P.BLUE, 18, 14, 3, 2);
      _rect(ctx, P.WHITE, 14, 14, 4, 2);
      _rect(ctx, P.LIGHT_BLUE, 15, 14, 2, 2);
    }

    /* ---- arms ---- */
    _rect(ctx, P.BROWN, 6, 14, 2, 6);
    _rect(ctx, P.BROWN, 24, 14, 2, 6);
    _rect(ctx, P.DARK_BROWN, 6, 18, 2, 2);
    _rect(ctx, P.DARK_BROWN, 24, 18, 2, 2);
    /* paw pads */
    _px(ctx, P.SKIN_MED, 6, 19);
    _px(ctx, P.SKIN_MED, 25, 19);

    /* ---- legs ---- */
    const lo = (frame === 1) ? 1 : 0;
    _rect(ctx, P.BROWN, 10 - lo, 20, 5, 6);
    _rect(ctx, P.BROWN, 17 + lo, 20, 5, 6);
    _rect(ctx, P.DARK_BROWN, 10 - lo, 24, 5, 2);
    _rect(ctx, P.DARK_BROWN, 17 + lo, 24, 5, 2);
    /* paw pads on feet */
    _rect(ctx, P.SKIN_MED, 11 - lo, 25, 3, 1);
    _rect(ctx, P.SKIN_MED, 18 + lo, 25, 3, 1);
    /* foot outlines */
    _rect(ctx, P.BLACK, 10 - lo, 26, 5, 1);
    _rect(ctx, P.BLACK, 17 + lo, 26, 5, 1);

  } else {
    /* ---- SIDE VIEW (dir=3) ---- */

    /* ear */
    _rect(ctx, P.BROWN, 18, 1, 5, 4);
    _rect(ctx, P.PINK, 19, 2, 3, 2);
    _rect(ctx, P.BLACK, 18, 1, 5, 1);
    _rect(ctx, P.BLACK, 18, 1, 1, 4);
    _rect(ctx, P.BLACK, 22, 1, 1, 4);

    /* chef hat */
    _drawChefHat(ctx, 14, 0, 3);

    /* head */
    _rect(ctx, P.BROWN, 8, 5, 16, 8);
    _rect(ctx, P.LIGHT_BROWN, 10, 6, 12, 5);
    _rect(ctx, P.BLACK, 8, 5, 16, 1);
    _rect(ctx, P.BLACK, 8, 5, 1, 9);
    _rect(ctx, P.BLACK, 23, 5, 1, 9);
    _rect(ctx, P.BLACK, 9, 13, 14, 1);

    /* eye */
    _rect(ctx, P.BLACK, 18, 7, 4, 3);
    _rect(ctx, P.DARK_BROWN, 19, 7, 2, 2);
    _px(ctx, P.WHITE, 18, 7);
    _px(ctx, P.WHITE, 19, 7);

    /* muzzle */
    _rect(ctx, P.SKIN_MED, 20, 10, 4, 3);
    _rect(ctx, P.SKIN_LIGHT, 20, 10, 3, 2);
    /* nose */
    _rect(ctx, P.BLACK, 22, 10, 2, 1);
    /* mouth */
    _px(ctx, P.BLACK, 22, 12);

    /* blue outfit */
    _rect(ctx, P.LIGHT_BLUE, 10, 14, 12, 6);
    _rect(ctx, P.BLUE, 11, 14, 10, 2);
    _rect(ctx, P.DARK_BLUE, 10, 18, 12, 2);
    _rect(ctx, P.BLACK, 10, 14, 12, 1);
    _rect(ctx, P.BLACK, 10, 14, 1, 6);
    _rect(ctx, P.BLACK, 21, 14, 1, 6);

    /* bow tie side */
    _rect(ctx, P.BLUE, 19, 14, 2, 2);
    _px(ctx, P.WHITE, 20, 14);

    /* arm */
    _rect(ctx, P.BROWN, 20, 14, 2, 6);
    _rect(ctx, P.DARK_BROWN, 20, 18, 2, 2);

    /* legs */
    if (frame === 0) {
      _rect(ctx, P.BROWN, 12, 20, 4, 6);
      _rect(ctx, P.BROWN, 18, 20, 4, 6);
      _rect(ctx, P.DARK_BROWN, 12, 24, 4, 2);
      _rect(ctx, P.DARK_BROWN, 18, 24, 4, 2);
      _rect(ctx, P.BLACK, 12, 26, 4, 1);
      _rect(ctx, P.BLACK, 18, 26, 4, 1);
    } else {
      _rect(ctx, P.BROWN, 10, 20, 4, 6);
      _rect(ctx, P.BROWN, 20, 20, 4, 6);
      _rect(ctx, P.DARK_BROWN, 10, 24, 4, 2);
      _rect(ctx, P.DARK_BROWN, 20, 24, 4, 2);
      _rect(ctx, P.BLACK, 10, 26, 4, 1);
      _rect(ctx, P.BLACK, 20, 26, 4, 1);
    }
    /* paw pads */
    _rect(ctx, P.SKIN_MED, 13, 25, 2, 1);
    _rect(ctx, P.SKIN_MED, 19, 25, 2, 1);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   ROSEY — 32x32
   White cat, pink ears, pink bow on neck, big golden eyes,
   whiskers, tail, kawaii style
   --------------------------------------------------------------- */

function _drawRosey(dir, frame) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;

  if (dir === 0 || dir === 1) {
    const isFront = (dir === 0);

    /* ---- pointed ears ---- */
    /* left ear */
    _px(ctx, P.WHITE, 6, 0);
    _rect(ctx, P.WHITE, 5, 1, 3, 1);
    _rect(ctx, P.WHITE, 5, 2, 4, 2);
    _px(ctx, P.PINK, 6, 2);
    _px(ctx, P.PINK, 6, 3);
    _px(ctx, P.PINK_LIGHT, 7, 3);
    /* left ear outline */
    _px(ctx, P.BLACK, 6, 0);
    _px(ctx, P.BLACK, 5, 1);
    _px(ctx, P.BLACK, 4, 2);
    _px(ctx, P.BLACK, 4, 3);
    _px(ctx, P.BLACK, 8, 1);
    _px(ctx, P.BLACK, 8, 2);

    /* right ear */
    _px(ctx, P.WHITE, 25, 0);
    _rect(ctx, P.WHITE, 24, 1, 3, 1);
    _rect(ctx, P.WHITE, 23, 2, 4, 2);
    _px(ctx, P.PINK, 25, 2);
    _px(ctx, P.PINK, 25, 3);
    _px(ctx, P.PINK_LIGHT, 24, 3);
    /* right ear outline */
    _px(ctx, P.BLACK, 25, 0);
    _px(ctx, P.BLACK, 26, 1);
    _px(ctx, P.BLACK, 27, 2);
    _px(ctx, P.BLACK, 27, 3);
    _px(ctx, P.BLACK, 23, 1);
    _px(ctx, P.BLACK, 23, 2);

    /* ---- chef hat (between ears) ---- */
    _drawChefHat(ctx, 15, 0, dir);

    /* ---- head (white) ---- */
    _rect(ctx, P.WHITE, 7, 5, 18, 8);
    _rect(ctx, P.LIGHT_GRAY, 8, 11, 16, 2);
    _rect(ctx, P.WHITE, 8, 13, 16, 1);
    /* head outline */
    _rect(ctx, P.BLACK, 7, 5, 18, 1);
    _rect(ctx, P.BLACK, 7, 5, 1, 9);
    _rect(ctx, P.BLACK, 24, 5, 1, 9);
    _rect(ctx, P.BLACK, 8, 13, 16, 1);

    if (isFront) {
      /* ---- eyes — big golden cat eyes ---- */
      _rect(ctx, P.BLACK, 9, 7, 5, 4);
      _rect(ctx, P.BLACK, 18, 7, 5, 4);
      /* gold iris */
      _rect(ctx, P.GOLD, 10, 8, 3, 2);
      _rect(ctx, P.GOLD, 19, 8, 3, 2);
      _rect(ctx, P.GOLD_LIGHT, 10, 8, 2, 1);
      _rect(ctx, P.GOLD_LIGHT, 19, 8, 2, 1);
      /* cat slit pupil */
      _px(ctx, P.BLACK, 12, 8);
      _px(ctx, P.BLACK, 12, 9);
      _px(ctx, P.BLACK, 21, 8);
      _px(ctx, P.BLACK, 21, 9);
      /* shine */
      _px(ctx, P.WHITE, 10, 7);
      _px(ctx, P.WHITE, 11, 7);
      _px(ctx, P.WHITE, 19, 7);
      _px(ctx, P.WHITE, 20, 7);

      /* ---- nose (pink triangle) ---- */
      _px(ctx, P.PINK, 15, 10);
      _px(ctx, P.PINK, 16, 10);
      _px(ctx, P.HOT_PINK, 15, 11);
      _px(ctx, P.HOT_PINK, 16, 11);

      /* ---- mouth ---- */
      _px(ctx, P.PINK, 14, 12);
      _px(ctx, P.PINK, 17, 12);
      _px(ctx, P.BLACK, 15, 12);
      _px(ctx, P.BLACK, 16, 12);

      /* ---- whiskers ---- */
      _rect(ctx, P.LIGHT_GRAY, 3, 9, 4, 1);
      _rect(ctx, P.LIGHT_GRAY, 3, 11, 4, 1);
      _rect(ctx, P.LIGHT_GRAY, 25, 9, 4, 1);
      _rect(ctx, P.LIGHT_GRAY, 25, 11, 4, 1);
      _rect(ctx, P.MID_GRAY, 4, 10, 3, 1);
      _rect(ctx, P.MID_GRAY, 25, 10, 3, 1);
    } else {
      /* back of head */
      _rect(ctx, P.WHITE, 8, 6, 16, 7);
      _rect(ctx, P.LIGHT_GRAY, 10, 8, 12, 4);
    }

    /* ---- pink bow on neck ---- */
    _rect(ctx, P.PINK, 9, 13, 4, 3);
    _rect(ctx, P.PINK, 19, 13, 4, 3);
    _rect(ctx, P.HOT_PINK, 13, 13, 6, 3);
    _rect(ctx, P.PINK_LIGHT, 14, 14, 4, 1);
    /* bow outline */
    _rect(ctx, P.BLACK, 9, 13, 1, 3);
    _rect(ctx, P.BLACK, 22, 13, 1, 3);
    _rect(ctx, P.BLACK, 9, 16, 14, 1);

    /* ---- body (white) ---- */
    _rect(ctx, P.WHITE, 9, 16, 14, 5);
    _rect(ctx, P.LIGHT_GRAY, 10, 19, 12, 2);
    _rect(ctx, P.BLACK, 9, 16, 1, 5);
    _rect(ctx, P.BLACK, 22, 16, 1, 5);

    /* ---- tail ---- */
    _rect(ctx, P.WHITE, 24, 13, 2, 2);
    _rect(ctx, P.WHITE, 25, 11, 2, 2);
    _rect(ctx, P.WHITE, 26, 9, 2, 2);
    _px(ctx, P.PINK_LIGHT, 27, 9);
    _rect(ctx, P.BLACK, 28, 9, 1, 2);
    _rect(ctx, P.BLACK, 27, 11, 1, 1);
    _rect(ctx, P.BLACK, 26, 13, 1, 1);

    /* ---- legs ---- */
    const lo = (frame === 1) ? 1 : 0;
    _rect(ctx, P.WHITE, 10 - lo, 21, 4, 6);
    _rect(ctx, P.WHITE, 18 + lo, 21, 4, 6);
    _rect(ctx, P.LIGHT_GRAY, 10 - lo, 25, 4, 2);
    _rect(ctx, P.LIGHT_GRAY, 18 + lo, 25, 4, 2);
    /* paw tips (pink) */
    _rect(ctx, P.PINK, 10 - lo, 27, 4, 1);
    _rect(ctx, P.PINK, 18 + lo, 27, 4, 1);
    /* foot outlines */
    _rect(ctx, P.BLACK, 10 - lo, 27, 4, 1);
    _rect(ctx, P.BLACK, 18 + lo, 27, 4, 1);

  } else {
    /* ---- SIDE VIEW (dir=3) ---- */

    /* pointed ear */
    _px(ctx, P.WHITE, 20, 0);
    _rect(ctx, P.WHITE, 19, 1, 3, 1);
    _rect(ctx, P.WHITE, 18, 2, 4, 2);
    _px(ctx, P.PINK, 20, 2);
    _px(ctx, P.PINK, 19, 3);
    _px(ctx, P.BLACK, 20, 0);
    _px(ctx, P.BLACK, 21, 1);
    _px(ctx, P.BLACK, 22, 2);
    _px(ctx, P.BLACK, 22, 3);

    /* chef hat */
    _drawChefHat(ctx, 14, 0, 3);

    /* head */
    _rect(ctx, P.WHITE, 8, 5, 16, 8);
    _rect(ctx, P.LIGHT_GRAY, 9, 10, 14, 3);
    _rect(ctx, P.BLACK, 8, 5, 16, 1);
    _rect(ctx, P.BLACK, 8, 5, 1, 9);
    _rect(ctx, P.BLACK, 23, 5, 1, 9);
    _rect(ctx, P.BLACK, 9, 13, 14, 1);

    /* eye */
    _rect(ctx, P.BLACK, 18, 7, 4, 3);
    _rect(ctx, P.GOLD, 19, 7, 2, 2);
    _rect(ctx, P.GOLD_LIGHT, 19, 7, 1, 1);
    _px(ctx, P.BLACK, 20, 8);
    _px(ctx, P.WHITE, 18, 7);
    _px(ctx, P.WHITE, 19, 7);

    /* nose */
    _px(ctx, P.PINK, 22, 10);
    _px(ctx, P.HOT_PINK, 22, 11);

    /* whiskers */
    _rect(ctx, P.LIGHT_GRAY, 24, 9, 3, 1);
    _rect(ctx, P.LIGHT_GRAY, 24, 11, 3, 1);
    _px(ctx, P.MID_GRAY, 25, 10);

    /* bow */
    _rect(ctx, P.PINK, 14, 13, 4, 3);
    _rect(ctx, P.HOT_PINK, 18, 13, 3, 3);
    _rect(ctx, P.PINK_LIGHT, 15, 14, 2, 1);
    _rect(ctx, P.BLACK, 14, 16, 7, 1);

    /* body */
    _rect(ctx, P.WHITE, 9, 16, 12, 5);
    _rect(ctx, P.LIGHT_GRAY, 10, 19, 10, 2);
    _rect(ctx, P.BLACK, 9, 16, 1, 5);
    _rect(ctx, P.BLACK, 20, 16, 1, 5);

    /* tail */
    _rect(ctx, P.WHITE, 7, 14, 2, 2);
    _rect(ctx, P.WHITE, 5, 12, 2, 2);
    _rect(ctx, P.WHITE, 3, 10, 2, 2);
    _px(ctx, P.PINK_LIGHT, 3, 10);
    _rect(ctx, P.BLACK, 2, 10, 1, 2);
    _rect(ctx, P.BLACK, 4, 12, 1, 1);
    _rect(ctx, P.BLACK, 6, 14, 1, 1);

    /* legs */
    if (frame === 0) {
      _rect(ctx, P.WHITE, 11, 21, 4, 6);
      _rect(ctx, P.WHITE, 17, 21, 4, 6);
      _rect(ctx, P.LIGHT_GRAY, 11, 25, 4, 2);
      _rect(ctx, P.LIGHT_GRAY, 17, 25, 4, 2);
    } else {
      _rect(ctx, P.WHITE, 9, 21, 4, 6);
      _rect(ctx, P.WHITE, 19, 21, 4, 6);
      _rect(ctx, P.LIGHT_GRAY, 9, 25, 4, 2);
      _rect(ctx, P.LIGHT_GRAY, 19, 25, 4, 2);
    }
    /* paw tips */
    const lx1 = frame === 0 ? 11 : 9;
    const lx2 = frame === 0 ? 17 : 19;
    _rect(ctx, P.PINK, lx1, 27, 4, 1);
    _rect(ctx, P.PINK, lx2, 27, 4, 1);
    _rect(ctx, P.BLACK, lx1, 27, 4, 1);
    _rect(ctx, P.BLACK, lx2, 27, 4, 1);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   TEDDY — 32x32
   Brown bear, blue bow tie (NO honey jar), round ears,
   tummy patch, kawaii eyes
   --------------------------------------------------------------- */

function _drawTeddy(dir, frame) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;

  if (dir === 0 || dir === 1) {
    const isFront = (dir === 0);

    /* ---- round ears ---- */
    _rect(ctx, P.BROWN, 5, 1, 5, 4);
    _rect(ctx, P.BROWN, 22, 1, 5, 4);
    _rect(ctx, P.LIGHT_BROWN, 6, 2, 3, 2);
    _rect(ctx, P.LIGHT_BROWN, 23, 2, 3, 2);
    _rect(ctx, P.SKIN_MED, 7, 2, 2, 2);
    _rect(ctx, P.SKIN_MED, 23, 2, 2, 2);
    /* ear outlines */
    _rect(ctx, P.BLACK, 5, 1, 5, 1);
    _rect(ctx, P.BLACK, 5, 1, 1, 4);
    _rect(ctx, P.BLACK, 9, 1, 1, 4);
    _rect(ctx, P.BLACK, 22, 1, 5, 1);
    _rect(ctx, P.BLACK, 22, 1, 1, 4);
    _rect(ctx, P.BLACK, 26, 1, 1, 4);

    /* ---- chef hat ---- */
    _drawChefHat(ctx, 15, 0, dir);

    /* ---- head ---- */
    _rect(ctx, P.BROWN, 7, 5, 18, 8);
    _rect(ctx, P.LIGHT_BROWN, 9, 6, 14, 5);
    _rect(ctx, P.BROWN, 8, 13, 16, 1);
    /* head outline */
    _rect(ctx, P.BLACK, 7, 5, 18, 1);
    _rect(ctx, P.BLACK, 7, 5, 1, 9);
    _rect(ctx, P.BLACK, 24, 5, 1, 9);
    _rect(ctx, P.BLACK, 8, 13, 16, 1);

    if (isFront) {
      /* ---- muzzle ---- */
      _rect(ctx, P.SKIN_MED, 10, 10, 12, 3);
      _rect(ctx, P.SKIN_LIGHT, 11, 10, 10, 2);

      /* ---- eyes ---- */
      _rect(ctx, P.BLACK, 10, 7, 4, 3);
      _rect(ctx, P.BLACK, 18, 7, 4, 3);
      _rect(ctx, P.DARK_BROWN, 11, 7, 2, 2);
      _rect(ctx, P.DARK_BROWN, 19, 7, 2, 2);
      _px(ctx, P.WHITE, 10, 7);
      _px(ctx, P.WHITE, 11, 7);
      _px(ctx, P.WHITE, 18, 7);
      _px(ctx, P.WHITE, 19, 7);

      /* ---- nose ---- */
      _rect(ctx, P.BLACK, 14, 10, 4, 2);
      _px(ctx, P.DARK_BROWN, 14, 10);
      _px(ctx, P.DARK_BROWN, 17, 10);

      /* ---- smile ---- */
      _px(ctx, P.BLACK, 14, 12);
      _px(ctx, P.BLACK, 15, 12);
      _px(ctx, P.BLACK, 16, 12);
      _px(ctx, P.BLACK, 17, 12);

      /* ---- cheek blush ---- */
      _rect(ctx, P.PINK_LIGHT, 9, 10, 1, 1);
      _rect(ctx, P.PINK_LIGHT, 22, 10, 1, 1);
    } else {
      _rect(ctx, P.BROWN, 8, 6, 16, 7);
      _rect(ctx, P.DARK_BROWN, 10, 7, 12, 4);
    }

    /* ---- blue bow tie ---- */
    _rect(ctx, P.BLUE, 9, 13, 4, 2);
    _rect(ctx, P.BLUE, 19, 13, 4, 2);
    _rect(ctx, P.LIGHT_BLUE, 13, 13, 6, 2);
    _rect(ctx, P.WHITE, 15, 13, 2, 2);
    /* bow outline */
    _rect(ctx, P.BLACK, 9, 13, 1, 2);
    _rect(ctx, P.BLACK, 22, 13, 1, 2);

    /* ---- body ---- */
    _rect(ctx, P.BROWN, 8, 15, 16, 6);
    _rect(ctx, P.LIGHT_BROWN, 9, 15, 14, 5);
    _rect(ctx, P.DARK_BROWN, 8, 19, 16, 2);
    _rect(ctx, P.BLACK, 8, 15, 1, 6);
    _rect(ctx, P.BLACK, 23, 15, 1, 6);

    /* ---- tummy patch (front only) ---- */
    if (isFront) {
      _rect(ctx, P.SKIN_MED, 12, 16, 8, 4);
      _rect(ctx, P.SKIN_LIGHT, 13, 17, 6, 2);
    }

    /* ---- arms ---- */
    _rect(ctx, P.BROWN, 6, 15, 2, 6);
    _rect(ctx, P.BROWN, 24, 15, 2, 6);
    _rect(ctx, P.DARK_BROWN, 6, 19, 2, 2);
    _rect(ctx, P.DARK_BROWN, 24, 19, 2, 2);
    _px(ctx, P.SKIN_MED, 6, 20);
    _px(ctx, P.SKIN_MED, 25, 20);

    /* ---- legs ---- */
    const lo = (frame === 1) ? 1 : 0;
    _rect(ctx, P.BROWN, 10 - lo, 21, 5, 6);
    _rect(ctx, P.BROWN, 17 + lo, 21, 5, 6);
    _rect(ctx, P.DARK_BROWN, 10 - lo, 25, 5, 2);
    _rect(ctx, P.DARK_BROWN, 17 + lo, 25, 5, 2);
    _rect(ctx, P.SKIN_MED, 11 - lo, 26, 3, 1);
    _rect(ctx, P.SKIN_MED, 18 + lo, 26, 3, 1);
    _rect(ctx, P.BLACK, 10 - lo, 27, 5, 1);
    _rect(ctx, P.BLACK, 17 + lo, 27, 5, 1);

  } else {
    /* ---- SIDE VIEW (dir=3) ---- */

    /* ear */
    _rect(ctx, P.BROWN, 18, 1, 5, 4);
    _rect(ctx, P.SKIN_MED, 19, 2, 3, 2);
    _rect(ctx, P.BLACK, 18, 1, 5, 1);
    _rect(ctx, P.BLACK, 18, 1, 1, 4);
    _rect(ctx, P.BLACK, 22, 1, 1, 4);

    /* chef hat */
    _drawChefHat(ctx, 14, 0, 3);

    /* head */
    _rect(ctx, P.BROWN, 8, 5, 16, 8);
    _rect(ctx, P.LIGHT_BROWN, 10, 6, 12, 5);
    _rect(ctx, P.BLACK, 8, 5, 16, 1);
    _rect(ctx, P.BLACK, 8, 5, 1, 9);
    _rect(ctx, P.BLACK, 23, 5, 1, 9);
    _rect(ctx, P.BLACK, 9, 13, 14, 1);

    /* eye */
    _rect(ctx, P.BLACK, 18, 7, 4, 3);
    _rect(ctx, P.DARK_BROWN, 19, 7, 2, 2);
    _px(ctx, P.WHITE, 18, 7);
    _px(ctx, P.WHITE, 19, 7);

    /* muzzle */
    _rect(ctx, P.SKIN_MED, 20, 10, 4, 3);
    _rect(ctx, P.SKIN_LIGHT, 20, 10, 3, 2);
    _rect(ctx, P.BLACK, 22, 10, 2, 1);
    _px(ctx, P.BLACK, 22, 12);

    /* bow tie */
    _rect(ctx, P.BLUE, 18, 13, 3, 2);
    _rect(ctx, P.LIGHT_BLUE, 16, 13, 2, 2);
    _px(ctx, P.WHITE, 17, 13);

    /* body */
    _rect(ctx, P.BROWN, 10, 15, 12, 6);
    _rect(ctx, P.LIGHT_BROWN, 11, 15, 10, 5);
    _rect(ctx, P.DARK_BROWN, 10, 19, 12, 2);
    _rect(ctx, P.BLACK, 10, 15, 1, 6);
    _rect(ctx, P.BLACK, 21, 15, 1, 6);

    /* arm */
    _rect(ctx, P.BROWN, 20, 15, 2, 6);
    _rect(ctx, P.DARK_BROWN, 20, 19, 2, 2);

    /* legs */
    if (frame === 0) {
      _rect(ctx, P.BROWN, 12, 21, 4, 6);
      _rect(ctx, P.BROWN, 18, 21, 4, 6);
      _rect(ctx, P.DARK_BROWN, 12, 25, 4, 2);
      _rect(ctx, P.DARK_BROWN, 18, 25, 4, 2);
      _rect(ctx, P.BLACK, 12, 27, 4, 1);
      _rect(ctx, P.BLACK, 18, 27, 4, 1);
    } else {
      _rect(ctx, P.BROWN, 10, 21, 4, 6);
      _rect(ctx, P.BROWN, 20, 21, 4, 6);
      _rect(ctx, P.DARK_BROWN, 10, 25, 4, 2);
      _rect(ctx, P.DARK_BROWN, 20, 25, 4, 2);
      _rect(ctx, P.BLACK, 10, 27, 4, 1);
      _rect(ctx, P.BLACK, 20, 27, 4, 1);
    }
    _rect(ctx, P.SKIN_MED, 13, 26, 2, 1);
    _rect(ctx, P.SKIN_MED, 19, 26, 2, 1);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   CHARACTER FRAME ACCESSOR
   --------------------------------------------------------------- */
const _charDrawFn = {
  heartGirl: _drawHeartGirl,
  keyPaw:    _drawKeyPaw,
  rosey:     _drawRosey,
  teddy:     _drawTeddy
};

/* ---------------------------------------------------------------
   ITEM SPRITE BUILDERS  (16x16 each)
   --------------------------------------------------------------- */

function _drawItem(type) {
  const { canvas, ctx } = _makeCanvas(16, 16);
  const P = PALETTE;

  switch (type) {

    /* ---- bread (slice of white bread, rounded top) ---- */
    case ITEM.BREAD:
      /* outline */
      _rect(ctx, P.BLACK, 4, 2, 8, 1);
      _rect(ctx, P.BLACK, 3, 3, 1, 1); _rect(ctx, P.BLACK, 12, 3, 1, 1);
      _rect(ctx, P.BLACK, 2, 4, 1, 9);
      _rect(ctx, P.BLACK, 13, 4, 1, 9);
      _rect(ctx, P.BLACK, 3, 13, 10, 1);
      /* crust (golden brown border) */
      _rect(ctx, P.GOLD, 4, 3, 8, 1);
      _rect(ctx, P.GOLD, 3, 4, 10, 1);
      _rect(ctx, P.SKIN_MED, 3, 5, 10, 1);
      _rect(ctx, P.GOLD, 3, 11, 10, 2);
      _rect(ctx, P.GOLD, 3, 6, 1, 5);
      _rect(ctx, P.GOLD, 12, 6, 1, 5);
      /* rounded top crust highlight */
      _rect(ctx, P.GOLD_LIGHT, 5, 3, 6, 1);
      /* inner crumb (soft cream) */
      _rect(ctx, P.CREAM, 4, 6, 8, 5);
      _rect(ctx, '#F5E8D0', 5, 7, 6, 3);
      /* crumb texture dots */
      _px(ctx, P.GOLD_LIGHT, 6, 7);
      _px(ctx, P.GOLD_LIGHT, 9, 8);
      _px(ctx, P.GOLD_LIGHT, 7, 9);
      break;

    /* ---- peanut butter (brown jar, tan lid, "PB" label) ---- */
    case ITEM.PEANUT_BUTTER:
      /* outline */
      _rect(ctx, P.BLACK, 5, 1, 6, 1);
      _rect(ctx, P.BLACK, 4, 2, 1, 12);
      _rect(ctx, P.BLACK, 11, 2, 1, 12);
      _rect(ctx, P.BLACK, 5, 14, 6, 1);
      /* lid (tan) */
      _rect(ctx, P.SKIN_MED, 5, 2, 6, 2);
      _rect(ctx, P.SKIN_LIGHT, 6, 2, 4, 1);
      /* jar body */
      _rect(ctx, P.BROWN, 5, 4, 6, 9);
      _rect(ctx, P.LIGHT_BROWN, 6, 5, 4, 7);
      /* label (cream rectangle) */
      _rect(ctx, P.CREAM, 5, 7, 6, 4);
      _rect(ctx, P.SKIN_LIGHT, 6, 8, 4, 2);
      /* "PB" text */
      /* P */
      _px(ctx, P.DARK_BROWN, 6, 8); _px(ctx, P.DARK_BROWN, 6, 9);
      _px(ctx, P.DARK_BROWN, 7, 8);
      /* B */
      _px(ctx, P.DARK_BROWN, 8, 8); _px(ctx, P.DARK_BROWN, 8, 9);
      _px(ctx, P.DARK_BROWN, 9, 8); _px(ctx, P.DARK_BROWN, 9, 9);
      /* jar highlight */
      _rect(ctx, '#C09868', 5, 5, 1, 2);
      break;

    /* ---- jelly (glass jar with purple jam, red lid) ---- */
    case ITEM.JELLY:
      /* outline */
      _rect(ctx, P.BLACK, 5, 1, 6, 1);
      _rect(ctx, P.BLACK, 4, 2, 1, 12);
      _rect(ctx, P.BLACK, 11, 2, 1, 12);
      _rect(ctx, P.BLACK, 5, 14, 6, 1);
      /* lid (red checkered cloth look) */
      _rect(ctx, P.HOT_PINK, 5, 2, 6, 2);
      _px(ctx, P.RED, 6, 2); _px(ctx, P.RED, 8, 2); _px(ctx, P.RED, 10, 2);
      /* jar body (glass-like) */
      _rect(ctx, P.PINK_LIGHT, 5, 4, 6, 9);
      /* jam inside */
      _rect(ctx, P.PURPLE, 5, 6, 6, 7);
      _rect(ctx, P.HOT_PINK, 6, 7, 4, 4);
      /* glass shine */
      _rect(ctx, P.WHITE, 5, 4, 1, 3);
      _px(ctx, P.WHITE, 6, 4);
      /* label */
      _rect(ctx, P.CREAM, 6, 9, 4, 2);
      /* "J" */
      _px(ctx, P.PURPLE, 7, 9); _px(ctx, P.PURPLE, 8, 9);
      _px(ctx, P.PURPLE, 8, 10);
      break;

    /* ---- cheese (triangular wedge with holes) ---- */
    case ITEM.CHEESE:
      /* outline — wedge shape */
      _rect(ctx, P.BLACK, 1, 11, 14, 1);
      _rect(ctx, P.BLACK, 1, 5, 1, 6);
      _rect(ctx, P.BLACK, 14, 5, 1, 6);
      /* diagonal top (step pattern for triangle) */
      _px(ctx, P.BLACK, 7, 3);
      _rect(ctx, P.BLACK, 6, 4, 1, 1); _rect(ctx, P.BLACK, 8, 4, 7, 1);
      _rect(ctx, P.BLACK, 4, 5, 2, 1);
      _rect(ctx, P.BLACK, 2, 6, 2, 1);
      /* body */
      _rect(ctx, P.YELLOW, 2, 6, 12, 5);
      _rect(ctx, P.YELLOW, 5, 5, 9, 1);
      _rect(ctx, P.YELLOW, 8, 4, 6, 1);
      /* top face (lighter) */
      _rect(ctx, P.GOLD_LIGHT, 8, 5, 6, 2);
      _rect(ctx, P.GOLD_LIGHT, 5, 6, 3, 1);
      /* rind edge */
      _rect(ctx, P.GOLD, 2, 10, 12, 1);
      /* holes */
      _rect(ctx, P.ORANGE, 4, 7, 2, 2);
      _px(ctx, P.GOLD, 4, 7);
      _rect(ctx, P.ORANGE, 9, 8, 2, 2);
      _px(ctx, P.GOLD, 9, 8);
      _px(ctx, P.ORANGE, 11, 6);
      break;

    /* ---- apple (round red with stem indent and leaf) ---- */
    case ITEM.APPLE:
      /* outline */
      _rect(ctx, P.BLACK, 5, 4, 6, 1);
      _rect(ctx, P.BLACK, 3, 5, 2, 1); _rect(ctx, P.BLACK, 11, 5, 2, 1);
      _rect(ctx, P.BLACK, 2, 6, 1, 5);
      _rect(ctx, P.BLACK, 13, 6, 1, 5);
      _rect(ctx, P.BLACK, 3, 11, 2, 1); _rect(ctx, P.BLACK, 11, 11, 2, 1);
      _rect(ctx, P.BLACK, 5, 12, 6, 1);
      /* body */
      _rect(ctx, P.RED, 3, 5, 10, 7);
      _rect(ctx, P.RED, 5, 4, 6, 1);
      /* indent at top */
      _px(ctx, P.BLACK, 7, 4); _px(ctx, P.BLACK, 8, 4);
      /* highlight (upper left) */
      _rect(ctx, P.RED_LIGHT, 4, 5, 3, 3);
      _px(ctx, '#FF7868', 5, 6);
      /* shine */
      _px(ctx, P.WHITE, 4, 6); _px(ctx, P.WHITE, 5, 5);
      /* shadow (lower right) */
      _rect(ctx, '#B02020', 9, 9, 3, 2);
      /* stem */
      _rect(ctx, P.DARK_BROWN, 8, 2, 1, 3);
      _px(ctx, P.BROWN, 8, 2);
      /* leaf */
      _rect(ctx, P.GREEN, 9, 2, 2, 1);
      _rect(ctx, P.GREEN, 10, 3, 2, 1);
      _px(ctx, P.MED_GREEN, 9, 2);
      break;

    /* ---- banana (curved crescent shape) ---- */
    case ITEM.BANANA:
      /* outline */
      _px(ctx, P.BLACK, 5, 1); _px(ctx, P.BLACK, 6, 1);
      _rect(ctx, P.BLACK, 4, 2, 1, 2);
      _rect(ctx, P.BLACK, 3, 4, 1, 5);
      _rect(ctx, P.BLACK, 4, 9, 1, 2);
      _rect(ctx, P.BLACK, 5, 11, 1, 2);
      _px(ctx, P.BLACK, 6, 13);
      /* right edge */
      _px(ctx, P.BLACK, 7, 1);
      _rect(ctx, P.BLACK, 8, 2, 1, 2);
      _rect(ctx, P.BLACK, 9, 4, 1, 2);
      _rect(ctx, P.BLACK, 10, 6, 1, 2);
      _rect(ctx, P.BLACK, 9, 8, 1, 2);
      _rect(ctx, P.BLACK, 8, 10, 1, 2);
      _px(ctx, P.BLACK, 7, 12);
      /* body (curved) */
      _rect(ctx, P.YELLOW, 5, 2, 3, 2);
      _rect(ctx, P.YELLOW, 4, 4, 5, 2);
      _rect(ctx, P.YELLOW, 4, 6, 6, 2);
      _rect(ctx, P.YELLOW, 5, 8, 4, 2);
      _rect(ctx, P.YELLOW, 6, 10, 2, 2);
      _px(ctx, P.YELLOW, 6, 12);
      /* highlight stripe */
      _rect(ctx, P.GOLD_LIGHT, 5, 3, 2, 8);
      _px(ctx, P.GOLD_LIGHT, 6, 11);
      /* brown tip top */
      _rect(ctx, P.DARK_BROWN, 5, 2, 2, 1);
      /* brown tip bottom */
      _px(ctx, P.DARK_BROWN, 6, 12);
      /* peel line */
      _px(ctx, P.GOLD, 7, 4); _px(ctx, P.GOLD, 8, 6);
      _px(ctx, P.GOLD, 7, 8);
      break;

    /* ---- lemon (oval with pointed tips, bumpy skin) ---- */
    case ITEM.LEMON:
      /* outline */
      _rect(ctx, P.BLACK, 4, 4, 8, 1);
      _rect(ctx, P.BLACK, 3, 5, 1, 1); _rect(ctx, P.BLACK, 12, 5, 1, 1);
      _rect(ctx, P.BLACK, 2, 6, 1, 3);
      _rect(ctx, P.BLACK, 13, 6, 1, 3);
      _rect(ctx, P.BLACK, 3, 9, 1, 1); _rect(ctx, P.BLACK, 12, 9, 1, 1);
      _rect(ctx, P.BLACK, 4, 10, 8, 1);
      /* pointed tips */
      _px(ctx, P.BLACK, 1, 7); _px(ctx, P.BLACK, 14, 7);
      _px(ctx, P.GOLD, 2, 7); _px(ctx, P.GOLD, 13, 7);
      /* body */
      _rect(ctx, P.YELLOW, 4, 5, 8, 1);
      _rect(ctx, P.YELLOW, 3, 6, 10, 3);
      _rect(ctx, P.YELLOW, 4, 9, 8, 1);
      /* highlight */
      _rect(ctx, P.GOLD_LIGHT, 4, 5, 5, 2);
      _px(ctx, P.WHITE, 5, 6);
      /* dimpled texture */
      _px(ctx, P.GOLD, 6, 8); _px(ctx, P.GOLD, 9, 7);
      _px(ctx, P.GOLD, 11, 8);
      /* nub on left tip */
      _px(ctx, P.DARK_GREEN, 3, 6);
      break;

    /* ---- sugar (white bag with blue label) ---- */
    case ITEM.SUGAR:
      /* outline */
      _rect(ctx, P.BLACK, 4, 2, 8, 1);
      _rect(ctx, P.BLACK, 3, 3, 1, 10);
      _rect(ctx, P.BLACK, 12, 3, 1, 10);
      _rect(ctx, P.BLACK, 4, 13, 8, 1);
      /* pinched top */
      _rect(ctx, P.BLACK, 5, 1, 6, 1);
      _px(ctx, P.LIGHT_GRAY, 6, 2); _px(ctx, P.LIGHT_GRAY, 9, 2);
      /* bag body */
      _rect(ctx, P.WHITE, 4, 3, 8, 10);
      _rect(ctx, '#F0F0F0', 5, 4, 6, 8);
      /* fold creases */
      _rect(ctx, P.LIGHT_GRAY, 4, 3, 8, 1);
      _px(ctx, P.LIGHT_GRAY, 7, 5);
      /* blue label */
      _rect(ctx, P.LIGHT_BLUE, 5, 6, 6, 4);
      _rect(ctx, P.SKY_BLUE, 6, 7, 4, 2);
      /* "S" letter */
      _px(ctx, P.WHITE, 7, 7); _px(ctx, P.WHITE, 8, 7);
      _px(ctx, P.WHITE, 7, 8);
      _px(ctx, P.WHITE, 8, 8); _px(ctx, P.WHITE, 7, 8);
      /* sugar granule sparkles */
      _px(ctx, P.WHITE, 5, 11); _px(ctx, P.WHITE, 10, 10);
      _px(ctx, P.WHITE, 8, 12);
      break;

    /* ---- lettuce (layered leafy ball) ---- */
    case ITEM.LETTUCE:
      /* outline */
      _rect(ctx, P.BLACK, 4, 3, 8, 1);
      _rect(ctx, P.BLACK, 3, 4, 1, 1); _rect(ctx, P.BLACK, 12, 4, 1, 1);
      _rect(ctx, P.BLACK, 2, 5, 1, 6);
      _rect(ctx, P.BLACK, 13, 5, 1, 6);
      _rect(ctx, P.BLACK, 3, 11, 1, 1); _rect(ctx, P.BLACK, 12, 11, 1, 1);
      _rect(ctx, P.BLACK, 4, 12, 8, 1);
      /* body */
      _rect(ctx, P.GREEN, 3, 4, 10, 8);
      _rect(ctx, P.GREEN, 4, 3, 8, 1);
      /* inner layers (lighter rings) */
      _rect(ctx, P.MED_GREEN, 4, 5, 8, 5);
      _rect(ctx, P.LIGHT_GREEN, 5, 6, 6, 3);
      _rect(ctx, '#E0FFE0', 6, 7, 4, 1);
      /* leaf tips on top */
      _px(ctx, P.DARK_GREEN, 4, 3); _px(ctx, P.DARK_GREEN, 7, 3);
      _px(ctx, P.DARK_GREEN, 11, 3);
      /* leaf vein lines */
      _px(ctx, P.DARK_GREEN, 5, 5);
      _px(ctx, P.DARK_GREEN, 10, 6);
      _px(ctx, P.DARK_GREEN, 6, 9);
      /* ruffled edge dots */
      _px(ctx, P.MED_GREEN, 3, 6); _px(ctx, P.MED_GREEN, 12, 8);
      break;

    /* ---- tomato (round red with star-shaped calyx) ---- */
    case ITEM.TOMATO:
      /* outline */
      _rect(ctx, P.BLACK, 5, 5, 6, 1);
      _rect(ctx, P.BLACK, 3, 6, 2, 1); _rect(ctx, P.BLACK, 11, 6, 2, 1);
      _rect(ctx, P.BLACK, 2, 7, 1, 4);
      _rect(ctx, P.BLACK, 13, 7, 1, 4);
      _rect(ctx, P.BLACK, 3, 11, 2, 1); _rect(ctx, P.BLACK, 11, 11, 2, 1);
      _rect(ctx, P.BLACK, 5, 12, 6, 1);
      /* body */
      _rect(ctx, P.RED, 3, 6, 10, 6);
      _rect(ctx, P.RED, 5, 5, 6, 1);
      /* highlight */
      _rect(ctx, P.RED_LIGHT, 4, 6, 4, 3);
      _px(ctx, '#FF7868', 5, 7);
      /* shine */
      _px(ctx, P.WHITE, 4, 7); _px(ctx, P.WHITE, 5, 6);
      /* shadow bottom */
      _rect(ctx, '#B02020', 8, 10, 4, 1);
      /* calyx (star-shaped green top) */
      _px(ctx, P.GREEN, 5, 4); _px(ctx, P.GREEN, 10, 4);
      _rect(ctx, P.GREEN, 6, 3, 4, 2);
      _px(ctx, P.GREEN, 7, 2); _px(ctx, P.GREEN, 8, 2);
      _px(ctx, P.DARK_GREEN, 7, 3); _px(ctx, P.DARK_GREEN, 8, 3);
      /* stem nub */
      _px(ctx, P.DARK_GREEN, 7, 1); _px(ctx, P.DARK_GREEN, 8, 1);
      /* vertical crease lines */
      _px(ctx, '#C82020', 6, 8); _px(ctx, '#C82020', 10, 8);
      break;

    /* ---- chopped apple (red slices with cream flesh) ---- */
    case ITEM.CHOPPED_APPLE:
      /* slice 1 */
      _rect(ctx, P.RED, 1, 5, 5, 4);
      _rect(ctx, P.CREAM, 2, 6, 3, 2);
      _px(ctx, P.BLACK, 1, 5); _px(ctx, P.BLACK, 5, 5);
      /* slice 2 */
      _rect(ctx, P.RED, 7, 3, 5, 4);
      _rect(ctx, P.CREAM, 8, 4, 3, 2);
      _px(ctx, P.BLACK, 7, 3); _px(ctx, P.BLACK, 11, 3);
      /* slice 3 */
      _rect(ctx, P.RED, 4, 9, 5, 4);
      _rect(ctx, P.CREAM, 5, 10, 3, 2);
      _px(ctx, P.BLACK, 4, 9); _px(ctx, P.BLACK, 8, 9);
      /* seed detail */
      _px(ctx, P.DARK_BROWN, 3, 6); _px(ctx, P.DARK_BROWN, 9, 4);
      break;

    /* ---- chopped banana (round slices) ---- */
    case ITEM.CHOPPED_BANANA:
      /* slice 1 */
      _rect(ctx, P.YELLOW, 1, 5, 4, 4);
      _rect(ctx, P.CREAM, 2, 6, 2, 2);
      _rect(ctx, P.BLACK, 1, 5, 4, 1); _rect(ctx, P.BLACK, 1, 8, 4, 1);
      /* slice 2 */
      _rect(ctx, P.YELLOW, 6, 3, 4, 4);
      _rect(ctx, P.CREAM, 7, 4, 2, 2);
      _rect(ctx, P.BLACK, 6, 3, 4, 1); _rect(ctx, P.BLACK, 6, 6, 4, 1);
      /* slice 3 */
      _rect(ctx, P.YELLOW, 10, 7, 4, 4);
      _rect(ctx, P.CREAM, 11, 8, 2, 2);
      _rect(ctx, P.BLACK, 10, 7, 4, 1); _rect(ctx, P.BLACK, 10, 10, 4, 1);
      /* center dots */
      _px(ctx, P.GOLD_LIGHT, 2, 6); _px(ctx, P.GOLD_LIGHT, 7, 4);
      _px(ctx, P.GOLD_LIGHT, 11, 8);
      break;

    /* ---- chopped lemon (half-round slices) ---- */
    case ITEM.CHOPPED_LEMON:
      /* left half */
      _rect(ctx, P.YELLOW, 1, 5, 6, 5);
      _rect(ctx, P.GOLD_LIGHT, 2, 6, 4, 3);
      _rect(ctx, P.BLACK, 1, 5, 6, 1); _rect(ctx, P.BLACK, 1, 9, 6, 1);
      /* segment lines */
      _px(ctx, P.WHITE, 3, 7); _px(ctx, P.WHITE, 4, 6);
      /* right half */
      _rect(ctx, P.YELLOW, 9, 5, 6, 5);
      _rect(ctx, P.GOLD_LIGHT, 10, 6, 4, 3);
      _rect(ctx, P.BLACK, 9, 5, 6, 1); _rect(ctx, P.BLACK, 9, 9, 6, 1);
      /* segment lines */
      _px(ctx, P.WHITE, 11, 7); _px(ctx, P.WHITE, 12, 6);
      /* rind edge */
      _rect(ctx, P.GOLD, 1, 9, 6, 1);
      _rect(ctx, P.GOLD, 9, 9, 6, 1);
      break;

    /* ---- chopped lettuce (shredded leaf strips) ---- */
    case ITEM.CHOPPED_LETTUCE:
      /* pile of shredded leaves */
      _rect(ctx, P.GREEN, 2, 5, 5, 4);
      _rect(ctx, P.LIGHT_GREEN, 3, 6, 3, 2);
      _rect(ctx, P.MED_GREEN, 7, 4, 5, 4);
      _rect(ctx, P.LIGHT_GREEN, 8, 5, 3, 2);
      _rect(ctx, P.GREEN, 4, 9, 6, 3);
      _rect(ctx, P.LIGHT_GREEN, 5, 10, 4, 1);
      /* leaf vein dots */
      _px(ctx, P.DARK_GREEN, 3, 6); _px(ctx, P.DARK_GREEN, 8, 5);
      _px(ctx, P.DARK_GREEN, 6, 10);
      /* ragged edges */
      _px(ctx, P.GREEN, 1, 6); _px(ctx, P.MED_GREEN, 12, 5);
      break;

    /* ---- chopped tomato (wedge slices with seeds) ---- */
    case ITEM.CHOPPED_TOMATO:
      /* slice 1 */
      _rect(ctx, P.RED, 1, 5, 6, 5);
      _rect(ctx, P.RED_LIGHT, 2, 6, 4, 3);
      _rect(ctx, P.BLACK, 1, 5, 6, 1); _rect(ctx, P.BLACK, 1, 9, 6, 1);
      _px(ctx, P.ORANGE, 3, 7); _px(ctx, P.YELLOW, 4, 7);
      /* slice 2 */
      _rect(ctx, P.RED, 9, 4, 6, 5);
      _rect(ctx, P.RED_LIGHT, 10, 5, 4, 3);
      _rect(ctx, P.BLACK, 9, 4, 6, 1); _rect(ctx, P.BLACK, 9, 8, 6, 1);
      _px(ctx, P.ORANGE, 11, 6); _px(ctx, P.YELLOW, 12, 6);
      /* seed detail */
      _px(ctx, P.GOLD_LIGHT, 3, 8); _px(ctx, P.GOLD_LIGHT, 11, 7);
      break;

    /* ---- plate (oval white with rim) ---- */
    case ITEM.PLATE:
      /* outline */
      _rect(ctx, P.BLACK, 3, 3, 10, 1);
      _rect(ctx, P.BLACK, 2, 4, 1, 1); _rect(ctx, P.BLACK, 13, 4, 1, 1);
      _rect(ctx, P.BLACK, 1, 5, 1, 6);
      _rect(ctx, P.BLACK, 14, 5, 1, 6);
      _rect(ctx, P.BLACK, 2, 11, 1, 1); _rect(ctx, P.BLACK, 13, 11, 1, 1);
      _rect(ctx, P.BLACK, 3, 12, 10, 1);
      /* plate body */
      _rect(ctx, P.WHITE, 2, 4, 12, 8);
      _rect(ctx, P.WHITE, 3, 3, 10, 1);
      _rect(ctx, P.WHITE, 3, 11, 10, 1);
      /* inner well */
      _rect(ctx, '#F0F0F0', 4, 5, 8, 5);
      /* rim highlight top */
      _rect(ctx, '#FFFFFF', 4, 4, 8, 1);
      /* rim shadow bottom */
      _rect(ctx, P.LIGHT_GRAY, 4, 10, 8, 1);
      _rect(ctx, P.MID_GRAY, 3, 11, 10, 1);
      break;

    /* ---- cup (tall glass with handle) ---- */
    case ITEM.CUP:
      /* outline */
      _rect(ctx, P.BLACK, 4, 1, 8, 1);
      _rect(ctx, P.BLACK, 3, 2, 1, 12);
      _rect(ctx, P.BLACK, 12, 2, 1, 12);
      _rect(ctx, P.BLACK, 4, 14, 8, 1);
      /* body */
      _rect(ctx, P.WHITE, 4, 2, 8, 12);
      _rect(ctx, '#F0F0F0', 5, 3, 6, 10);
      /* rim */
      _rect(ctx, P.LIGHT_GRAY, 4, 2, 8, 1);
      _rect(ctx, '#FFFFFF', 5, 2, 6, 1);
      /* base */
      _rect(ctx, P.LIGHT_GRAY, 4, 13, 8, 1);
      /* glass shine */
      _rect(ctx, P.WHITE, 5, 4, 1, 6);
      /* handle */
      _rect(ctx, P.BLACK, 12, 5, 3, 1);
      _rect(ctx, P.BLACK, 14, 5, 1, 4);
      _rect(ctx, P.BLACK, 12, 9, 3, 1);
      _rect(ctx, P.WHITE, 12, 6, 2, 3);
      _rect(ctx, P.LIGHT_GRAY, 13, 7, 1, 1);
      break;

    /* ---- dirty plate (grimy plate with food scraps) ---- */
    case ITEM.DIRTY_PLATE:
      /* plate shape (dingy) */
      _rect(ctx, P.GRAY, 2, 4, 12, 8);
      _rect(ctx, P.GRAY, 3, 3, 10, 1);
      _rect(ctx, P.GRAY, 3, 11, 10, 1);
      _rect(ctx, P.LIGHT_GRAY, 2, 4, 12, 2);
      _rect(ctx, P.MID_GRAY, 4, 6, 8, 4);
      _rect(ctx, P.DARK_GRAY, 4, 10, 8, 1);
      /* food stains */
      _rect(ctx, P.BROWN, 5, 7, 3, 2);
      _px(ctx, P.DARK_BROWN, 9, 7); _px(ctx, P.DARK_BROWN, 10, 8);
      _px(ctx, P.GOLD, 7, 6); _px(ctx, P.DARK_GREEN, 8, 8);
      /* sauce smear */
      _rect(ctx, P.RED, 6, 9, 2, 1);
      break;

    /* ---- fire extinguisher (red cylinder, black handle, gauge, hose) ---- */
    case ITEM.EXTINGUISHER:
      /* outline */
      _rect(ctx, P.BLACK, 4, 3, 1, 11);
      _rect(ctx, P.BLACK, 11, 3, 1, 11);
      _rect(ctx, P.BLACK, 5, 14, 6, 1);
      _rect(ctx, P.BLACK, 5, 2, 6, 1);
      /* body (red cylinder) */
      _rect(ctx, P.RED, 5, 3, 6, 11);
      /* left highlight (cylindrical shading) */
      _rect(ctx, P.RED_LIGHT, 5, 4, 2, 8);
      _px(ctx, '#FF6050', 5, 5);
      /* right shadow */
      _rect(ctx, '#B02020', 10, 5, 1, 7);
      /* valve/head (black) */
      _rect(ctx, P.BLACK, 5, 2, 6, 2);
      _rect(ctx, P.DARK_GRAY, 6, 2, 4, 1);
      /* handle (yellow lever on top) */
      _rect(ctx, P.BLACK, 6, 0, 4, 1);
      _rect(ctx, P.YELLOW, 6, 0, 4, 2);
      _rect(ctx, P.GOLD, 7, 1, 2, 1);
      _rect(ctx, P.BLACK, 6, 2, 4, 1);
      /* pressure gauge (small circle, left side) */
      _rect(ctx, P.LIGHT_GRAY, 5, 5, 3, 3);
      _rect(ctx, P.WHITE, 6, 6, 1, 1);
      _px(ctx, P.GREEN, 6, 5);
      _rect(ctx, P.BLACK, 5, 5, 3, 1);
      _rect(ctx, P.BLACK, 5, 7, 3, 1);
      /* hose (right side, curving down) */
      _rect(ctx, P.DARK_GRAY, 11, 4, 2, 1);
      _rect(ctx, P.DARK_GRAY, 12, 5, 1, 3);
      _rect(ctx, P.GRAY, 12, 5, 1, 2);
      /* nozzle tip */
      _px(ctx, P.DARK_GRAY, 13, 5);
      _px(ctx, P.BLACK, 13, 4);
      /* label (white band) */
      _rect(ctx, P.WHITE, 5, 9, 6, 2);
      _rect(ctx, P.LIGHT_GRAY, 6, 9, 4, 2);
      /* base ring */
      _rect(ctx, P.DARK_GRAY, 5, 13, 6, 1);
      break;

    default:
      _rect(ctx, P.PURPLE, 0, 0, 16, 16);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   TILE SPRITE BUILDERS  (32x32 each)
   --------------------------------------------------------------- */

function _drawTileSprite(type, ingredientType) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;

  switch (type) {

    /* ---- floor (checkerboard with texture) ---- */
    case TILE.FLOOR:
      _rect(ctx, P.FLOOR_A, 0, 0, 32, 32);
      _rect(ctx, P.FLOOR_B, 0, 0, 16, 16);
      _rect(ctx, P.FLOOR_B, 16, 16, 16, 16);
      /* subtle texture dots */
      _px(ctx, P.FLOOR_C, 4, 4);
      _px(ctx, P.FLOOR_C, 12, 10);
      _px(ctx, P.FLOOR_C, 20, 6);
      _px(ctx, P.FLOOR_C, 28, 20);
      _px(ctx, P.FLOOR_C, 8, 24);
      _px(ctx, P.FLOOR_C, 24, 28);
      /* grout lines */
      _rect(ctx, P.FLOOR_C, 0, 15, 32, 2);
      _rect(ctx, P.FLOOR_C, 15, 0, 2, 32);
      break;

    /* ---- wall (brick pattern with mortar) ---- */
    case TILE.WALL:
      _rect(ctx, P.WALL_COLOR, 0, 0, 32, 32);
      /* mortar lines */
      _rect(ctx, P.WALL_DARK, 0, 0, 32, 1);
      _rect(ctx, P.WALL_DARK, 0, 7, 32, 1);
      _rect(ctx, P.WALL_DARK, 0, 15, 32, 1);
      _rect(ctx, P.WALL_DARK, 0, 23, 32, 1);
      _rect(ctx, P.WALL_DARK, 0, 31, 32, 1);
      /* vertical mortar (staggered) */
      _rect(ctx, P.WALL_DARK, 7, 0, 1, 8);
      _rect(ctx, P.WALL_DARK, 23, 0, 1, 8);
      _rect(ctx, P.WALL_DARK, 15, 8, 1, 8);
      _rect(ctx, P.WALL_DARK, 7, 16, 1, 8);
      _rect(ctx, P.WALL_DARK, 23, 16, 1, 8);
      _rect(ctx, P.WALL_DARK, 15, 24, 1, 8);
      /* brick highlights */
      _rect(ctx, P.WALL_LIGHT, 1, 1, 6, 1);
      _rect(ctx, P.WALL_LIGHT, 9, 1, 13, 1);
      _rect(ctx, P.WALL_LIGHT, 1, 8, 14, 1);
      _rect(ctx, P.WALL_LIGHT, 17, 8, 6, 1);
      _rect(ctx, P.WALL_LIGHT, 1, 16, 6, 1);
      _rect(ctx, P.WALL_LIGHT, 9, 16, 13, 1);
      _rect(ctx, P.WALL_LIGHT, 1, 24, 14, 1);
      _rect(ctx, P.WALL_LIGHT, 17, 24, 6, 1);
      break;

    /* ---- counter ---- */
    case TILE.COUNTER:
      /* counter top surface */
      _rect(ctx, P.COUNTER_TOP, 0, 0, 32, 20);
      _rect(ctx, P.COUNTER_LIGHT, 1, 1, 30, 4);
      /* edge highlight */
      _rect(ctx, P.COUNTER_LIGHT, 0, 0, 32, 1);
      /* front face */
      _rect(ctx, P.COUNTER_SIDE, 0, 20, 32, 12);
      _rect(ctx, P.COUNTER_DARK, 0, 20, 32, 2);
      /* wood grain lines on front */
      _rect(ctx, P.COUNTER_DARK, 8, 24, 1, 6);
      _rect(ctx, P.COUNTER_DARK, 24, 24, 1, 6);
      /* bottom edge */
      _rect(ctx, P.DARK_BROWN, 0, 31, 32, 1);
      break;

    /* ---- cutting board ---- */
    case TILE.CUTTING_BOARD:
      /* counter base */
      _rect(ctx, P.COUNTER_TOP, 0, 0, 32, 20);
      _rect(ctx, P.COUNTER_LIGHT, 1, 1, 30, 4);
      _rect(ctx, P.COUNTER_LIGHT, 0, 0, 32, 1);
      _rect(ctx, P.COUNTER_SIDE, 0, 20, 32, 12);
      _rect(ctx, P.COUNTER_DARK, 0, 20, 32, 2);
      _rect(ctx, P.DARK_BROWN, 0, 31, 32, 1);
      /* board */
      _rect(ctx, P.WOOD, 4, 4, 24, 14);
      _rect(ctx, P.WOOD_LIGHT, 5, 5, 22, 4);
      _rect(ctx, P.WOOD_DARK, 4, 4, 24, 2);
      _rect(ctx, P.WOOD_DARK, 4, 4, 2, 14);
      _rect(ctx, P.WOOD_DARKER, 4, 16, 24, 2);
      /* wood grain */
      _rect(ctx, P.WOOD_DARK, 10, 7, 1, 8);
      _rect(ctx, P.WOOD_DARK, 18, 7, 1, 8);
      /* knife */
      _rect(ctx, P.LIGHT_GRAY, 23, 6, 2, 8);
      _rect(ctx, P.WHITE, 23, 6, 1, 4);
      _rect(ctx, P.DARK_GRAY, 23, 4, 2, 2);
      _rect(ctx, P.DARK_BROWN, 23, 13, 2, 3);
      _rect(ctx, P.BROWN, 23, 14, 2, 1);
      break;

    /* ---- stove ---- */
    case TILE.STOVE:
      /* body */
      _rect(ctx, P.DARK_GRAY, 0, 0, 32, 32);
      _rect(ctx, P.GRAY, 2, 2, 28, 28);
      _rect(ctx, P.MID_GRAY, 3, 3, 26, 26);
      /* burner ring (outer) */
      _rect(ctx, P.RED, 7, 7, 18, 18);
      _rect(ctx, P.DARK_GRAY, 9, 9, 14, 14);
      /* inner glow */
      _rect(ctx, P.ORANGE, 11, 11, 10, 10);
      _rect(ctx, P.YELLOW, 13, 13, 6, 6);
      _rect(ctx, P.GRAY, 15, 15, 2, 2);
      /* burner grate lines */
      _rect(ctx, P.DARK_GRAY, 10, 15, 12, 2);
      _rect(ctx, P.DARK_GRAY, 15, 10, 2, 12);
      /* control knob */
      _rect(ctx, P.LIGHT_GRAY, 2, 28, 4, 2);
      _px(ctx, P.WHITE, 3, 28);
      /* metal rim */
      _rect(ctx, P.LIGHT_GRAY, 0, 0, 32, 1);
      _rect(ctx, P.LIGHT_GRAY, 0, 31, 32, 1);
      _rect(ctx, P.LIGHT_GRAY, 0, 0, 1, 32);
      _rect(ctx, P.LIGHT_GRAY, 31, 0, 1, 32);
      break;

    /* ---- plate station ---- */
    case TILE.PLATE_STATION:
      /* counter base */
      _rect(ctx, P.COUNTER_TOP, 0, 0, 32, 20);
      _rect(ctx, P.COUNTER_LIGHT, 1, 1, 30, 4);
      _rect(ctx, P.COUNTER_LIGHT, 0, 0, 32, 1);
      _rect(ctx, P.COUNTER_SIDE, 0, 20, 32, 12);
      _rect(ctx, P.COUNTER_DARK, 0, 20, 32, 2);
      _rect(ctx, P.DARK_BROWN, 0, 31, 32, 1);
      /* plate stack */
      _rect(ctx, P.WHITE, 8, 3, 16, 3);
      _rect(ctx, P.LIGHT_GRAY, 8, 6, 16, 1);
      _rect(ctx, P.WHITE, 8, 7, 16, 3);
      _rect(ctx, P.LIGHT_GRAY, 8, 10, 16, 1);
      _rect(ctx, P.WHITE, 8, 11, 16, 3);
      _rect(ctx, P.LIGHT_GRAY, 8, 14, 16, 1);
      /* plate rim highlights */
      _rect(ctx, P.WHITE, 9, 4, 14, 1);
      _rect(ctx, P.WHITE, 9, 8, 14, 1);
      _rect(ctx, P.WHITE, 9, 12, 14, 1);
      /* plate shadows */
      _rect(ctx, P.MID_GRAY, 8, 6, 16, 1);
      _rect(ctx, P.MID_GRAY, 8, 10, 16, 1);
      break;

    /* ---- serving window ---- */
    case TILE.SERVING_WINDOW:
      /* wall above */
      _rect(ctx, P.WALL_COLOR, 0, 0, 32, 10);
      _rect(ctx, P.WALL_LIGHT, 1, 1, 30, 1);
      /* frame */
      _rect(ctx, P.DARK_BROWN, 0, 10, 32, 4);
      _rect(ctx, P.BROWN, 1, 11, 30, 2);
      /* counter below */
      _rect(ctx, P.COUNTER_TOP, 0, 14, 32, 8);
      _rect(ctx, P.COUNTER_LIGHT, 1, 14, 30, 2);
      _rect(ctx, P.COUNTER_SIDE, 0, 22, 32, 10);
      _rect(ctx, P.COUNTER_DARK, 0, 22, 32, 2);
      _rect(ctx, P.DARK_BROWN, 0, 31, 32, 1);
      /* window opening */
      _rect(ctx, P.SKY_BLUE, 3, 1, 26, 9);
      _rect(ctx, P.LIGHT_BLUE, 5, 2, 22, 7);
      /* window shine */
      _rect(ctx, P.WHITE, 6, 3, 2, 4);
      break;

    /* ---- sink ---- */
    case TILE.SINK:
      /* counter base */
      _rect(ctx, P.COUNTER_TOP, 0, 0, 32, 20);
      _rect(ctx, P.COUNTER_LIGHT, 1, 1, 30, 4);
      _rect(ctx, P.COUNTER_LIGHT, 0, 0, 32, 1);
      _rect(ctx, P.COUNTER_SIDE, 0, 20, 32, 12);
      _rect(ctx, P.COUNTER_DARK, 0, 20, 32, 2);
      _rect(ctx, P.DARK_BROWN, 0, 31, 32, 1);
      /* basin */
      _rect(ctx, P.LIGHT_GRAY, 5, 6, 22, 12);
      _rect(ctx, P.MID_GRAY, 6, 7, 20, 10);
      _rect(ctx, P.LIGHT_BLUE, 7, 8, 18, 8);
      _rect(ctx, P.SKY_BLUE, 8, 9, 16, 5);
      /* drain */
      _rect(ctx, P.DARK_GRAY, 14, 13, 4, 2);
      /* faucet */
      _rect(ctx, P.GRAY, 14, 2, 4, 6);
      _rect(ctx, P.LIGHT_GRAY, 14, 2, 2, 3);
      _rect(ctx, P.DARK_GRAY, 14, 7, 4, 1);
      /* water drops */
      _px(ctx, P.SKY_BLUE, 15, 8);
      _px(ctx, P.LIGHT_BLUE, 16, 9);
      break;

    /* ---- trash ---- */
    case TILE.TRASH:
      /* floor background */
      _rect(ctx, P.FLOOR_A, 0, 0, 32, 32);
      _rect(ctx, P.FLOOR_B, 0, 0, 16, 16);
      _rect(ctx, P.FLOOR_B, 16, 16, 16, 16);
      /* bin body */
      _rect(ctx, P.GRAY, 7, 6, 18, 20);
      _rect(ctx, P.MID_GRAY, 8, 8, 16, 16);
      /* lid */
      _rect(ctx, P.DARK_GRAY, 6, 4, 20, 4);
      _rect(ctx, P.GRAY, 7, 5, 18, 2);
      /* handle */
      _rect(ctx, P.LIGHT_GRAY, 13, 3, 6, 2);
      _rect(ctx, P.WHITE, 14, 3, 4, 1);
      /* vertical ridges */
      _rect(ctx, P.LIGHT_GRAY, 11, 10, 1, 12);
      _rect(ctx, P.LIGHT_GRAY, 16, 10, 1, 12);
      _rect(ctx, P.LIGHT_GRAY, 21, 10, 1, 12);
      /* bottom rim */
      _rect(ctx, P.DARK_GRAY, 7, 25, 18, 1);
      /* outline */
      _rect(ctx, P.BLACK, 7, 4, 18, 1);
      _rect(ctx, P.BLACK, 6, 5, 1, 21);
      _rect(ctx, P.BLACK, 25, 5, 1, 21);
      _rect(ctx, P.BLACK, 7, 26, 18, 1);
      break;

    /* ---- ingredient box ---- */
    case TILE.INGREDIENT_BOX:
      /* crate body */
      _rect(ctx, P.WOOD, 2, 4, 28, 24);
      _rect(ctx, P.WOOD_LIGHT, 4, 6, 24, 8);
      _rect(ctx, P.WOOD_DARK, 2, 4, 28, 3);
      _rect(ctx, P.WOOD_DARK, 2, 4, 2, 24);
      _rect(ctx, P.WOOD_DARK, 28, 4, 2, 24);
      _rect(ctx, P.WOOD_DARKER, 2, 26, 28, 2);
      /* cross planks */
      _rect(ctx, P.WOOD_DARK, 14, 4, 4, 24);
      _rect(ctx, P.WOOD_DARK, 2, 14, 28, 3);
      /* nails */
      _px(ctx, P.LIGHT_GRAY, 4, 15);
      _px(ctx, P.LIGHT_GRAY, 26, 15);
      _px(ctx, P.LIGHT_GRAY, 15, 6);
      _px(ctx, P.LIGHT_GRAY, 15, 24);
      /* outline */
      _rect(ctx, P.BLACK, 2, 3, 28, 1);
      _rect(ctx, P.BLACK, 1, 4, 1, 24);
      _rect(ctx, P.BLACK, 30, 4, 1, 24);
      _rect(ctx, P.BLACK, 2, 28, 28, 1);
      /* if ingredient type known, draw icon (16x16) centred */
      if (ingredientType) {
        const itemCanvas = _drawItem(ingredientType);
        ctx.drawImage(itemCanvas, 8, 8);
      }
      break;

    /* ---- fire extinguisher station ---- */
    case TILE.EXTINGUISHER:
      /* floor */
      _rect(ctx, P.FLOOR_A, 0, 0, 32, 32);
      _rect(ctx, P.FLOOR_B, 0, 0, 16, 16);
      _rect(ctx, P.FLOOR_B, 16, 16, 16, 16);
      /* tile lines */
      _rect(ctx, P.FLOOR_C, 0, 0, 32, 1);
      _rect(ctx, P.FLOOR_C, 0, 0, 1, 32);

      /* wall mount backplate */
      _rect(ctx, P.WALL_COLOR, 8, 0, 16, 7);
      _rect(ctx, P.WALL_LIGHT, 9, 1, 14, 2);
      _rect(ctx, P.WALL_DARK, 8, 6, 16, 1);
      /* metal bracket arms */
      _rect(ctx, P.GRAY, 9, 5, 4, 3);
      _rect(ctx, P.GRAY, 19, 5, 4, 3);
      _rect(ctx, P.LIGHT_GRAY, 10, 5, 2, 1);
      _rect(ctx, P.LIGHT_GRAY, 20, 5, 2, 1);

      /* extinguisher body outline */
      _rect(ctx, P.BLACK, 9, 5, 1, 22);
      _rect(ctx, P.BLACK, 22, 5, 1, 22);
      _rect(ctx, P.BLACK, 10, 26, 12, 1);
      /* red cylinder */
      _rect(ctx, P.RED, 10, 7, 12, 19);
      /* cylindrical shading — left highlight */
      _rect(ctx, P.RED_LIGHT, 10, 8, 3, 15);
      _rect(ctx, '#FF6050', 11, 9, 1, 10);
      /* right shadow */
      _rect(ctx, '#B02020', 20, 9, 2, 14);

      /* valve / head */
      _rect(ctx, P.BLACK, 10, 5, 12, 3);
      _rect(ctx, P.DARK_GRAY, 11, 5, 10, 2);
      _rect(ctx, P.GRAY, 12, 5, 8, 1);

      /* handle (yellow lever) */
      _rect(ctx, P.BLACK, 12, 1, 8, 1);
      _rect(ctx, P.YELLOW, 12, 1, 8, 4);
      _rect(ctx, P.GOLD, 13, 2, 6, 2);
      _rect(ctx, P.GOLD_LIGHT, 14, 2, 4, 1);
      _rect(ctx, P.BLACK, 12, 5, 8, 1);

      /* pressure gauge (left side) */
      _rect(ctx, P.BLACK, 11, 10, 5, 5);
      _rect(ctx, P.LIGHT_GRAY, 12, 11, 3, 3);
      _rect(ctx, P.WHITE, 12, 11, 2, 2);
      _px(ctx, P.GREEN, 13, 12);
      _px(ctx, P.RED, 13, 11);

      /* hose (right side, curving down from valve) */
      _rect(ctx, P.BLACK, 22, 7, 3, 2);
      _rect(ctx, P.DARK_GRAY, 22, 7, 2, 1);
      _rect(ctx, P.BLACK, 24, 8, 2, 7);
      _rect(ctx, P.DARK_GRAY, 24, 8, 1, 6);
      _rect(ctx, P.GRAY, 24, 9, 1, 4);
      /* nozzle */
      _rect(ctx, P.BLACK, 23, 14, 4, 2);
      _rect(ctx, P.DARK_GRAY, 24, 14, 2, 1);

      /* label (white band with text) */
      _rect(ctx, P.WHITE, 11, 16, 10, 5);
      _rect(ctx, P.LIGHT_GRAY, 12, 17, 8, 3);
      /* "FIRE" text suggestion */
      _px(ctx, P.RED, 13, 18); _px(ctx, P.RED, 14, 18);
      _px(ctx, P.RED, 16, 18); _px(ctx, P.RED, 17, 18);

      /* base ring */
      _rect(ctx, P.BLACK, 10, 25, 12, 1);
      _rect(ctx, P.DARK_GRAY, 10, 24, 12, 1);
      _rect(ctx, P.GRAY, 11, 24, 10, 1);
      break;

    default:
      _rect(ctx, P.PURPLE, 0, 0, 32, 32);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   SPECIAL SPRITES — fire (32x32), stars (16x16), dishes (16x16)
   --------------------------------------------------------------- */

/** Fire animation frame (32x32). */
function _drawFire(frame) {
  const { canvas, ctx } = _makeCanvas(32, 32);
  const P = PALETTE;
  const shift = frame * 3;

  /* outer flame (red) */
  _rect(ctx, P.RED, 6, 12 - shift, 20, 20 + shift);
  _rect(ctx, P.RED, 8, 10 - shift, 16, 4);
  /* mid flame (orange) */
  _rect(ctx, P.ORANGE, 8, 10 - shift, 16, 16 + shift);
  _rect(ctx, P.ORANGE, 10, 8 - shift, 12, 4);
  /* inner flame (yellow) */
  _rect(ctx, P.YELLOW, 10, 8 - shift, 12, 10 + shift);
  _rect(ctx, P.YELLOW, 12, 6 - shift, 8, 4);
  /* hot core (white) */
  _rect(ctx, P.WHITE, 13, 12 - shift, 6, 6);
  _rect(ctx, P.CREAM, 14, 11 - shift, 4, 3);

  /* flicker tips */
  if (frame === 0) {
    _rect(ctx, P.YELLOW, 10, 7, 3, 3);
    _rect(ctx, P.RED, 22, 9, 2, 3);
    _px(ctx, P.ORANGE, 14, 5);
    _px(ctx, P.ORANGE, 17, 4);
  } else {
    _rect(ctx, P.YELLOW, 20, 6, 3, 3);
    _rect(ctx, P.RED, 8, 8, 2, 3);
    _px(ctx, P.ORANGE, 16, 3);
    _px(ctx, P.ORANGE, 13, 4);
  }

  /* embers */
  _px(ctx, P.YELLOW, 7 + frame * 4, 6);
  _px(ctx, P.ORANGE, 20 - frame * 3, 5);
  _px(ctx, P.RED, 12, 3 + frame * 2);
  return canvas;
}

/** Star / sparkle (16x16). */
function _drawStar(filled) {
  const { canvas, ctx } = _makeCanvas(16, 16);
  const P = PALETTE;
  const c1 = filled ? P.YELLOW : P.DARK_GRAY;
  const c2 = filled ? P.GOLD_LIGHT : P.MID_GRAY;
  const c3 = filled ? P.GOLD : P.GRAY;

  /* top point */
  _rect(ctx, c1, 7, 0, 2, 2);
  _rect(ctx, c1, 6, 2, 4, 2);
  /* upper body */
  _rect(ctx, c1, 4, 4, 8, 2);
  /* wide middle */
  _rect(ctx, c1, 0, 5, 16, 3);
  _rect(ctx, c2, 1, 6, 14, 1);
  /* lower body */
  _rect(ctx, c1, 2, 8, 12, 2);
  _rect(ctx, c3, 3, 9, 10, 1);
  _rect(ctx, c1, 3, 10, 10, 1);
  _rect(ctx, c1, 4, 11, 8, 1);
  /* bottom points */
  _rect(ctx, c1, 2, 12, 3, 2);
  _rect(ctx, c1, 11, 12, 3, 2);
  _rect(ctx, c1, 2, 14, 2, 1);
  _rect(ctx, c1, 12, 14, 2, 1);
  _px(ctx, c1, 1, 15);
  _px(ctx, c1, 14, 15);
  /* center shine */
  if (filled) {
    _px(ctx, P.WHITE, 7, 5);
    _px(ctx, P.WHITE, 8, 5);
    _px(ctx, P.WHITE, 7, 6);
  }
  return canvas;
}

/* ---------------------------------------------------------------
   PLATED DISH SPRITES (16x16)
   --------------------------------------------------------------- */

function _drawDish(recipeId) {
  const { canvas, ctx } = _makeCanvas(16, 16);
  const P = PALETTE;

  /* plate base (oval with rim shading) */
  _rect(ctx, P.BLACK, 2, 7, 12, 1);
  _rect(ctx, P.BLACK, 1, 8, 1, 5);
  _rect(ctx, P.BLACK, 14, 8, 1, 5);
  _rect(ctx, P.BLACK, 2, 13, 12, 1);
  _rect(ctx, P.WHITE, 2, 8, 12, 5);
  _rect(ctx, '#F0F0F0', 3, 9, 10, 3);
  _rect(ctx, P.LIGHT_GRAY, 3, 12, 10, 1);

  switch (recipeId) {
    case 'pbj':
      /* triangular sandwich half on plate */
      /* top bread slice */
      _rect(ctx, P.GOLD, 2, 2, 12, 2);
      _rect(ctx, P.SKIN_MED, 2, 2, 12, 1);
      _rect(ctx, P.GOLD_LIGHT, 4, 2, 8, 1);
      /* PB layer */
      _rect(ctx, P.BROWN, 3, 4, 10, 1);
      _rect(ctx, P.LIGHT_BROWN, 4, 4, 8, 1);
      /* jelly layer (visible purple/pink) */
      _rect(ctx, P.PURPLE, 3, 5, 10, 1);
      _rect(ctx, P.HOT_PINK, 5, 5, 6, 1);
      /* bottom bread */
      _rect(ctx, P.GOLD, 2, 6, 12, 2);
      _rect(ctx, P.CREAM, 3, 7, 10, 1);
      /* cut diagonal (makes it look sliced) */
      _px(ctx, P.BLACK, 7, 3); _px(ctx, P.BLACK, 8, 4);
      /* outline top */
      _rect(ctx, P.BLACK, 2, 1, 12, 1);
      _rect(ctx, P.BLACK, 1, 2, 1, 6);
      _rect(ctx, P.BLACK, 14, 2, 1, 6);
      break;

    case 'fruitCup':
      /* clear glass cup with fruit visible */
      _rect(ctx, P.BLACK, 4, 0, 8, 1);
      _rect(ctx, P.BLACK, 3, 1, 1, 8);
      _rect(ctx, P.BLACK, 12, 1, 1, 8);
      _rect(ctx, P.WHITE, 4, 1, 8, 7);
      _rect(ctx, '#F0F0F0', 5, 2, 6, 5);
      /* fruit pieces inside */
      _rect(ctx, P.RED, 5, 3, 2, 2);
      _px(ctx, P.RED_LIGHT, 5, 3);
      _rect(ctx, P.YELLOW, 8, 3, 2, 2);
      _px(ctx, P.GOLD_LIGHT, 8, 3);
      _rect(ctx, P.RED, 6, 5, 2, 1);
      _rect(ctx, P.YELLOW, 9, 5, 1, 1);
      /* glass rim */
      _rect(ctx, P.LIGHT_GRAY, 4, 1, 8, 1);
      _rect(ctx, '#FFFFFF', 5, 1, 6, 1);
      /* glass base */
      _rect(ctx, P.LIGHT_GRAY, 4, 7, 8, 1);
      /* glass shine */
      _rect(ctx, P.WHITE, 4, 2, 1, 4);
      break;

    case 'grilledCheese':
      /* toasty golden sandwich with melted cheese */
      /* top bread (dark toasted) */
      _rect(ctx, P.DARK_BROWN, 2, 1, 12, 2);
      _rect(ctx, P.BROWN, 3, 2, 10, 1);
      /* grill marks */
      _px(ctx, '#5C3A1E', 4, 1); _px(ctx, '#5C3A1E', 7, 1);
      _px(ctx, '#5C3A1E', 10, 1);
      /* melted cheese oozing out */
      _rect(ctx, P.YELLOW, 3, 3, 10, 2);
      _rect(ctx, P.GOLD_LIGHT, 4, 4, 8, 1);
      /* cheese drip on side */
      _px(ctx, P.YELLOW, 4, 5); _px(ctx, P.YELLOW, 11, 5);
      /* bottom bread */
      _rect(ctx, P.GOLD, 2, 5, 12, 3);
      _rect(ctx, P.CREAM, 3, 6, 10, 1);
      _rect(ctx, P.SKIN_MED, 2, 5, 12, 1);
      /* outline */
      _rect(ctx, P.BLACK, 2, 0, 12, 1);
      _rect(ctx, P.BLACK, 1, 1, 1, 7);
      _rect(ctx, P.BLACK, 14, 1, 1, 7);
      break;

    case 'lemonade':
      /* tall glass of lemonade */
      ctx.clearRect(0, 0, 16, 16);
      /* glass outline */
      _rect(ctx, P.BLACK, 4, 0, 8, 1);
      _rect(ctx, P.BLACK, 3, 1, 1, 13);
      _rect(ctx, P.BLACK, 12, 1, 1, 13);
      _rect(ctx, P.BLACK, 4, 14, 8, 1);
      /* glass body */
      _rect(ctx, P.WHITE, 4, 1, 8, 13);
      _rect(ctx, '#F0F0F0', 5, 2, 6, 11);
      /* lemonade liquid */
      _rect(ctx, P.YELLOW, 5, 4, 6, 9);
      _rect(ctx, P.GOLD_LIGHT, 6, 5, 4, 7);
      /* ice cubes */
      _rect(ctx, P.WHITE, 6, 5, 2, 2);
      _rect(ctx, P.SKY_BLUE, 6, 6, 1, 1);
      _rect(ctx, P.WHITE, 9, 7, 2, 2);
      _rect(ctx, P.SKY_BLUE, 9, 8, 1, 1);
      /* glass rim */
      _rect(ctx, P.LIGHT_GRAY, 4, 1, 8, 1);
      _rect(ctx, '#FFFFFF', 5, 1, 6, 1);
      /* glass shine */
      _rect(ctx, P.WHITE, 4, 3, 1, 6);
      /* lemon wedge on rim */
      _rect(ctx, P.YELLOW, 10, 0, 4, 3);
      _rect(ctx, P.GOLD_LIGHT, 11, 1, 2, 1);
      _px(ctx, P.BLACK, 10, 0); _px(ctx, P.BLACK, 13, 0);
      /* straw */
      _rect(ctx, P.RED, 5, 0, 1, 5);
      _rect(ctx, P.HOT_PINK, 5, 0, 1, 2);
      break;

    case 'veggieSandwich':
      /* sub roll with layers visible */
      /* top bread (rounded sub top) */
      _rect(ctx, P.GOLD, 2, 2, 12, 2);
      _rect(ctx, P.SKIN_MED, 2, 2, 12, 1);
      _rect(ctx, P.GOLD_LIGHT, 4, 2, 8, 1);
      /* lettuce layer (ruffled green) */
      _rect(ctx, P.GREEN, 3, 4, 10, 1);
      _rect(ctx, P.LIGHT_GREEN, 4, 4, 2, 1);
      _rect(ctx, P.LIGHT_GREEN, 8, 4, 2, 1);
      _px(ctx, P.MED_GREEN, 3, 4); _px(ctx, P.MED_GREEN, 12, 4);
      /* tomato slices (red circles) */
      _rect(ctx, P.RED, 4, 5, 2, 1); _rect(ctx, P.RED, 7, 5, 2, 1);
      _rect(ctx, P.RED, 10, 5, 2, 1);
      _px(ctx, P.RED_LIGHT, 5, 5); _px(ctx, P.RED_LIGHT, 8, 5);
      /* bottom bread */
      _rect(ctx, P.GOLD, 2, 6, 12, 2);
      _rect(ctx, P.CREAM, 3, 7, 10, 1);
      /* outline */
      _rect(ctx, P.BLACK, 2, 1, 12, 1);
      _rect(ctx, P.BLACK, 1, 2, 1, 6);
      _rect(ctx, P.BLACK, 14, 2, 1, 6);
      break;
  }
  return canvas;
}

/* ---------------------------------------------------------------
   PUBLIC API
   --------------------------------------------------------------- */

const Sprites = {
  /**
   * Initialise sprite cache. Must be called once before first frame.
   */
  init() {
    /* character sprites: 4 chars x 4 dirs x 2 frames */
    Object.keys(_charDrawFn).forEach(id => {
      const fn = _charDrawFn[id];
      [0, 1, 2, 3].forEach(dir => {
        [0, 1].forEach(frame => {
          if (dir === 2) {
            /* left = flipped right */
            const right = fn(3, frame);
            _store(`${id}_2_${frame}`, _flipH(right));
          } else {
            _store(`${id}_${dir}_${frame}`, fn(dir, frame));
          }
        });
      });
    });

    /* item sprites (16x16) */
    Object.values(ITEM).forEach(type => {
      _store(`item_${type}`, _drawItem(type));
    });

    /* tile sprites (32x32) */
    [TILE.FLOOR, TILE.WALL, TILE.COUNTER, TILE.CUTTING_BOARD,
     TILE.STOVE, TILE.PLATE_STATION, TILE.SERVING_WINDOW,
     TILE.SINK, TILE.TRASH, TILE.EXTINGUISHER].forEach(t => {
      _store(`tile_${t}`, _drawTileSprite(t, null));
    });

    /* fire frames (32x32) */
    _store('fire_0', _drawFire(0));
    _store('fire_1', _drawFire(1));

    /* stars (16x16) */
    _store('star_filled', _drawStar(true));
    _store('star_empty',  _drawStar(false));

    /* dish sprites (16x16) */
    RECIPES.forEach(r => {
      _store(`dish_${r.id}`, _drawDish(r.id));
    });
  },

  /**
   * Retrieve a cached sprite canvas.
   * @param {string} key - cache key (e.g. 'item_bread', 'tile_4')
   * @returns {HTMLCanvasElement|undefined}
   */
  get(key) {
    return _cache[key];
  },

  /**
   * Retrieve a character animation frame.
   * @param {string} charId - e.g. 'heartGirl'
   * @param {number} dir    - 0=down, 1=up, 2=left, 3=right
   * @param {number} frame  - 0 or 1
   * @returns {HTMLCanvasElement}
   */
  getCharFrame(charId, dir, frame) {
    return _cache[`${charId}_${dir}_${frame}`];
  },

  /**
   * Build an ingredient-box tile with the ingredient icon baked in.
   * @param {string} ingredientType - ITEM constant
   * @returns {HTMLCanvasElement}
   */
  getIngredientBox(ingredientType) {
    const key = `ib_${ingredientType}`;
    if (!_cache[key]) {
      _store(key, _drawTileSprite(TILE.INGREDIENT_BOX, ingredientType));
    }
    return _cache[key];
  }
};

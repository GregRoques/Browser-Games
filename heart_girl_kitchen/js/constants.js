/**
 * constants.js — Heart Girl's Kitchen
 * ====================================
 * All game-wide configuration, enumerations, recipes, level data,
 * and the SNES-inspired colour palette live here.
 * Nothing in this file has side-effects; every export is a frozen object
 * or a plain constant so the rest of the codebase can rely on immutability.
 */

/* ---------------------------------------------------------------
   GAME STATES — finite-state-machine labels
   --------------------------------------------------------------- */
const GAME_STATES = Object.freeze({
  TITLE:            'title',
  CHARACTER_SELECT: 'characterSelect',
  LEVEL_INTRO:      'levelIntro',
  PLAYING:          'playing',
  PAUSED:           'paused',
  LEVEL_COMPLETE:   'levelComplete',
  GAME_OVER:        'gameOver'
});

/* ---------------------------------------------------------------
   TILE TYPES — each cell on the kitchen grid is one of these
   --------------------------------------------------------------- */
const TILE = Object.freeze({
  FLOOR:        0,
  WALL:         1,
  COUNTER:      2,
  CUTTING_BOARD: 3,
  STOVE:        4,
  PLATE_STATION: 5,
  SERVING_WINDOW: 6,
  SINK:         7,
  TRASH:        8,
  INGREDIENT_BOX: 9,
  EXTINGUISHER: 10
});

/* ---------------------------------------------------------------
   DIRECTIONS
   --------------------------------------------------------------- */
const DIR = Object.freeze({
  NONE:  -1,
  DOWN:   0,
  UP:     1,
  LEFT:   2,
  RIGHT:  3,
  DOWN_LEFT: 4,
  DOWN_RIGHT: 5,
  UP_LEFT: 6,
  UP_RIGHT: 7
});

/* ---------------------------------------------------------------
   ITEM TYPES — things that can be picked up and carried
   --------------------------------------------------------------- */
const ITEM = Object.freeze({
  BREAD:    'bread',
  PEANUT_BUTTER: 'peanutButter',
  JELLY:    'jelly',
  CHEESE:   'cheese',
  APPLE:    'apple',
  BANANA:   'banana',
  LEMON:    'lemon',
  SUGAR:    'sugar',
  LETTUCE:  'lettuce',
  TOMATO:   'tomato',
  CHOPPED_APPLE:   'choppedApple',
  CHOPPED_BANANA:  'choppedBanana',
  CHOPPED_LEMON:   'choppedLemon',
  CHOPPED_LETTUCE: 'choppedLettuce',
  CHOPPED_TOMATO:  'choppedTomato',
  PLATE:        'plate',
  CUP:          'cup',
  DIRTY_PLATE:  'dirtyPlate',
  EXTINGUISHER: 'extinguisher'
});

/* ---------------------------------------------------------------
   ITEM META — which items can be chopped, what they produce
   --------------------------------------------------------------- */
const ITEM_META = Object.freeze({
  [ITEM.APPLE]:   { choppable: true, choppedResult: ITEM.CHOPPED_APPLE },
  [ITEM.BANANA]:  { choppable: true, choppedResult: ITEM.CHOPPED_BANANA },
  [ITEM.LEMON]:   { choppable: true, choppedResult: ITEM.CHOPPED_LEMON },
  [ITEM.LETTUCE]: { choppable: true, choppedResult: ITEM.CHOPPED_LETTUCE },
  [ITEM.TOMATO]:  { choppable: true, choppedResult: ITEM.CHOPPED_TOMATO },
  [ITEM.BREAD]:   { choppable: false },
  [ITEM.PEANUT_BUTTER]: { choppable: false },
  [ITEM.JELLY]:   { choppable: false },
  [ITEM.CHEESE]:  { choppable: false },
  [ITEM.SUGAR]:   { choppable: false },
});

/* ---------------------------------------------------------------
   RECIPES
   --------------------------------------------------------------- */
const RECIPES = Object.freeze([
  {
    id: 'pbj',
    name: 'PB & J',
    ingredients: [ITEM.BREAD, ITEM.PEANUT_BUTTER, ITEM.JELLY],
    needsCooking: false,
    points: 100,
    timeLimit: 65
  },
  {
    id: 'fruitCup',
    name: 'Fruit Cup',
    ingredients: [ITEM.CHOPPED_APPLE, ITEM.CHOPPED_BANANA],
    needsCooking: false,
    points: 150,
    timeLimit: 70
  },
  {
    id: 'grilledCheese',
    name: 'Grilled Cheese',
    ingredients: [ITEM.BREAD, ITEM.CHEESE],
    needsCooking: true,
    points: 200,
    timeLimit: 85
  },
  {
    id: 'lemonade',
    name: 'Lemonade',
    ingredients: [ITEM.CHOPPED_LEMON, ITEM.SUGAR],
    needsCooking: false,
    points: 120,
    useCup: true,
    timeLimit: 65
  },
  {
    id: 'veggieSandwich',
    name: 'Veggie Sub',
    ingredients: [ITEM.BREAD, ITEM.CHOPPED_LETTUCE, ITEM.CHOPPED_TOMATO],
    needsCooking: false,
    points: 180,
    timeLimit: 75
  }
]);

/* ---------------------------------------------------------------
   CHARACTER DEFINITIONS
   --------------------------------------------------------------- */
const CHARACTERS = Object.freeze([
  {
    id: 'heartGirl',
    name: 'Heart Girl',
    description: 'A brave princess who loves to cook!',
    npcPartner: 'rosey'
  },
  {
    id: 'keyPaw',
    name: 'Key Paw',
    description: 'A playful bear cub with big dreams!',
    npcPartner: 'teddy'
  },
  {
    id: 'rosey',
    name: 'Rosey',
    description: 'A graceful kitty with a rose in her heart!',
    npcPartner: 'heartGirl'
  },
  {
    id: 'teddy',
    name: 'Teddy',
    description: 'A sweet bear who gives the warmest hugs!',
    npcPartner: 'keyPaw'
  }
]);

/* ---------------------------------------------------------------
   LEVEL DEFINITIONS
   16 columns × 12 rows.
   KEY FIX: Every station/ingredient box now has at least one
   adjacent FLOOR tile so the player can reach it.
   Row 1 has floor gaps for serving-window access.
   Row 9 is a full floor row between bottom stations and ingredient
   boxes so ALL boxes are reachable.
   --------------------------------------------------------------- */
const F = TILE.FLOOR;
const W = TILE.WALL;
const C = TILE.COUNTER;
const CB = TILE.CUTTING_BOARD;
const ST = TILE.STOVE;
const PL = TILE.PLATE_STATION;
const SV = TILE.SERVING_WINDOW;
const SK = TILE.SINK;
const TR = TILE.TRASH;
const IB = TILE.INGREDIENT_BOX;
const EX = TILE.EXTINGUISHER;

const LEVELS = Object.freeze([
  /* ============================================================
     LEVEL 1 — Sandwich Shack (easy)
     ============================================================ */
  {
    name: 'Sandwich Shack',
    recipes: ['pbj', 'fruitCup'],
    timeLimit: 180,
    minOrders: 3,
    orderInterval: 12,
    maxOrders: 3,
    fireChance: 0,
    starThresholds: [200, 400, 600],
    playerStart: { col: 7, row: 5 },
    npcStart:    { col: 8, row: 5 },
    map: [
      [W,  W,  W,  W,  SV, SV, SV, SV, SV, SV, SV, SV, W,  W,  W,  W ],
      [W,  CB, CB, C,  F,  F,  F,  F,  F,  F,  F,  F,  C,  SK, C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  EX, F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  TR, W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  ST, ST, C,  C,  PL, F,  F,  F,  F,  F,  PL, C,  C,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  IB, IB, IB, IB, IB, IB, F,  F,  F,  IB, IB, IB, IB, IB, W ],
      [W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W ]
    ],
    ingredients: {
      '1,10':  ITEM.BREAD,
      '2,10':  ITEM.PEANUT_BUTTER,
      '3,10':  ITEM.JELLY,
      '4,10':  ITEM.APPLE,
      '5,10':  ITEM.BANANA,
      '6,10':  ITEM.BREAD,
      '10,10': ITEM.PEANUT_BUTTER,
      '11,10': ITEM.JELLY,
      '12,10': ITEM.APPLE,
      '13,10': ITEM.BANANA,
      '14,10': ITEM.BREAD
    }
  },

  /* ============================================================
     LEVEL 2 — Cozy Café (medium)
     ============================================================ */
  {
    name: 'Cozy Café',
    recipes: ['pbj', 'fruitCup', 'grilledCheese', 'lemonade'],
    timeLimit: 225,
    minOrders: 5,
    orderInterval: 10,
    maxOrders: 4,
    fireChance: 0.15,
    starThresholds: [400, 700, 1000],
    playerStart: { col: 7, row: 5 },
    npcStart:    { col: 8, row: 5 },
    map: [
      [W,  W,  SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, W,  W ],
      [W,  SK, SK, CB, CB, CB, F,  F,  F,  F,  F,  F,  C,  C,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  EX, F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  TR, W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  C,  C,  C,  C,  C,  C,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  ST, ST, ST, C,  PL, PL, F,  F,  F,  F,  C,  C,  C,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  IB, IB, IB, IB, IB, IB, IB, F,  IB, IB, IB, IB, IB, IB, W ],
      [W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W ]
    ],
    ingredients: {
      '1,10':  ITEM.BREAD,
      '2,10':  ITEM.PEANUT_BUTTER,
      '3,10':  ITEM.JELLY,
      '4,10':  ITEM.CHEESE,
      '5,10':  ITEM.APPLE,
      '6,10':  ITEM.BANANA,
      '7,10':  ITEM.LEMON,
      '9,10':  ITEM.SUGAR,
      '10,10': ITEM.BREAD,
      '11,10': ITEM.CHEESE,
      '12,10': ITEM.APPLE,
      '13,10': ITEM.BANANA,
      '14,10': ITEM.LEMON
    }
  },

  /* ============================================================
     LEVEL 3 — Grand Kitchen (hard)
     ============================================================ */
  {
    name: 'Grand Kitchen',
    recipes: ['pbj', 'fruitCup', 'grilledCheese', 'lemonade', 'veggieSandwich'],
    timeLimit: 270,
    minOrders: 7,
    orderInterval: 8,
    maxOrders: 5,
    fireChance: 0.25,
    starThresholds: [600, 1000, 1500],
    playerStart: { col: 7, row: 5 },
    npcStart:    { col: 8, row: 5 },
    map: [
      [W,  SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, SV, W ],
      [W,  SK, SK, CB, CB, CB, CB, F,  F,  F,  F,  C,  C,  C,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  EX, F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  TR, W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  C,  F,  F,  F,  C,  C,  F,  F,  C,  C,  F,  F,  F,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  ST, ST, ST, ST, PL, PL, F,  F,  F,  PL, C,  C,  C,  C,  W ],
      [W,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  F,  W ],
      [W,  IB, IB, IB, IB, IB, IB, IB, IB, IB, IB, IB, IB, IB, IB, W ],
      [W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W,  W ]
    ],
    ingredients: {
      '1,10':  ITEM.BREAD,
      '2,10':  ITEM.PEANUT_BUTTER,
      '3,10':  ITEM.JELLY,
      '4,10':  ITEM.CHEESE,
      '5,10':  ITEM.APPLE,
      '6,10':  ITEM.BANANA,
      '7,10':  ITEM.LEMON,
      '8,10':  ITEM.SUGAR,
      '9,10':  ITEM.LETTUCE,
      '10,10': ITEM.TOMATO,
      '11,10': ITEM.BREAD,
      '12,10': ITEM.CHEESE,
      '13,10': ITEM.LETTUCE,
      '14,10': ITEM.TOMATO
    }
  }
]);

/* ---------------------------------------------------------------
   CORE CONFIG — 32px SNES-style tiles
   --------------------------------------------------------------- */
const CONFIG = Object.freeze({
  CANVAS_W:        512,
  CANVAS_H:        480,
  TILE:            32,
  COLS:            16,
  ROWS_TOTAL:      15,
  HUD_ROWS:        3,
  KITCHEN_ROWS:    12,
  SCALE:           2,

  PLAYER_SPEED:    4.5,
  NPC_SPEED:       3.5,
  CHOP_PRESSES:    3,
  COOK_TIME:       5,
  BURN_TIME:       4,
  WASH_PRESSES:    3,
  FIRE_SPREAD_TIME: 8,
  ORDER_EXPIRE_PENALTY: -50,

  WALK_FRAME_RATE: 0.12,

  NPC_THINK_INTERVAL: 1.0,
  NPC_ACTION_DELAY: 0.3
});

/* ---------------------------------------------------------------
   SNES-STYLE COLOUR PALETTE
   --------------------------------------------------------------- */
const PALETTE = Object.freeze({
  TRANSPARENT: 'transparent',
  BLACK:       '#0F0F0F',
  WHITE:       '#FCFCFC',
  CREAM:       '#F8E8D0',
  SKIN_LIGHT:  '#F5C9A0',
  SKIN:        '#E8AD80',
  SKIN_MED:    '#D88858',
  SKIN_SHADOW: '#B87040',
  BROWN:       '#8B5E34',
  DARK_BROWN:  '#5C3A1E',
  LIGHT_BROWN: '#B08050',
  PINK:        '#F878B8',
  PINK_LIGHT:  '#FCA8D0',
  HOT_PINK:    '#E84088',
  PINK_SHADOW: '#C03070',
  RED:         '#D82800',
  RED_LIGHT:   '#F05030',
  ORANGE:      '#FC9838',
  YELLOW:      '#F8D800',
  GOLD:        '#E8A028',
  GOLD_LIGHT:  '#F8C848',
  GREEN:       '#00A844',
  DARK_GREEN:  '#005800',
  LIGHT_GREEN: '#B8F8B8',
  MED_GREEN:   '#40C870',
  BLUE:        '#3C74CF',
  LIGHT_BLUE:  '#6888FC',
  SKY_BLUE:    '#88D8F8',
  DARK_BLUE:   '#0058A8',
  TEAL:        '#40B0C0',
  PURPLE:      '#9858F8',
  GRAY:        '#7C7C7C',
  LIGHT_GRAY:  '#BCBCBC',
  MID_GRAY:    '#909090',
  DARK_GRAY:   '#3C3C3C',
  FLOOR_A:     '#F8E0C0',
  FLOOR_B:     '#ECDBB0',
  FLOOR_C:     '#E0D0A0',
  WALL_COLOR:  '#A8785C',
  WALL_LIGHT:  '#C09070',
  WALL_DARK:   '#886040',
  COUNTER_TOP: '#D8C8A8',
  COUNTER_LIGHT:'#E8D8B8',
  COUNTER_SIDE:'#A89078',
  COUNTER_DARK:'#907858',
  WOOD:        '#C89050',
  WOOD_LIGHT:  '#D8A060',
  WOOD_DARK:   '#986830',
  WOOD_DARKER: '#704820'
});

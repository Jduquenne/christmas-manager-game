export const COLORS = {
  BG: 0xf9fbff, // Neige Claire
  UI_BG: 0xa36c3d, // Bois Doux
  TEXT_MAIN: "#0F1E3D", // Bleu Nuit
  TEXT_LIGHT: "#FFFFFF", // Blanc
  ITEM_SELECTED: 0xffd700, // Or
  ACCENT: 0xd93848, // Rouge (Erreur/Danger)
  SUCCESS: 0x6fbf4a, // Vert (Succès)
  WARNING: 0xf2c94c, // Jaune (Patience moyenne)

  // Items
  ORANGE_CARROT: 0xea8a2d,
  BLUE_WATER: 0x4fa4ff,
  PINK_HUG: 0xff6fae,
};

export const NEEDS = {
  CARROT: "carrot",
  WATER: "water",
  HUG: "hug",
} as const;

export type NeedType = (typeof NEEDS)[keyof typeof NEEDS];

export const GAME_CONFIG = {
  MIN_REINDEER: 4,
  MAX_REINDEER: 6,
  MAX_LIVES: 3,
  MAX_PATIENCE_MS: 5000,
  MIN_NEED_DELAY_MS: 1000, // Capacité max de vitesse
  INITIAL_NEED_DELAY_MS: 3500, // Vitesse de départ
  DIFFICULTY_INCREMENT_INTERVAL_MS: 20000, // Augmente la difficulté toutes les 20s
};

export const REGISTRY_KEYS = {
  MUSIC_ON: "music_on",
  REINDEER_COUNT: "renne_count",
};

export const LOCALSTORAGE_KEYS = {
  HIGHSCORES: "reindeerHighscores",
};

export interface HoleConfig {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: "target" | "hazard";
}

export interface LevelConfig {
  id: string;
  name: string;
  theme: {
    primaryColor: string;
    secondaryColor: string;
    backgroundGradient: [string, string];
  };
  holes: HoleConfig[];
  targetSequence: string[];
  difficulty: {
    friction: number;
    gravityScale: number;
    joystickSensitivity: number;
  };
}

export const LEVELS: LevelConfig[] = [
  {
    id: "level1",
    name: "Training Ground",
    theme: {
      primaryColor: "#00D9FF",
      secondaryColor: "#FF6B35",
      backgroundGradient: ["#0A0E27", "#1A1F3A"],
    },
    holes: [
      { id: "h1", x: 0.5, y: 0.85, radius: 0.06, type: "target" },
      { id: "h2", x: 0.3, y: 0.65, radius: 0.05, type: "hazard" },
      { id: "h3", x: 0.7, y: 0.65, radius: 0.05, type: "hazard" },
      { id: "h4", x: 0.5, y: 0.55, radius: 0.055, type: "target" },
      { id: "h5", x: 0.2, y: 0.4, radius: 0.045, type: "hazard" },
      { id: "h6", x: 0.8, y: 0.4, radius: 0.045, type: "hazard" },
      { id: "h7", x: 0.5, y: 0.3, radius: 0.05, type: "target" },
      { id: "h8", x: 0.35, y: 0.15, radius: 0.04, type: "hazard" },
      { id: "h9", x: 0.65, y: 0.15, radius: 0.04, type: "hazard" },
      { id: "h10", x: 0.5, y: 0.08, radius: 0.055, type: "target" },
    ],
    targetSequence: ["h1", "h4", "h7", "h10"],
    difficulty: {
      friction: 0.985,
      gravityScale: 0.8,
      joystickSensitivity: 1.0,
    },
  },
  {
    id: "level2",
    name: "Hazard Valley",
    theme: {
      primaryColor: "#4ECDC4",
      secondaryColor: "#FF006E",
      backgroundGradient: ["#0F1630", "#1E2550"],
    },
    holes: [
      { id: "h1", x: 0.25, y: 0.88, radius: 0.055, type: "target" },
      { id: "h2", x: 0.75, y: 0.88, radius: 0.04, type: "hazard" },
      { id: "h3", x: 0.5, y: 0.75, radius: 0.04, type: "hazard" },
      { id: "h4", x: 0.15, y: 0.6, radius: 0.04, type: "hazard" },
      { id: "h5", x: 0.5, y: 0.6, radius: 0.05, type: "target" },
      { id: "h6", x: 0.85, y: 0.6, radius: 0.04, type: "hazard" },
      { id: "h7", x: 0.3, y: 0.45, radius: 0.035, type: "hazard" },
      { id: "h8", x: 0.7, y: 0.45, radius: 0.035, type: "hazard" },
      { id: "h9", x: 0.75, y: 0.3, radius: 0.05, type: "target" },
      { id: "h10", x: 0.25, y: 0.3, radius: 0.04, type: "hazard" },
      { id: "h11", x: 0.5, y: 0.18, radius: 0.035, type: "hazard" },
      { id: "h12", x: 0.25, y: 0.08, radius: 0.055, type: "target" },
    ],
    targetSequence: ["h1", "h5", "h9", "h12"],
    difficulty: {
      friction: 0.98,
      gravityScale: 1.0,
      joystickSensitivity: 0.9,
    },
  },
  {
    id: "level3",
    name: "The Gauntlet",
    theme: {
      primaryColor: "#FFD23F",
      secondaryColor: "#FF6B35",
      backgroundGradient: ["#12082A", "#251545"],
    },
    holes: [
      { id: "h1", x: 0.5, y: 0.9, radius: 0.05, type: "target" },
      { id: "h2", x: 0.2, y: 0.85, radius: 0.035, type: "hazard" },
      { id: "h3", x: 0.8, y: 0.85, radius: 0.035, type: "hazard" },
      { id: "h4", x: 0.35, y: 0.72, radius: 0.04, type: "hazard" },
      { id: "h5", x: 0.65, y: 0.72, radius: 0.04, type: "hazard" },
      { id: "h6", x: 0.15, y: 0.58, radius: 0.045, type: "target" },
      { id: "h7", x: 0.5, y: 0.58, radius: 0.035, type: "hazard" },
      { id: "h8", x: 0.85, y: 0.58, radius: 0.035, type: "hazard" },
      { id: "h9", x: 0.3, y: 0.44, radius: 0.035, type: "hazard" },
      { id: "h10", x: 0.7, y: 0.44, radius: 0.035, type: "hazard" },
      { id: "h11", x: 0.85, y: 0.32, radius: 0.045, type: "target" },
      { id: "h12", x: 0.5, y: 0.32, radius: 0.035, type: "hazard" },
      { id: "h13", x: 0.15, y: 0.32, radius: 0.035, type: "hazard" },
      { id: "h14", x: 0.35, y: 0.18, radius: 0.035, type: "hazard" },
      { id: "h15", x: 0.65, y: 0.18, radius: 0.035, type: "hazard" },
      { id: "h16", x: 0.5, y: 0.07, radius: 0.055, type: "target" },
    ],
    targetSequence: ["h1", "h6", "h11", "h16"],
    difficulty: {
      friction: 0.975,
      gravityScale: 1.2,
      joystickSensitivity: 0.85,
    },
  },
];

export const GAME_CONSTANTS = {
  BALL_RADIUS: 0.025,
  BAR_HEIGHT: 0.02,
  BAR_Y_POSITION: 0.92,
  BAR_VERTICAL_RANGE: 0.85,
  MAX_BAR_TILT: 0.15,
  GRAVITY: 0.0015,
  MAX_BALL_SPEED: 0.025,
  PLUG_DURATION_MS: 15000,
  INITIAL_LIVES: 3,
  COINS_PER_TARGET: 10,
  COINS_PER_LEVEL: 50,
};

export const SHOP_PRICES = {
  PLUG_COIN_COST: 50,
  UNLOCK_LEVEL_GEM_COST: 20,
  CONTINUE_COIN_COST: 30,
  CONTINUE_GEM_COST: 3,
};

# Labyrinth Arcade

A mobile game that recreates a mechanical arcade labyrinth/maze game where a ball bearing rolls on a horizontal metal bar. The player uses two virtual joysticks to control the tilt of the bar, guiding the ball into target holes while avoiding hazard holes.

## Overview

- **Purpose**: Arcade-style mobile game with tilt-based ball control
- **Current State**: MVP with 3 levels, shop system, and local persistence
- **Goals**: Fun, challenging gameplay with retro-futuristic aesthetic

## Recent Changes

- Initial implementation of game mechanics
- Created 3 playable levels with increasing difficulty
- Shop system with virtual currency (coins/gems)
- Plug power-up to temporarily block hazard holes

## Project Architecture

### Frontend Structure
```
client/
├── App.tsx                    # Root app with navigation
├── components/
│   ├── game/
│   │   ├── Joystick.tsx      # Dual joystick controls
│   │   ├── Playfield.tsx     # Game board with holes/ball/bar
│   │   ├── GameHUD.tsx       # Lives, coins, progress display
│   │   └── GameModals.tsx    # Pause, success, fail, game over modals
│   └── ...                    # Shared UI components
├── game/
│   ├── levels.ts             # Level configurations and constants
│   └── physics.ts            # Ball physics and collision detection
├── storage/
│   └── gameStorage.ts        # AsyncStorage persistence
├── screens/
│   ├── HomeScreen.tsx        # Main menu
│   ├── LevelSelectScreen.tsx # Level selection grid
│   ├── GameScreen.tsx        # Active gameplay
│   └── ShopScreen.tsx        # Purchase power-ups
└── navigation/
    └── RootStackNavigator.tsx # Stack navigation
```

### Key Files

- `client/game/levels.ts` - Level configurations, hole layouts, difficulty settings
- `client/game/physics.ts` - Ball movement, collision detection, joystick smoothing
- `client/storage/gameStorage.ts` - Save/load game progress
- `client/constants/theme.ts` - Colors, spacing, typography

## How to Run

```bash
npm install
npx expo start
```

Scan QR code with Expo Go app to test on device.

## How to Add a New Level

1. Open `client/game/levels.ts`
2. Add a new level to the `LEVELS` array:
```typescript
{
  id: "level4",
  name: "New Level Name",
  theme: {
    primaryColor: "#00D9FF",
    secondaryColor: "#FF6B35",
    backgroundGradient: ["#0A0E27", "#1A1F3A"],
  },
  holes: [
    { id: "h1", x: 0.5, y: 0.85, radius: 0.06, type: "target" },
    // x, y are normalized (0-1), radius is relative to playfield width
    // type: "target" or "hazard"
  ],
  targetSequence: ["h1"], // Order of target holes to complete
  difficulty: {
    friction: 0.985,      // Higher = more slippery (0.97-0.99)
    gravityScale: 1.0,    // Multiplier for ball acceleration
    joystickSensitivity: 1.0, // Control responsiveness
  },
}
```

## Difficulty/Price Constants

Located in `client/game/levels.ts`:

```typescript
export const GAME_CONSTANTS = {
  BALL_RADIUS: 0.025,
  BAR_HEIGHT: 0.02,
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
```

## User Preferences

- Dark theme only (arcade aesthetic)
- Portrait orientation locked
- Haptic feedback on actions

## Tech Stack

- React Native with Expo
- React Navigation (native stack)
- Reanimated for animations
- AsyncStorage for persistence
- No backend required

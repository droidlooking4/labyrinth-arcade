import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, StyleSheet, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  runOnJS,
} from "react-native-reanimated";

import { GameColors, Spacing } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { TouchBarControl } from "@/components/game/TouchBarControl";
import { Playfield } from "@/components/game/Playfield";
import { GameHUD } from "@/components/game/GameHUD";
import {
  PauseModal,
  SuccessModal,
  FailModal,
  GameOverModal,
  LevelCompleteModal,
} from "@/components/game/GameModals";
import { LEVELS, GAME_CONSTANTS, SHOP_PRICES, LevelConfig } from "@/game/levels";
import {
  BallState,
  BarState,
  createInitialBallState,
  createInitialBarState,
  updateBallPhysics,
  updateBarPhysics,
  updateBarDirectTouch,
  checkHoleCollision,
  getBallY,
} from "@/game/physics";
import { loadSettings, setControlMode, ControlMode } from "@/storage/settingsStorage";
import {
  loadGameData,
  saveGameData,
  GameSaveData,
  addCoins,
  spendCoins,
  spendGems,
  usePlug,
  unlockLevel,
} from "@/storage/gameStorage";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type GameRouteProp = RouteProp<RootStackParamList, "Game">;

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<GameRouteProp>();
  const { levelId } = route.params;

  const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];

  const [gameData, setGameData] = useState<GameSaveData | null>(null);
  const [ball, setBall] = useState<BallState>(createInitialBallState());
  const [bar, setBar] = useState<BarState>(createInitialBarState());
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [lives, setLives] = useState(GAME_CONSTANTS.INITIAL_LIVES);
  const [pluggedHoles, setPluggedHoles] = useState<Set<string>>(new Set());
  const [isPlugMode, setIsPlugMode] = useState(false);
  const [controlMode, setControlModeState] = useState<ControlMode>("bottom");

  const [isPaused, setIsPaused] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFail, setShowFail] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const leftJoystickValue = useRef(0);
  const rightJoystickValue = useRef(0);
  const directLeftY = useRef<number | null>(null);
  const directRightY = useRef<number | null>(null);
  const lastLeftY = useRef<number | null>(null);
  const lastRightY = useRef<number | null>(null);
  const lastFrameTime = useRef(Date.now());
  const gameLoopRef = useRef<number | null>(null);
  const isRunning = useRef(true);

  const screenShake = useSharedValue(0);

  useEffect(() => {
    loadGameData().then(setGameData);
    loadSettings().then((settings) => setControlModeState(settings.controlMode));
  }, []);

  const handleControlModeChange = useCallback(async (mode: ControlMode) => {
    setControlModeState(mode);
    await setControlMode(mode);
  }, []);

  const currentTargetId = level.targetSequence[currentTargetIndex];

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: screenShake.value }],
  }));

  const triggerShake = useCallback(() => {
    screenShake.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
  }, []);

  const resetBall = useCallback(() => {
    setBall(createInitialBallState());
    setBar(createInitialBarState());
    leftJoystickValue.current = 0;
    rightJoystickValue.current = 0;
    lastLeftY.current = null;
    lastRightY.current = null;
  }, []);

  const handleTargetHit = useCallback(async () => {
    isRunning.current = false;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    const coins = GAME_CONSTANTS.COINS_PER_TARGET;
    setCoinsEarned(coins);
    
    if (gameData) {
      const updated = await addCoins(coins);
      setGameData(updated);
    }
    
    if (currentTargetIndex >= level.targetSequence.length - 1) {
      const bonusCoins = GAME_CONSTANTS.COINS_PER_LEVEL;
      if (gameData) {
        const updated = await addCoins(bonusCoins);
        setGameData(updated);
        setCoinsEarned(coins + bonusCoins);
        
        const levelIndex = LEVELS.findIndex((l) => l.id === levelId);
        if (levelIndex < LEVELS.length - 1) {
          const nextLevelId = LEVELS[levelIndex + 1].id;
          await unlockLevel(nextLevelId);
        }
      }
      setShowLevelComplete(true);
    } else {
      setShowSuccess(true);
    }
  }, [currentTargetIndex, level, gameData, levelId]);

  const handleHazardHit = useCallback(() => {
    isRunning.current = false;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    triggerShake();
    
    const newLives = lives - 1;
    setLives(newLives);
    
    if (newLives <= 0) {
      setShowGameOver(true);
    } else {
      setShowFail(true);
    }
  }, [lives, triggerShake]);

  const controlModeRef = useRef(controlMode);
  controlModeRef.current = controlMode;

  const gameLoop = useCallback(() => {
    if (!isRunning.current) {
      gameLoopRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    const now = Date.now();
    const deltaTime = now - lastFrameTime.current;
    lastFrameTime.current = now;

    let newBar: BarState;
    if (controlModeRef.current === "direct") {
      const result = updateBarDirectTouch(
        bar,
        directLeftY.current,
        directRightY.current,
        lastLeftY.current,
        lastRightY.current,
        deltaTime
      );
      newBar = result.bar;
      lastLeftY.current = result.leftY;
      lastRightY.current = result.rightY;
    } else {
      newBar = updateBarPhysics(
        bar,
        leftJoystickValue.current,
        rightJoystickValue.current,
        deltaTime,
        level.difficulty.joystickSensitivity
      );
    }

    setBar(newBar);

    setBall((prevBall) => {
      const newBall = updateBallPhysics(
        prevBall,
        newBar,
        {
          friction: level.difficulty.friction,
          gravityScale: level.difficulty.gravityScale,
        },
        deltaTime
      );

      const ballY = getBallY(newBall.x, newBar);
      for (const hole of level.holes) {
        if (pluggedHoles.has(hole.id)) continue;

        if (checkHoleCollision(newBall.x, ballY, hole.x, hole.y, hole.radius)) {
          if (hole.id === currentTargetId) {
            runOnJS(handleTargetHit)();
          } else if (hole.type === "hazard") {
            runOnJS(handleHazardHit)();
          }
          break;
        }
      }

      return newBall;
    });

    gameLoopRef.current = requestAnimationFrame(gameLoop);
  }, [bar, level, pluggedHoles, currentTargetId, handleTargetHit, handleHazardHit]);

  useEffect(() => {
    isRunning.current = !isPaused && !showSuccess && !showFail && !showGameOver && !showLevelComplete;
    lastFrameTime.current = Date.now();
    gameLoopRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
    };
  }, [gameLoop, isPaused, showSuccess, showFail, showGameOver, showLevelComplete]);

  const handleLeftJoystick = useCallback((value: number) => {
    leftJoystickValue.current = value;
  }, []);

  const handleRightJoystick = useCallback((value: number) => {
    rightJoystickValue.current = value;
  }, []);

  const handleDirectLeftDrag = useCallback((y: number) => {
    directLeftY.current = y;
  }, []);

  const handleDirectRightDrag = useCallback((y: number) => {
    directRightY.current = y;
  }, []);

  const handleDirectLeftRelease = useCallback(() => {
    directLeftY.current = null;
  }, []);

  const handleDirectRightRelease = useCallback(() => {
    directRightY.current = null;
  }, []);

  const handleHoleTap = useCallback(async (holeId: string) => {
    if (!isPlugMode || !gameData || gameData.plugs <= 0) return;
    
    const hole = level.holes.find((h) => h.id === holeId);
    if (!hole || hole.type !== "hazard" || pluggedHoles.has(holeId)) return;
    
    const result = await usePlug();
    if (result) {
      setGameData(result);
      setPluggedHoles((prev) => new Set([...prev, holeId]));
      setIsPlugMode(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      setTimeout(() => {
        setPluggedHoles((prev) => {
          const newSet = new Set(prev);
          newSet.delete(holeId);
          return newSet;
        });
      }, GAME_CONSTANTS.PLUG_DURATION_MS);
    }
  }, [isPlugMode, gameData, level, pluggedHoles]);

  const handleSuccessContinue = useCallback(() => {
    setShowSuccess(false);
    setCurrentTargetIndex((prev) => prev + 1);
    resetBall();
    isRunning.current = true;
  }, [resetBall]);

  const handleFailRetry = useCallback(() => {
    setShowFail(false);
    resetBall();
    isRunning.current = true;
  }, [resetBall]);

  const handleRetryLevel = useCallback(() => {
    setShowGameOver(false);
    setLives(GAME_CONSTANTS.INITIAL_LIVES);
    setCurrentTargetIndex(0);
    resetBall();
    isRunning.current = true;
  }, [resetBall]);

  const handleContinueWithCoins = useCallback(async () => {
    if (!gameData) return;
    const result = await spendCoins(SHOP_PRICES.CONTINUE_COIN_COST);
    if (result) {
      setGameData(result);
      setShowGameOver(false);
      setLives(1);
      resetBall();
      isRunning.current = true;
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [gameData, resetBall]);

  const handleNextLevel = useCallback(() => {
    const levelIndex = LEVELS.findIndex((l) => l.id === levelId);
    if (levelIndex < LEVELS.length - 1) {
      navigation.replace("Game", { levelId: LEVELS[levelIndex + 1].id });
    } else {
      navigation.goBack();
    }
  }, [levelId, navigation]);

  const handleQuit = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const hasNextLevel = LEVELS.findIndex((l) => l.id === levelId) < LEVELS.length - 1;
  const canContinueWithCoins = (gameData?.coins ?? 0) >= SHOP_PRICES.CONTINUE_COIN_COST;
  const canContinueWithGems = (gameData?.gems ?? 0) >= SHOP_PRICES.CONTINUE_GEM_COST;

  return (
    <LinearGradient
      colors={[GameColors.background, "#151A3A"]}
      style={styles.container}
    >
      <Animated.View style={[styles.gameContainer, shakeStyle]}>
        <View style={[styles.hudContainer, { paddingTop: insets.top + Spacing.sm }]}>
          <GameHUD
            levelName={level.name}
            currentTarget={currentTargetIndex + 1}
            totalTargets={level.targetSequence.length}
            lives={lives}
            coins={gameData?.coins ?? 0}
            gems={gameData?.gems ?? 0}
            plugs={gameData?.plugs ?? 0}
            onPause={() => setIsPaused(true)}
            onPlugSelect={() => setIsPlugMode(!isPlugMode)}
          />
        </View>

        <View style={styles.playfieldContainer}>
          <Playfield
            level={level}
            ball={ball}
            bar={bar}
            currentTargetId={currentTargetId}
            pluggedHoles={pluggedHoles}
            onHoleTap={handleHoleTap}
            directTouchMode={controlMode === "direct"}
            onDirectLeftDrag={handleDirectLeftDrag}
            onDirectRightDrag={handleDirectRightDrag}
            onDirectLeftRelease={handleDirectLeftRelease}
            onDirectRightRelease={handleDirectRightRelease}
          />
        </View>

        {controlMode === "bottom" ? (
          <View style={[styles.controlsContainer, { paddingBottom: insets.bottom }]}>
            <TouchBarControl side="left" onValueChange={handleLeftJoystick} />
            <TouchBarControl side="right" onValueChange={handleRightJoystick} />
          </View>
        ) : (
          <View style={[styles.directModeHint, { paddingBottom: insets.bottom }]} />
        )}
      </Animated.View>

      <PauseModal
        visible={isPaused}
        onResume={() => setIsPaused(false)}
        onQuit={handleQuit}
        controlMode={controlMode}
        onControlModeChange={handleControlModeChange}
      />

      <SuccessModal
        visible={showSuccess}
        coinsEarned={coinsEarned}
        onContinue={handleSuccessContinue}
      />

      <FailModal
        visible={showFail}
        livesRemaining={lives}
        onRetry={handleFailRetry}
      />

      <GameOverModal
        visible={showGameOver}
        coins={gameData?.coins ?? 0}
        gems={gameData?.gems ?? 0}
        onRetry={handleRetryLevel}
        onContinue={handleContinueWithCoins}
        onQuit={handleQuit}
        canContinueWithCoins={canContinueWithCoins}
        canContinueWithGems={canContinueWithGems}
      />

      <LevelCompleteModal
        visible={showLevelComplete}
        levelName={level.name}
        coinsEarned={coinsEarned}
        onNext={handleNextLevel}
        onQuit={handleQuit}
        hasNextLevel={hasNextLevel}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gameContainer: {
    flex: 1,
  },
  hudContainer: {
    zIndex: 10,
  },
  playfieldContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  controlsContainer: {
    height: 180,
    position: "relative",
  },
  directModeHint: {
    height: 40,
  },
});

import React, { useMemo } from "react";
import { View, StyleSheet, Dimensions, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { GameColors } from "@/constants/theme";
import { HoleConfig, LevelConfig, GAME_CONSTANTS } from "@/game/levels";
import { BallState, BarState, getBarYAtPosition, getBallY } from "@/game/physics";
import { DirectBarControl } from "./DirectBarControl";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const PLAYFIELD_WIDTH = SCREEN_WIDTH - 40;
const PLAYFIELD_GAME_HEIGHT = SCREEN_HEIGHT * 0.55;
const TOUCH_ZONE_EXTRA = 35;
const PLAYFIELD_HEIGHT = PLAYFIELD_GAME_HEIGHT + TOUCH_ZONE_EXTRA;

interface PlayfieldProps {
  level: LevelConfig;
  ball: BallState;
  bar: BarState;
  currentTargetId: string;
  pluggedHoles: Set<string>;
  onHoleTap: (holeId: string) => void;
  directTouchMode?: boolean;
  onDirectLeftDrag?: (y: number) => void;
  onDirectRightDrag?: (y: number) => void;
  onDirectLeftRelease?: () => void;
  onDirectRightRelease?: () => void;
}

function Hole({
  hole,
  isTarget,
  isPlugged,
  onTap,
  themeColor,
}: {
  hole: HoleConfig;
  isTarget: boolean;
  isPlugged: boolean;
  onTap: () => void;
  themeColor: string;
}) {
  const pulseScale = useSharedValue(1);

  React.useEffect(() => {
    if (isTarget) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = 1;
    }
  }, [isTarget]);

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: isTarget ? 0.6 : 0,
  }));

  const holeRadius = hole.radius * PLAYFIELD_WIDTH;
  const holeX = hole.x * PLAYFIELD_WIDTH - holeRadius;
  const holeY = hole.y * PLAYFIELD_GAME_HEIGHT - holeRadius;

  return (
    <Pressable
      onPress={onTap}
      style={[
        styles.holeContainer,
        {
          left: holeX,
          top: holeY,
          width: holeRadius * 2,
          height: holeRadius * 2,
        },
      ]}
    >
      {isTarget ? (
        <Animated.View
          style={[
            styles.holeGlow,
            {
              width: holeRadius * 2.5,
              height: holeRadius * 2.5,
              borderRadius: holeRadius * 1.25,
              backgroundColor: themeColor,
            },
            glowStyle,
          ]}
        />
      ) : null}
      <View
        style={[
          styles.hole,
          {
            width: holeRadius * 2,
            height: holeRadius * 2,
            borderRadius: holeRadius,
            borderColor: isTarget
              ? themeColor
              : isPlugged
                ? GameColors.pluggedOutline
                : hole.type === "hazard"
                  ? GameColors.hazardOutline
                  : "transparent",
            backgroundColor: isPlugged
              ? GameColors.surfaceVariant
              : GameColors.hazardHole,
          },
        ]}
      >
        {isPlugged ? (
          <View style={styles.plugIndicator} />
        ) : null}
      </View>
    </Pressable>
  );
}

function Ball({ ball, bar }: { ball: BallState; bar: BarState }) {
  const ballSize = GAME_CONSTANTS.BALL_RADIUS * 2 * PLAYFIELD_WIDTH;
  const ballX = ball.x * PLAYFIELD_WIDTH - ballSize / 2;
  const ballY = getBallY(ball.x, bar) * PLAYFIELD_GAME_HEIGHT - ballSize / 2;

  return (
    <View
      style={[
        styles.ball,
        {
          left: ballX,
          top: ballY,
          width: ballSize,
          height: ballSize,
          borderRadius: ballSize / 2,
        },
      ]}
    >
      <LinearGradient
        colors={["#FFFFFF", GameColors.ball, "#A0A8C0"]}
        start={{ x: 0.2, y: 0.2 }}
        end={{ x: 0.8, y: 0.8 }}
        style={styles.ballGradient}
      />
      <View style={styles.ballHighlight} />
    </View>
  );
}

function Bar({ bar }: { bar: BarState }) {
  const barHeight = GAME_CONSTANTS.BAR_HEIGHT * PLAYFIELD_GAME_HEIGHT;
  const leftY = getBarYAtPosition(0, bar) * PLAYFIELD_GAME_HEIGHT;
  const rightY = getBarYAtPosition(1, bar) * PLAYFIELD_GAME_HEIGHT;
  const angle = Math.atan2(rightY - leftY, PLAYFIELD_WIDTH) * (180 / Math.PI);
  const centerY = (leftY + rightY) / 2;

  return (
    <View
      style={[
        styles.bar,
        {
          height: barHeight,
          top: centerY - barHeight / 2,
          transform: [{ rotate: `${angle}deg` }],
        },
      ]}
    >
      <LinearGradient
        colors={["#E8EBF0", GameColors.bar, "#8A8F9A"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.barGradient}
      />
      <View style={styles.barShine} />
    </View>
  );
}

export function Playfield({
  level,
  ball,
  bar,
  currentTargetId,
  pluggedHoles,
  onHoleTap,
  directTouchMode = false,
  onDirectLeftDrag,
  onDirectRightDrag,
  onDirectLeftRelease,
  onDirectRightRelease,
}: PlayfieldProps) {
  const leftY = getBarYAtPosition(0, bar);
  const rightY = getBarYAtPosition(1, bar);
  const centerY = (leftY + rightY) / 2;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={level.theme.backgroundGradient}
        style={styles.background}
      >
        <View style={styles.gridOverlay} />
        {level.holes.map((hole) => (
          <Hole
            key={hole.id}
            hole={hole}
            isTarget={hole.id === currentTargetId}
            isPlugged={pluggedHoles.has(hole.id)}
            onTap={() => onHoleTap(hole.id)}
            themeColor={level.theme.primaryColor}
          />
        ))}
        <Bar bar={bar} />
        <Ball ball={ball} bar={bar} />
        {directTouchMode && onDirectLeftDrag && onDirectRightDrag && onDirectLeftRelease && onDirectRightRelease ? (
          <DirectBarControl
            barCenterY={centerY}
            barLeftY={leftY}
            barRightY={rightY}
            onLeftDrag={onDirectLeftDrag}
            onRightDrag={onDirectRightDrag}
            onLeftRelease={onDirectLeftRelease}
            onRightRelease={onDirectRightRelease}
          />
        ) : null}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: PLAYFIELD_WIDTH,
    height: PLAYFIELD_HEIGHT,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 3,
    borderColor: GameColors.surfaceVariant,
  },
  background: {
    flex: 1,
    position: "relative",
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.05,
  },
  holeContainer: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
  },
  hole: {
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
  holeGlow: {
    position: "absolute",
  },
  plugIndicator: {
    width: "60%",
    height: "60%",
    borderRadius: 999,
    backgroundColor: GameColors.pluggedOutline,
    opacity: 0.8,
  },
  ball: {
    position: "absolute",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  ballGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
  },
  ballHighlight: {
    position: "absolute",
    top: "10%",
    left: "15%",
    width: "30%",
    height: "30%",
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
  },
  bar: {
    position: "absolute",
    left: 10,
    right: 10,
    overflow: "hidden",
    borderRadius: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  barGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  barShine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "30%",
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
});

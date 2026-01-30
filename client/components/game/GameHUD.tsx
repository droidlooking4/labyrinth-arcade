import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  withSequence,
  withTiming,
  useSharedValue,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

interface GameHUDProps {
  levelName: string;
  currentTarget: number;
  totalTargets: number;
  lives: number;
  coins: number;
  gems: number;
  plugs: number;
  onPause: () => void;
  onPlugSelect: () => void;
}

function Heart({ filled, index }: { filled: boolean; index: number }) {
  return (
    <Feather
      name="heart"
      size={22}
      color={filled ? GameColors.error : GameColors.surfaceVariant}
      style={[
        styles.heart,
        filled && { 
          shadowColor: GameColors.error,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.5,
          shadowRadius: 4,
        }
      ]}
    />
  );
}

export function GameHUD({
  levelName,
  currentTarget,
  totalTargets,
  lives,
  coins,
  gems,
  plugs,
  onPause,
  onPlugSelect,
}: GameHUDProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.levelInfo}>
          <ThemedText style={styles.levelName}>{levelName}</ThemedText>
          <View style={styles.progressBadge}>
            <ThemedText style={styles.progressText}>
              {currentTarget}/{totalTargets}
            </ThemedText>
          </View>
        </View>
        <Pressable onPress={onPause} style={styles.pauseButton}>
          <Feather name="pause" size={24} color={GameColors.textPrimary} />
        </Pressable>
      </View>
      
      <View style={styles.bottomRow}>
        <View style={styles.livesContainer}>
          {[0, 1, 2].map((i) => (
            <Heart key={i} filled={i < lives} index={i} />
          ))}
        </View>
        
        <View style={styles.currencyContainer}>
          <View style={styles.currencyItem}>
            <View style={[styles.currencyIcon, { backgroundColor: GameColors.accent }]} />
            <ThemedText style={styles.currencyText}>{coins}</ThemedText>
          </View>
          <View style={styles.currencyItem}>
            <View style={[styles.currencyIcon, { backgroundColor: GameColors.secondary }]} />
            <ThemedText style={styles.currencyText}>{gems}</ThemedText>
          </View>
          <Pressable onPress={onPlugSelect} style={styles.plugButton}>
            <Feather name="disc" size={18} color={GameColors.pluggedOutline} />
            <ThemedText style={styles.plugCount}>{plugs}</ThemedText>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  levelInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  levelName: {
    fontSize: 18,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  progressBadge: {
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.secondary,
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: GameColors.surface,
    justifyContent: "center",
    alignItems: "center",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  livesContainer: {
    flexDirection: "row",
    gap: Spacing.xs,
  },
  heart: {
    marginRight: 2,
  },
  currencyContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  currencyIcon: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  currencyText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  plugButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: GameColors.surface,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: GameColors.pluggedOutline,
  },
  plugCount: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.pluggedOutline,
  },
});

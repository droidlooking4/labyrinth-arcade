import React from "react";
import { View, StyleSheet, Modal, Pressable, Switch } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInUp,
} from "react-native-reanimated";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { SHOP_PRICES } from "@/game/levels";
import { ControlMode } from "@/storage/settingsStorage";

interface PauseModalProps {
  visible: boolean;
  onResume: () => void;
  onQuit: () => void;
  controlMode: ControlMode;
  onControlModeChange: (mode: ControlMode) => void;
}

export function PauseModal({ visible, onResume, onQuit, controlMode, onControlModeChange }: PauseModalProps) {
  const isTouchMode = controlMode === "touch";
  
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={SlideInUp} style={styles.modalContainer}>
          <ThemedText style={styles.modalTitle}>Paused</ThemedText>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLabel}>
              <Feather name="move" size={20} color={GameColors.textSecondary} />
              <ThemedText style={styles.settingText}>Touch Controls</ThemedText>
            </View>
            <Switch
              value={isTouchMode}
              onValueChange={(value) => onControlModeChange(value ? "touch" : "joystick")}
              trackColor={{ false: GameColors.surfaceVariant, true: GameColors.primary }}
              thumbColor={isTouchMode ? GameColors.secondary : GameColors.textSecondary}
            />
          </View>
          <ThemedText style={styles.settingHint}>
            {isTouchMode ? "Drag bar sides up/down" : "Use joysticks to control"}
          </ThemedText>
          
          <View style={styles.modalButtons}>
            <Button onPress={onResume} style={styles.primaryButton}>
              Resume
            </Button>
            <Pressable onPress={onQuit} style={styles.secondaryButton}>
              <ThemedText style={styles.secondaryButtonText}>Quit</ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

interface SuccessModalProps {
  visible: boolean;
  coinsEarned: number;
  onContinue: () => void;
}

export function SuccessModal({
  visible,
  coinsEarned,
  onContinue,
}: SuccessModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={SlideInUp} style={styles.modalContainer}>
          <View style={styles.successIcon}>
            <Feather name="check-circle" size={48} color={GameColors.success} />
          </View>
          <ThemedText style={styles.modalTitle}>Target Hit!</ThemedText>
          <View style={styles.rewardRow}>
            <View style={[styles.coinIcon, { backgroundColor: GameColors.accent }]} />
            <ThemedText style={styles.rewardText}>+{coinsEarned}</ThemedText>
          </View>
          <Button onPress={onContinue} style={styles.primaryButton}>
            Continue
          </Button>
        </Animated.View>
      </View>
    </Modal>
  );
}

interface FailModalProps {
  visible: boolean;
  livesRemaining: number;
  onRetry: () => void;
}

export function FailModal({ visible, livesRemaining, onRetry }: FailModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={SlideInUp} style={styles.modalContainer}>
          <View style={styles.failIcon}>
            <Feather name="x-circle" size={48} color={GameColors.error} />
          </View>
          <ThemedText style={styles.modalTitle}>Missed!</ThemedText>
          <View style={styles.livesRow}>
            {[0, 1, 2].map((i) => (
              <Feather
                key={i}
                name="heart"
                size={24}
                color={i < livesRemaining ? GameColors.error : GameColors.surfaceVariant}
              />
            ))}
          </View>
          <Button onPress={onRetry} style={styles.primaryButton}>
            Try Again
          </Button>
        </Animated.View>
      </View>
    </Modal>
  );
}

interface GameOverModalProps {
  visible: boolean;
  coins: number;
  gems: number;
  onRetry: () => void;
  onContinue: () => void;
  onQuit: () => void;
  canContinueWithCoins: boolean;
  canContinueWithGems: boolean;
}

export function GameOverModal({
  visible,
  coins,
  gems,
  onRetry,
  onContinue,
  onQuit,
  canContinueWithCoins,
  canContinueWithGems,
}: GameOverModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={SlideInUp} style={styles.modalContainer}>
          <View style={styles.gameOverIcon}>
            <Feather name="frown" size={48} color={GameColors.error} />
          </View>
          <ThemedText style={styles.modalTitle}>Game Over</ThemedText>
          <ThemedText style={styles.gameOverSubtitle}>
            Out of lives!
          </ThemedText>
          
          <View style={styles.continueOptions}>
            <Pressable
              onPress={onContinue}
              disabled={!canContinueWithCoins}
              style={[
                styles.continueButton,
                !canContinueWithCoins && styles.disabledButton,
              ]}
            >
              <View style={styles.continueContent}>
                <ThemedText style={styles.continueLabel}>Continue</ThemedText>
                <View style={styles.costRow}>
                  <View style={[styles.smallCoinIcon, { backgroundColor: GameColors.accent }]} />
                  <ThemedText style={styles.costText}>{SHOP_PRICES.CONTINUE_COIN_COST}</ThemedText>
                </View>
              </View>
            </Pressable>
            
            <Pressable
              onPress={onContinue}
              disabled={!canContinueWithGems}
              style={[
                styles.continueButton,
                !canContinueWithGems && styles.disabledButton,
              ]}
            >
              <View style={styles.continueContent}>
                <ThemedText style={styles.continueLabel}>Continue</ThemedText>
                <View style={styles.costRow}>
                  <View style={[styles.smallCoinIcon, { backgroundColor: GameColors.secondary }]} />
                  <ThemedText style={styles.costText}>{SHOP_PRICES.CONTINUE_GEM_COST}</ThemedText>
                </View>
              </View>
            </Pressable>
          </View>
          
          <View style={styles.modalButtons}>
            <Button onPress={onRetry} style={styles.primaryButton}>
              Retry Level
            </Button>
            <Pressable onPress={onQuit} style={styles.secondaryButton}>
              <ThemedText style={styles.secondaryButtonText}>Quit</ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

interface LevelCompleteModalProps {
  visible: boolean;
  levelName: string;
  coinsEarned: number;
  onNext: () => void;
  onQuit: () => void;
  hasNextLevel: boolean;
}

export function LevelCompleteModal({
  visible,
  levelName,
  coinsEarned,
  onNext,
  onQuit,
  hasNextLevel,
}: LevelCompleteModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View entering={SlideInUp} style={styles.modalContainer}>
          <View style={styles.completeIcon}>
            <Feather name="award" size={48} color={GameColors.accent} />
          </View>
          <ThemedText style={styles.modalTitle}>Level Complete!</ThemedText>
          <ThemedText style={styles.levelCompleteSubtitle}>{levelName}</ThemedText>
          <View style={styles.rewardRow}>
            <View style={[styles.coinIcon, { backgroundColor: GameColors.accent }]} />
            <ThemedText style={styles.rewardText}>+{coinsEarned}</ThemedText>
          </View>
          <View style={styles.modalButtons}>
            {hasNextLevel ? (
              <Button onPress={onNext} style={styles.primaryButton}>
                Next Level
              </Button>
            ) : null}
            <Pressable onPress={onQuit} style={styles.secondaryButton}>
              <ThemedText style={styles.secondaryButtonText}>
                {hasNextLevel ? "Back to Menu" : "Back to Menu"}
              </ThemedText>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modalContainer: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing["3xl"],
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: GameColors.textPrimary,
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: GameColors.surfaceVariant,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.xs,
  },
  settingLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  settingText: {
    fontSize: 16,
    color: GameColors.textPrimary,
  },
  settingHint: {
    fontSize: 12,
    color: GameColors.textSecondary,
    marginBottom: Spacing.xl,
    textAlign: "center",
  },
  successIcon: {
    marginBottom: Spacing.lg,
  },
  failIcon: {
    marginBottom: Spacing.lg,
  },
  gameOverIcon: {
    marginBottom: Spacing.lg,
  },
  completeIcon: {
    marginBottom: Spacing.lg,
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  coinIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  rewardText: {
    fontSize: 24,
    fontWeight: "700",
    color: GameColors.accent,
  },
  livesRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  modalButtons: {
    width: "100%",
    gap: Spacing.md,
  },
  primaryButton: {
    width: "100%",
  },
  secondaryButton: {
    paddingVertical: Spacing.md,
    alignItems: "center",
  },
  secondaryButtonText: {
    fontSize: 16,
    color: GameColors.textSecondary,
  },
  gameOverSubtitle: {
    fontSize: 16,
    color: GameColors.textSecondary,
    marginBottom: Spacing.xl,
  },
  levelCompleteSubtitle: {
    fontSize: 16,
    color: GameColors.secondary,
    marginBottom: Spacing.lg,
  },
  continueOptions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    width: "100%",
  },
  continueButton: {
    flex: 1,
    backgroundColor: GameColors.surfaceVariant,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.5,
  },
  continueContent: {
    alignItems: "center",
    gap: Spacing.xs,
  },
  continueLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textPrimary,
  },
  costRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  smallCoinIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  costText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textSecondary,
  },
});

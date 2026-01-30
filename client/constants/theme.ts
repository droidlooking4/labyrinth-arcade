import { Platform } from "react-native";

export const GameColors = {
  primary: "#FF6B35",
  secondary: "#00D9FF",
  accent: "#FFD23F",
  background: "#0A0E27",
  surface: "#1A1F3A",
  surfaceVariant: "#2A2F4A",
  textPrimary: "#FFFFFF",
  textSecondary: "#A0A8C0",
  success: "#4ECDC4",
  error: "#FF006E",
  warning: "#FFA630",
  bar: "#C0C5D0",
  ball: "#E8EBF0",
  hazardHole: "#1A1F3A",
  hazardOutline: "#FF006E",
  targetGlow: "#00D9FF",
  pluggedOutline: "#FFD23F",
};

const tintColorLight = "#FF6B35";
const tintColorDark = "#FF6B35";

export const Colors = {
  light: {
    text: "#FFFFFF",
    buttonText: "#FFFFFF",
    tabIconDefault: "#A0A8C0",
    tabIconSelected: tintColorLight,
    link: "#FF6B35",
    backgroundRoot: "#0A0E27",
    backgroundDefault: "#1A1F3A",
    backgroundSecondary: "#2A2F4A",
    backgroundTertiary: "#353A5A",
  },
  dark: {
    text: "#FFFFFF",
    buttonText: "#FFFFFF",
    tabIconDefault: "#A0A8C0",
    tabIconSelected: tintColorDark,
    link: "#FF6B35",
    backgroundRoot: "#0A0E27",
    backgroundDefault: "#1A1F3A",
    backgroundSecondary: "#2A2F4A",
    backgroundTertiary: "#353A5A",
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  display: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: "700" as const,
  },
  h1: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 22,
    lineHeight: 30,
    fontWeight: "600" as const,
  },
  h3: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  caption: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "500" as const,
  },
  button: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: "600" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

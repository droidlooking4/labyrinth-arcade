import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_KEY = "labyrinth_settings";

export type ControlMode = "joystick" | "touch";

export interface GameSettings {
  controlMode: ControlMode;
}

const DEFAULT_SETTINGS: GameSettings = {
  controlMode: "joystick",
};

export async function loadSettings(): Promise<GameSettings> {
  try {
    const jsonValue = await AsyncStorage.getItem(SETTINGS_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue) as GameSettings;
    }
  } catch (e) {
    console.error("Failed to load settings:", e);
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: GameSettings): Promise<void> {
  try {
    const jsonValue = JSON.stringify(settings);
    await AsyncStorage.setItem(SETTINGS_KEY, jsonValue);
  } catch (e) {
    console.error("Failed to save settings:", e);
  }
}

export async function setControlMode(mode: ControlMode): Promise<GameSettings> {
  const settings = await loadSettings();
  settings.controlMode = mode;
  await saveSettings(settings);
  return settings;
}

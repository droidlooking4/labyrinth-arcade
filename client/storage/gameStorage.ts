import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "labyrinth_game_data";
const STORAGE_VERSION = 1;

export interface GameSaveData {
  version: number;
  unlockedLevels: string[];
  levelProgress: Record<string, number>;
  coins: number;
  gems: number;
  plugs: number;
  highScores: Record<string, number>;
}

const DEFAULT_SAVE_DATA: GameSaveData = {
  version: STORAGE_VERSION,
  unlockedLevels: ["level1"],
  levelProgress: {},
  coins: 100,
  gems: 10,
  plugs: 3,
  highScores: {},
};

export async function loadGameData(): Promise<GameSaveData> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (jsonValue != null) {
      const data = JSON.parse(jsonValue) as GameSaveData;
      if (data.version === STORAGE_VERSION) {
        return data;
      }
    }
  } catch (e) {
    console.error("Failed to load game data:", e);
  }
  return { ...DEFAULT_SAVE_DATA };
}

export async function saveGameData(data: GameSaveData): Promise<void> {
  try {
    const jsonValue = JSON.stringify(data);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Failed to save game data:", e);
  }
}

export async function unlockLevel(levelId: string): Promise<GameSaveData> {
  const data = await loadGameData();
  if (!data.unlockedLevels.includes(levelId)) {
    data.unlockedLevels.push(levelId);
    await saveGameData(data);
  }
  return data;
}

export async function updateLevelProgress(
  levelId: string,
  targetIndex: number
): Promise<GameSaveData> {
  const data = await loadGameData();
  const currentProgress = data.levelProgress[levelId] || 0;
  if (targetIndex > currentProgress) {
    data.levelProgress[levelId] = targetIndex;
    await saveGameData(data);
  }
  return data;
}

export async function addCoins(amount: number): Promise<GameSaveData> {
  const data = await loadGameData();
  data.coins += amount;
  await saveGameData(data);
  return data;
}

export async function spendCoins(amount: number): Promise<GameSaveData | null> {
  const data = await loadGameData();
  if (data.coins >= amount) {
    data.coins -= amount;
    await saveGameData(data);
    return data;
  }
  return null;
}

export async function addGems(amount: number): Promise<GameSaveData> {
  const data = await loadGameData();
  data.gems += amount;
  await saveGameData(data);
  return data;
}

export async function spendGems(amount: number): Promise<GameSaveData | null> {
  const data = await loadGameData();
  if (data.gems >= amount) {
    data.gems -= amount;
    await saveGameData(data);
    return data;
  }
  return null;
}

export async function addPlugs(amount: number): Promise<GameSaveData> {
  const data = await loadGameData();
  data.plugs += amount;
  await saveGameData(data);
  return data;
}

export async function usePlug(): Promise<GameSaveData | null> {
  const data = await loadGameData();
  if (data.plugs > 0) {
    data.plugs -= 1;
    await saveGameData(data);
    return data;
  }
  return null;
}

export async function buyPlugWithCoins(): Promise<GameSaveData | null> {
  const data = await loadGameData();
  const cost = 50;
  if (data.coins >= cost) {
    data.coins -= cost;
    data.plugs += 1;
    await saveGameData(data);
    return data;
  }
  return null;
}

export async function unlockLevelWithGems(
  levelId: string
): Promise<GameSaveData | null> {
  const data = await loadGameData();
  const cost = 20;
  if (data.gems >= cost) {
    data.gems -= cost;
    if (!data.unlockedLevels.includes(levelId)) {
      data.unlockedLevels.push(levelId);
    }
    await saveGameData(data);
    return data;
  }
  return null;
}

export async function resetProgress(): Promise<GameSaveData> {
  const data = { ...DEFAULT_SAVE_DATA };
  await saveGameData(data);
  return data;
}

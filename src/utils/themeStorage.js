import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES } from '../constants/themes';

const THEME_KEY = 'arleking_theme';
const THEME_MODE_KEY = 'arleking_theme_mode';

export const loadTheme = async () => {
  try {
    const themeId = await AsyncStorage.getItem(THEME_KEY);
    return themeId ? THEMES[themeId.toUpperCase()] || THEMES.BLUE : THEMES.BLUE;
  } catch (error) {
    console.error('Error loading theme:', error);
    return THEMES.BLUE;
  }
};

export const saveTheme = async (themeId) => {
  try {
    await AsyncStorage.setItem(THEME_KEY, themeId);
  } catch (error) {
    console.error('Error saving theme:', error);
  }
};

export const loadThemeMode = async () => {
  try {
    const mode = await AsyncStorage.getItem(THEME_MODE_KEY);
    return mode === null ? true : mode === 'true';
  } catch (error) {
    console.error('Error loading theme mode:', error);
    return true;
  }
};

export const saveThemeMode = async (isDarkMode) => {
  try {
    await AsyncStorage.setItem(THEME_MODE_KEY, isDarkMode.toString());
  } catch (error) {
    console.error('Error saving theme mode:', error);
  }
};
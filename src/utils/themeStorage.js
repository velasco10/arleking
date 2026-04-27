import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES } from '../constants/themes';

const THEME_KEY = 'arleking_theme';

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
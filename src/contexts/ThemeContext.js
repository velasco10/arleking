import React, { createContext, useState, useEffect, useContext } from 'react';
import { THEMES } from '../constants/themes';
import { loadTheme, saveTheme, loadThemeMode, saveThemeMode } from '../utils/themeStorage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(THEMES.BLUE);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    loadStoredTheme();
  }, []);

  const loadStoredTheme = async () => {
    const storedTheme = await loadTheme();
    const storedMode = await loadThemeMode();
    setTheme(storedTheme);
    setIsDarkMode(storedMode);
  };

  const changeTheme = async (themeId) => {
    const baseThemeId = themeId.includes('-light') ? themeId.replace('-light', '') : themeId;
    const newThemeId = isDarkMode ? baseThemeId : `${baseThemeId}-light`;
    const newThemeKey = newThemeId.toUpperCase().replace('-', '_');
    const newTheme = THEMES[newThemeKey];
    if (newTheme) {
      setTheme(newTheme);
      await saveTheme(newThemeId);
    }
  };

  const toggleDarkMode = async () => {
    const newDarkMode = !isDarkMode;
    const currentBaseTheme = theme.id.includes('-light') ? theme.id.replace('-light', '') : theme.id;
    const newThemeId = newDarkMode ? currentBaseTheme : `${currentBaseTheme}-light`;
    const newThemeKey = newThemeId.toUpperCase().replace('-', '_');
    const newTheme = THEMES[newThemeKey];

    if (newTheme) {
      setTheme(newTheme);
      setIsDarkMode(newDarkMode);
      await saveTheme(newThemeId);
      await saveThemeMode(newDarkMode);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, isDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
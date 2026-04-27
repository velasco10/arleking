import React, { createContext, useState, useEffect, useContext } from 'react';
import { THEMES } from '../constants/themes';
import { loadTheme, saveTheme } from '../utils/themeStorage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(THEMES.BLUE);

  useEffect(() => {
    loadStoredTheme();
  }, []);

  const loadStoredTheme = async () => {
    const storedTheme = await loadTheme();
    setTheme(storedTheme);
  };

  const changeTheme = async (themeId) => {
    const newTheme = THEMES[themeId.toUpperCase()];
    if (newTheme) {
      setTheme(newTheme);
      await saveTheme(themeId);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme }}>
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
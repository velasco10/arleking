import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { THEMES } from '../constants/themes';
import { useTheme } from '../contexts/ThemeContext';

export default function ThemeMenu({ onClose }) {
  const { theme, changeTheme } = useTheme();

  const handleThemeChange = (themeId) => {
    changeTheme(themeId);
    onClose();
  };

  return (
    <View style={[styles.menu, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
      {Object.values(THEMES).map((t) => (
        <TouchableOpacity
          key={t.id}
          style={[
            styles.themeOption,
            theme.id === t.id && { backgroundColor: theme.border }
          ]}
          onPress={() => handleThemeChange(t.id)}
        >
          <View style={[styles.colorPreview, { backgroundColor: t.primary }]} />
          <Text style={[styles.themeName, { color: theme.text }]}>
            {t.name}
          </Text>
          {theme.id === t.id && <Text style={{ color: theme.primary }}>✓</Text>}
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  menu: {
    marginHorizontal: 24,
    marginTop: -10,
    marginBottom: 10,
    borderRadius: 12,
    padding: 8,
    borderWidth: 1,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  themeName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
});
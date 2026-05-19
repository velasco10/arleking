import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { THEMES } from '../constants/themes';
import { useTheme } from '../contexts/ThemeContext';

const THEME_COLORS = [
  { id: 'blue', name: 'Azul' },
  { id: 'purple', name: 'Morado' },
  { id: 'green', name: 'Verde' },
  { id: 'orange', name: 'Naranja' },
  { id: 'pink', name: 'Rosa' },
];

export default function ThemeModal({ visible, onClose }) {
  const { theme, changeTheme, isDarkMode, toggleDarkMode } = useTheme();

  const currentBaseTheme = theme.id.includes('-light') ? theme.id.replace('-light', '') : theme.id;

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.content, { backgroundColor: theme.cardBg }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>🎨 Temas</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.close, { color: theme.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modeToggle}>
            <TouchableOpacity
              style={[
                styles.modeBtn,
                { backgroundColor: isDarkMode ? theme.primary : theme.border },
              ]}
              onPress={toggleDarkMode}
            >
              <Text style={styles.modeBtnText}>🌙 Oscuro</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeBtn,
                { backgroundColor: !isDarkMode ? theme.primary : theme.border },
              ]}
              onPress={toggleDarkMode}
            >
              <Text style={styles.modeBtnText}>☀️ Claro</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.themesGrid}>
            {THEME_COLORS.map((t) => {
              const themeObj = THEMES[t.id.toUpperCase()];
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[
                    styles.themeCard,
                    { backgroundColor: themeObj.background, borderColor: themeObj.primary },
                    currentBaseTheme === t.id && { borderWidth: 3 },
                  ]}
                  onPress={() => changeTheme(t.id)}
                >
                  <View style={[styles.colorDot, { backgroundColor: themeObj.primary }]} />
                  <Text style={[styles.themeName, { color: themeObj.text }]}>
                    {t.name}
                  </Text>
                  {currentBaseTheme === t.id && (
                    <Text style={[styles.check, { color: themeObj.primary }]}>✓</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  content: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  close: {
    fontSize: 28,
  },
  modeToggle: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  themeCard: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginBottom: 8,
  },
  themeName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  check: {
    position: 'absolute',
    top: 8,
    right: 8,
    fontSize: 20,
  },
});

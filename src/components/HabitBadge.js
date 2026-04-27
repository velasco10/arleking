import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function HabitBadge({ streak, goalDays, isCompleted }) {
  const { theme } = useTheme();
  const progress = Math.min((streak / goalDays) * 100, 100);
  
  if (isCompleted) {
    return (
      <View style={[styles.completedBadge, { backgroundColor: '#1e3a2f' }]}>
        <Text style={styles.completedEmoji}>✅</Text>
        <Text style={[styles.completedText, { color: theme.success }]}>Hábito formado</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.habitBadge}>
      <View style={styles.habitProgress}>
        <View style={[styles.progressBarBg, { backgroundColor: theme.background }]}>
          <View style={[styles.progressBarFill, { width: `${progress}%`, backgroundColor: theme.success }]} />
        </View>
        <Text style={[styles.habitText, { color: theme.success }]}>
          🎯 {streak}/{goalDays} días
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  habitBadge: {
    marginTop: 8,
  },
  habitProgress: {
    gap: 6,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  habitText: {
    fontSize: 11,
    fontWeight: '600',
  },
  completedBadge: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  completedEmoji: {
    fontSize: 12,
  },
  completedText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
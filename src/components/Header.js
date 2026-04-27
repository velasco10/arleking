import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function Header({ totalPoints, maxPoints }) {
  const { theme } = useTheme();
  const scorePercentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  return (
    <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>🐻 Arleking</Text>
      <View style={styles.scoreContainer}>
        <Text style={[styles.scoreText, { color: theme.primary }]}>
          {totalPoints} / {maxPoints} pts
        </Text>
        <Text style={[styles.scorePercentage, { color: theme.textSecondary }]}>({scorePercentage}%)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  scoreText: {
    fontSize: 20,
    fontWeight: '600',
  },
  scorePercentage: {
    fontSize: 16,
  },
});
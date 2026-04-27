import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function EmptyState() {
  const { theme } = useTheme();
  
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateEmoji}>😴</Text>
      <Text style={[styles.emptyStateText, { color: theme.textSecondary }]}>
        No hay objetivos todavía
      </Text>
      <Text style={[styles.emptyStateSubtext, { color: theme.textTertiary }]}>
        ¡Despierta y crea tu primer objetivo!
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 18,
    marginBottom: 8,
    fontWeight: '600',
  },
  emptyStateSubtext: {
    fontSize: 14,
  },
});
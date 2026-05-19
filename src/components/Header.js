import React from 'react';
import { StyleSheet, Text, View, Platform, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function Header({ totalPoints, maxPoints, totalPointsAccumulated, onAchievementsPress, onThemePress }) {
  const { theme } = useTheme();

  return (
    <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
      <View style={styles.titleRow}>
        <View style={styles.logoPlaceholder}>
          {/* Aquí puedes poner tu logo más adelante */}
          <Text style={styles.logoText}>👑</Text>
        </View>
        <Text style={[styles.title, { color: theme.text }]}>Arleking</Text>
      </View>
      
      <View style={styles.pointsRow}>
        <View style={styles.pointsLeft}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Puntos de hoy</Text>
          <View style={styles.scoreContainer}>
            <Text style={[styles.scoreText, { color: theme.primary }]}>💎 {totalPoints}</Text>
            <Text style={[styles.scoreMax, { color: theme.textSecondary }]}>/ {maxPoints}</Text>
          </View>
        </View>
        
        <View style={styles.pointsRight}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Total acumulado</Text>
          <Text style={[styles.scoreText, { color: theme.primary }]}>🏆 {totalPointsAccumulated}</Text>
        </View>
        
        <TouchableOpacity
          style={[styles.achievementsBtn, { backgroundColor: theme.primary }]}
          onPress={onAchievementsPress}
        >
          <Text style={styles.achievementsIcon}>🏆</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.achievementsBtn, { backgroundColor: theme.primary }]}
          onPress={onThemePress}
        >
          <Text style={styles.achievementsIcon}>🎨</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  pointsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 16,
  },
  pointsLeft: {
    flex: 1,
  },
  pointsRight: {
    flex: 1,
  },
  label: {
    fontSize: 11,
    marginBottom: 4,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  scoreText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  scoreMax: {
    fontSize: 14,
  },
  achievementsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  achievementsIcon: {
    fontSize: 20,
  },
});
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { calculateHabitStreak, getHabitProgress } from '../utils/habitUtils';
import { useTheme } from '../contexts/ThemeContext';

export default function HabitsSection({ goals }) {
  const { theme } = useTheme();
  const habits = goals.filter(g => g.isHabit);
  
  if (habits.length === 0) {
    return (
      <View style={[styles.emptyState, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
        <Text style={styles.emptyEmoji}>🎯</Text>
        <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No tienes hábitos activos</Text>
        <Text style={[styles.emptySubtext, { color: theme.textTertiary }]}>Marca un objetivo como hábito para comenzar</Text>
      </View>
    );
  }

  const activeHabits = habits.filter(h => !h.habitCompletedDate);
  const completedHabits = habits.filter(h => h.habitCompletedDate);

  return (
    <View style={styles.container}>
      {activeHabits.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>🎯 Hábitos en progreso</Text>
          {activeHabits.map((habit) => {
            const streak = calculateHabitStreak(habit);
            const progress = getHabitProgress(habit);
            const daysLeft = habit.habitGoalDays - streak;
            
            return (
              <View key={habit.id} style={[styles.habitCard, { backgroundColor: theme.cardBg, borderColor: theme.success }]}>
                <View style={styles.habitHeader}>
                  <Text style={[styles.habitTitle, { color: theme.text }]}>{habit.title}</Text>
                  <Text style={[styles.habitDays, { color: theme.success }]}>
                    {streak}/{habit.habitGoalDays} días
                  </Text>
                </View>
                
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBar, { backgroundColor: theme.background }]}>
                    <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.success }]} />
                  </View>
                  <Text style={[styles.progressText, { color: theme.success }]}>{Math.round(progress)}%</Text>
                </View>
                
                <View style={[styles.habitStats, { borderTopColor: theme.border }]}>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>🔥 {streak}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>racha actual</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>⏳ {daysLeft > 0 ? daysLeft : 0}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>días restantes</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={[styles.statValue, { color: theme.text }]}>🏆 {habit.habitBestStreak || streak}</Text>
                    <Text style={[styles.statLabel, { color: theme.textSecondary }]}>mejor racha</Text>
                  </View>
                </View>
              </View>
            );
          })}
        </>
      )}

      {completedHabits.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { marginTop: 24, color: theme.text }]}>✅ Hábitos completados</Text>
          {completedHabits.map((habit) => {
            const completedDate = new Date(habit.habitCompletedDate);
            const formattedDate = completedDate.toLocaleDateString('es-ES', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            });
            
            return (
              <View key={habit.id} style={[styles.completedCard, { borderColor: theme.success }]}>
                <View style={styles.completedHeader}>
                  <Text style={styles.completedEmoji}>🎉</Text>
                  <View style={styles.completedInfo}>
                    <Text style={[styles.completedTitle, { color: theme.text }]}>{habit.title}</Text>
                    <Text style={[styles.completedDate, { color: theme.textSecondary }]}>Completado el {formattedDate}</Text>
                  </View>
                </View>
                <View style={[styles.completedBadge, { backgroundColor: theme.success }]}>
                  <Text style={[styles.completedBadgeText, { color: theme.background }]}>
                    {habit.habitGoalDays} días consecutivos
                  </Text>
                </View>
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  habitCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
  },
  habitHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  habitTitle: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  habitDays: {
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  progressBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'right',
  },
  habitStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
  },
  completedCard: {
    backgroundColor: '#1e3a2f',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  completedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  completedEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  completedInfo: {
    flex: 1,
  },
  completedTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  completedDate: {
    fontSize: 12,
  },
  completedBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
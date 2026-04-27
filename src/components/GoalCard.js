import React from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native';
import { GOAL_TYPES } from '../constants/goalTypes';
import HabitBadge from './HabitBadge';
import { calculateHabitStreak } from '../utils/habitUtils';
import { useTheme } from '../contexts/ThemeContext';

export default function GoalCard({ 
  goal, 
  completed, 
  points, 
  streak, 
  currentValue, 
  onPress, 
  onLongPress, 
  onValueChange 
}) {
  const { theme } = useTheme();
  const habitStreak = goal.isHabit ? calculateHabitStreak(goal) : 0;
  
  const handleIncrement = () => {
    const newValue = (currentValue || 0) + 1;
    onValueChange(newValue.toString());
  };
  
  const handleDecrement = () => {
    const newValue = Math.max(0, (currentValue || 0) - 1);
    onValueChange(newValue.toString());
  };
  
  return (
    <TouchableOpacity
      style={[
        styles.goalCard, 
        { backgroundColor: theme.cardBg, borderColor: theme.border },
        completed && { backgroundColor: '#1e3a2f', borderColor: theme.success }
      ]}
      onPress={goal.type === GOAL_TYPES.BOOLEAN ? onPress : null}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.goalContent}>
        {goal.type === GOAL_TYPES.BOOLEAN ? (
          <View style={[
            styles.checkbox,
            completed && { backgroundColor: theme.success, borderColor: theme.success }
          ]}>
            {completed && <Text style={[styles.checkmark, { color: theme.text }]}>✓</Text>}
          </View>
        ) : goal.type === GOAL_TYPES.COUNTER ? (
          // CONTADOR con botones +/-
          <View style={[styles.counterContainer, { backgroundColor: theme.background }]}>
            <TouchableOpacity 
              style={[styles.counterButton, { borderColor: theme.border }]}
              onPress={handleDecrement}
            >
              <Text style={[styles.counterButtonText, { color: theme.primary }]}>−</Text>
            </TouchableOpacity>
            
            <View style={styles.counterValue}>
              <Text style={[styles.counterText, { color: theme.text }]}>{currentValue || 0}</Text>
              <Text style={[styles.counterTarget, { color: theme.textTertiary }]}>/{goal.target}</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.counterButton, { borderColor: theme.border }]}
              onPress={handleIncrement}
            >
              <Text style={[styles.counterButtonText, { color: theme.primary }]}>+</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // NUMÉRICO con input libre
          <View style={[styles.numericInput, { backgroundColor: theme.background }]}>
            <TextInput
              style={[styles.numericInputField, { color: theme.text }]}
              keyboardType="numeric"
              value={currentValue.toString()}
              onChangeText={onValueChange}
              placeholder="0"
              placeholderTextColor={theme.textTertiary}
            />
            <Text style={[styles.numericTarget, { color: theme.textTertiary }]}>/{goal.target}</Text>
          </View>
        )}
        
        <View style={styles.goalInfo}>
          <View style={styles.titleRow}>
            <Text style={[styles.goalTitle, { color: theme.text }, completed && styles.goalTitleCompleted]}>
              {goal.title}
              {goal.isNegative && ' ❌'}
              {goal.reminderTime && ' ⏰'}
            </Text>
          </View>
          
          {goal.unit && (
            <Text style={[styles.goalUnit, { color: theme.textSecondary }]}>{goal.unit}</Text>
          )}
          
          {goal.isHabit && (
            <HabitBadge 
              streak={habitStreak} 
              goalDays={goal.habitGoalDays} 
              isCompleted={!!goal.habitCompletedDate}
            />
          )}
          
          <View style={styles.goalStats}>
            <Text style={[styles.pointsText, { color: theme.gold }]}>
              💎 {points}/{goal.points} pts
            </Text>
            {!goal.isHabit && streak > 0 && (
              <Text style={[styles.statText, { color: theme.textSecondary }]}>
                🔥 {streak}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  goalCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
  },
  goalContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#475569',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkmark: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  // CONTADOR STYLES
  counterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    borderRadius: 8,
    padding: 4,
    gap: 4,
  },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: 20,
  },
  counterValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: 8,
  },
  counterText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  counterTarget: {
    fontSize: 14,
    marginLeft: 2,
  },
  // NUMÉRICO STYLES
  numericInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
    borderRadius: 8,
    padding: 8,
    minWidth: 80,
  },
  numericInputField: {
    fontSize: 16,
    fontWeight: '600',
    minWidth: 30,
    textAlign: 'right',
  },
  numericTarget: {
    fontSize: 16,
    marginLeft: 2,
  },
  goalInfo: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
    flex: 1,
  },
  goalTitleCompleted: {
    opacity: 0.8,
  },
  goalUnit: {
    fontSize: 12,
    marginBottom: 4,
  },
  goalStats: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statText: {
    fontSize: 12,
  },
});
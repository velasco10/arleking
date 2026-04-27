import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GOAL_TYPES } from '../constants/goalTypes';
import { useTheme } from '../contexts/ThemeContext';

export default function WeeklySummary({ goals }) {
  const { theme } = useTheme();
  
  const getLast7DaysPoints = () => {
    const today = new Date();
    const days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      let dayPoints = 0;
      goals.forEach((goal) => {
        const value = goal.completions[dateStr];
        
        if (goal.type === GOAL_TYPES.BOOLEAN) {
          const completed = goal.isNegative ? !value : value;
          if (completed) dayPoints += goal.points;
        } else if (value && value >= goal.target) {
          dayPoints += goal.points;
        }
      });
      
      const dayName = date.toLocaleDateString('es-ES', { weekday: 'short' }).substring(0, 1).toUpperCase();
      const isToday = i === 0;
      
      days.push({ dayName, points: dayPoints, isToday });
    }
    
    return days;
  };

  const weekData = getLast7DaysPoints();
  const maxPoints = Math.max(...weekData.map(d => d.points), 1);

  return (
    <View style={[styles.container, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
      <Text style={[styles.title, { color: theme.text }]}>Últimos 7 días</Text>
      <View style={styles.chart}>
        {weekData.map((day, index) => {
          const heightPercent = (day.points / maxPoints) * 100;
          
          return (
            <View key={index} style={styles.bar}>
              <View style={[styles.barContainer, { backgroundColor: theme.background }]}>
                <View style={[styles.barFill, { 
                  height: `${heightPercent}%`,
                  backgroundColor: day.isToday ? theme.primary : theme.success
                }]} />
              </View>
              <Text style={[
                styles.dayLabel, 
                { color: day.isToday ? theme.primary : theme.textSecondary }
              ]}>
                {day.dayName}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
  },
  bar: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barContainer: {
    width: 24,
    height: 100,
    borderRadius: 4,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  dayLabel: {
    fontSize: 11,
    marginTop: 8,
    fontWeight: '600',
  },
});
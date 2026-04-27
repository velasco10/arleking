import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { formatDate } from '../utils/dateUtils';
import { useTheme } from '../contexts/ThemeContext';

export default function DateSelector({ selectedDate, onDateChange, scorePercentage }) {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.dateSelector, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
      <TouchableOpacity onPress={() => onDateChange(-1)} style={styles.dateButton}>
        <Text style={[styles.dateButtonText, { color: theme.primary }]}>←</Text>
      </TouchableOpacity>
      
      <View style={styles.dateDisplay}>
        <Text style={[styles.dateText, { color: theme.text }]}>{formatDate(selectedDate)}</Text>
        {scorePercentage > 0 && (
          <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
            <View style={[styles.progressFill, { width: `${scorePercentage}%`, backgroundColor: theme.success }]} />
          </View>
        )}
      </View>
      
      <TouchableOpacity onPress={() => onDateChange(1)} style={styles.dateButton}>
        <Text style={[styles.dateButtonText, { color: theme.primary }]}>→</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  dateButton: {
    padding: 12,
  },
  dateButtonText: {
    fontSize: 24,
  },
  dateDisplay: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  progressBar: {
    width: '80%',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Switch,
} from 'react-native';
import { GOAL_TYPES } from '../constants/goalTypes';
import { useTheme } from '../contexts/ThemeContext';

export default function GoalModal({
  visible,
  isEditMode,
  goalTitle,
  goalType,
  goalTarget,
  goalUnit,
  goalPoints,
  goalIsNegative,
  goalIsHabit,
  goalHabitGoalDays,
  goalReminderHour,
  goalReminderMinute,
  onClose,
  onSave,
  onDelete,
  setGoalTitle,
  setGoalType,
  setGoalTarget,
  setGoalUnit,
  setGoalPoints,
  setGoalIsNegative,
  setGoalIsHabit,
  setGoalHabitGoalDays,
  setGoalReminderHour,
  setGoalReminderMinute,
}) {
  const { theme } = useTheme();
  
  const timeOptions = [
    { label: 'Sin recordatorio', hour: null, minute: null },
    { label: '8:00', hour: 8, minute: 0 },
    { label: '10:00', hour: 10, minute: 0 },
    { label: '12:00', hour: 12, minute: 0 },
    { label: '14:00', hour: 14, minute: 0 },
    { label: '18:00', hour: 18, minute: 0 },
    { label: '20:00', hour: 20, minute: 0 },
    { label: '22:00', hour: 22, minute: 0 },
  ];

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <ScrollView contentContainerStyle={styles.modalScrollContent}>
          <View style={[styles.modalContent, { backgroundColor: theme.cardBg }]}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {isEditMode ? '✏️ Editar Objetivo' : '⚡ Nuevo Objetivo'}
            </Text>
            
            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="Título del objetivo"
              placeholderTextColor={theme.textTertiary}
              value={goalTitle}
              onChangeText={setGoalTitle}
            />

            <Text style={[styles.label, { color: theme.textSecondary }]}>Tipo de objetivo</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  goalType === GOAL_TYPES.BOOLEAN && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setGoalType(GOAL_TYPES.BOOLEAN)}
              >
                <Text style={[
                  styles.typeButtonText,
                  { color: goalType === GOAL_TYPES.BOOLEAN ? theme.text : theme.textSecondary }
                ]}>
                  Sí/No
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  goalType === GOAL_TYPES.NUMERIC && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setGoalType(GOAL_TYPES.NUMERIC)}
              >
                <Text style={[
                  styles.typeButtonText,
                  { color: goalType === GOAL_TYPES.NUMERIC ? theme.text : theme.textSecondary }
                ]}>
                  Numérico
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  { backgroundColor: theme.background, borderColor: theme.border },
                  goalType === GOAL_TYPES.COUNTER && { backgroundColor: theme.primary, borderColor: theme.primary }
                ]}
                onPress={() => setGoalType(GOAL_TYPES.COUNTER)}
              >
                <Text style={[
                  styles.typeButtonText,
                  { color: goalType === GOAL_TYPES.COUNTER ? theme.text : theme.textSecondary }
                ]}>
                  Contador
                </Text>
              </TouchableOpacity>
            </View>

            {(goalType === GOAL_TYPES.NUMERIC || goalType === GOAL_TYPES.COUNTER) && (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
                  placeholder="Objetivo (ej: 10000)"
                  placeholderTextColor={theme.textTertiary}
                  keyboardType="numeric"
                  value={goalTarget}
                  onChangeText={setGoalTarget}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
                  placeholder="Unidad (ej: pasos, litros, minutos)"
                  placeholderTextColor={theme.textTertiary}
                  value={goalUnit}
                  onChangeText={setGoalUnit}
                />
              </>
            )}

            {goalType === GOAL_TYPES.BOOLEAN && (
              <View style={[styles.switchContainer, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Objetivo negativo (NO hacer)</Text>
                <Switch
                  value={goalIsNegative}
                  onValueChange={setGoalIsNegative}
                  trackColor={{ false: theme.border, true: theme.primary }}
                  thumbColor={goalIsNegative ? theme.text : '#cbd5e1'}
                />
              </View>
            )}

            <TextInput
              style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
              placeholder="Puntos (ej: 10)"
              placeholderTextColor={theme.textTertiary}
              keyboardType="numeric"
              value={goalPoints}
              onChangeText={setGoalPoints}
            />

            <View style={[styles.switchContainer, { backgroundColor: theme.background, borderColor: theme.border }]}>
              <View style={styles.habitInfo}>
                <Text style={[styles.switchLabel, { color: theme.text }]}>🎯 Marcar como hábito</Text>
                <Text style={[styles.switchSubLabel, { color: theme.textSecondary }]}>Rastrea rachas y progreso hacia el hábito</Text>
              </View>
              <Switch
                value={goalIsHabit}
                onValueChange={setGoalIsHabit}
                trackColor={{ false: theme.border, true: theme.success }}
                thumbColor={goalIsHabit ? theme.text : '#cbd5e1'}
              />
            </View>

            {goalIsHabit && (
              <View style={styles.habitConfig}>
                <Text style={[styles.label, { color: theme.textSecondary }]}>Días para completar el hábito</Text>
                <View style={styles.habitDaysSelector}>
                  {[7, 14, 21, 30, 60, 90].map((days) => (
                    <TouchableOpacity
                      key={days}
                      style={[
                        styles.habitDayButton,
                        { backgroundColor: theme.background, borderColor: theme.border },
                        goalHabitGoalDays === days.toString() && { backgroundColor: theme.success, borderColor: theme.success }
                      ]}
                      onPress={() => setGoalHabitGoalDays(days.toString())}
                    >
                      <Text style={[
                        styles.habitDayButtonText,
                        { color: goalHabitGoalDays === days.toString() ? theme.text : theme.textSecondary }
                      ]}>
                        {days}d
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <Text style={[styles.label, { color: theme.textSecondary }]}>⏰ Recordatorio diario (opcional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.timeScroll}>
              <View style={styles.timeSelector}>
                {timeOptions.map((option) => (
                  <TouchableOpacity
                    key={`${option.hour}-${option.minute}`}
                    style={[
                      styles.timeButton,
                      { backgroundColor: theme.background, borderColor: theme.border },
                      goalReminderHour === option.hour && goalReminderMinute === option.minute && 
                      { backgroundColor: theme.gold, borderColor: theme.gold }
                    ]}
                    onPress={() => {
                      setGoalReminderHour(option.hour);
                      setGoalReminderMinute(option.minute);
                    }}
                  >
                    <Text style={[
                      styles.timeButtonText,
                      { color: goalReminderHour === option.hour && goalReminderMinute === option.minute ? theme.background : theme.textSecondary }
                    ]}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            
            <View style={styles.modalButtons}>
              {isEditMode ? (
                <>
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: theme.warning }]}
                    onPress={onDelete}
                  >
                    <Text style={[styles.deleteButtonText, { color: theme.text }]}>Eliminar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: theme.primary }]}
                    onPress={onSave}
                  >
                    <Text style={[styles.createButtonText, { color: theme.text }]}>Guardar</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: theme.border }]}
                    onPress={onClose}
                  >
                    <Text style={[styles.cancelButtonText, { color: theme.text }]}>Cancelar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, { backgroundColor: theme.primary }]}
                    onPress={onSave}
                  >
                    <Text style={[styles.createButtonText, { color: theme.text }]}>Crear</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 20,
    padding: 24,
    width: '100%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  habitInfo: {
    flex: 1,
    marginRight: 12,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  switchSubLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  habitConfig: {
    marginBottom: 12,
  },
  habitDaysSelector: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  habitDayButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  habitDayButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  timeScroll: {
    marginBottom: 12,
  },
  timeSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  timeButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  timeButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
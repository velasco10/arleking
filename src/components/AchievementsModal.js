import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

export default function AchievementsModal({ visible, onClose, achievements, onSaveAchievements, goals }) {
  const { theme } = useTheme();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newReward, setNewReward] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [newTargetValue, setNewTargetValue] = useState('');

  const conditionTypes = [
    { key: 'total_points', label: '💎 Puntos totales acumulados', placeholder: 'ej: 1000' },
    { key: 'weekly_percent', label: '📅 % objetivos semanales', placeholder: 'ej: 80' },
    { key: 'daily_streak', label: '🔥 Días consecutivos', placeholder: 'ej: 7' },
  ];

  const calculateProgress = (achievement) => {
    const { condition, targetValue } = achievement;
    
    if (condition === 'total_points') {
      const totalPoints = goals.reduce((sum, goal) => {
        return sum + Object.keys(goal.completions || {}).reduce((pts, date) => {
          const value = goal.completions[date];
          if (goal.type === 'BOOLEAN') {
            return pts + (value ? (goal.points || 0) : 0);
          } else {
            const target = goal.target || 1;
            return pts + (value >= target ? (goal.points || 0) : Math.round(((goal.points || 0) * value) / target));
          }
        }, 0);
      }, 0);
      return Math.min((totalPoints / targetValue) * 100, 100);
    }
    
    if (condition === 'weekly_percent') {
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      
      let total = 0;
      let completed = 0;
      
      for (let i = 0; i < 7; i++) {
        const date = new Date(weekStart);
        date.setDate(weekStart.getDate() + i);
        const dateStr = date.toISOString().split('T')[0];
        
        goals.forEach(goal => {
          total++;
          const value = goal.completions?.[dateStr];
          if (goal.type === 'BOOLEAN' && value) completed++;
          else if (value >= (goal.target || 1)) completed++;
        });
      }
      
      const percent = total > 0 ? (completed / total) * 100 : 0;
      return percent >= targetValue ? 100 : (percent / targetValue) * 100;
    }
    
    if (condition === 'daily_streak') {
      let maxStreak = 0;
      const today = new Date();
      
      for (let g = 0; g < goals.length; g++) {
        let streak = 0;
        for (let i = 0; i < 365; i++) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          const val = goals[g].completions?.[dateStr];
          const done = goals[g].type === 'BOOLEAN' ? !!val : val >= (goals[g].target || 1);
          if (done) streak++;
          else break;
        }
        maxStreak = Math.max(maxStreak, streak);
      }
      
      return Math.min((maxStreak / targetValue) * 100, 100);
    }
    
    return 0;
  };

  const addAchievement = () => {
    if (!newTitle.trim() || !newReward.trim() || !newCondition || !newTargetValue) {
      Alert.alert('Error', 'Completa todos los campos');
      return;
    }

    const newAch = {
      id: Date.now().toString(),
      title: newTitle,
      reward: newReward,
      condition: newCondition,
      targetValue: parseFloat(newTargetValue),
      completed: false,
      completedDate: null,
    };

    onSaveAchievements([...achievements, newAch]);
    setNewTitle('');
    setNewReward('');
    setNewCondition('');
    setNewTargetValue('');
    setShowAddForm(false);
  };

  const toggleComplete = (id) => {
    const updated = achievements.map(a => 
      a.id === id 
        ? { ...a, completed: !a.completed, completedDate: !a.completed ? new Date().toISOString() : null }
        : a
    );
    onSaveAchievements(updated);
  };

  const deleteAchievement = (id) => {
    Alert.alert('Eliminar', '¿Seguro?', [
      { text: 'No', style: 'cancel' },
      { text: 'Sí', onPress: () => onSaveAchievements(achievements.filter(a => a.id !== id)) },
    ]);
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.content, { backgroundColor: theme.cardBg }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>🏆 Mis Logros</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={[styles.close, { color: theme.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll}>
            {achievements.length === 0 && !showAddForm && (
              <View style={[styles.empty, { backgroundColor: theme.background }]}>
                <Text style={styles.emptyEmoji}>🎯</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No tienes logros aún</Text>
              </View>
            )}

            {achievements.map((ach) => {
              const progress = calculateProgress(ach);
              return (
                <TouchableOpacity
                  key={ach.id}
                  style={[styles.achCard, { backgroundColor: theme.background, borderColor: theme.border }, ach.completed && { backgroundColor: '#1e3a2f', borderColor: theme.success }]}
                  onLongPress={() => deleteAchievement(ach.id)}
                >
                  <View style={styles.achHeader}>
                    <Text style={[styles.achTitle, { color: theme.text }]}>{ach.title}</Text>
                    <TouchableOpacity onPress={() => toggleComplete(ach.id)}>
                      <Text style={styles.checkbox}>{ach.completed ? '✅' : '⬜'}</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={[styles.reward, { color: theme.gold }]}>🎁 {ach.reward}</Text>
                  {!ach.completed && (
                    <View style={styles.progressRow}>
                      <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
                        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: theme.primary }]} />
                      </View>
                      <Text style={[styles.progressText, { color: theme.textSecondary }]}>{Math.round(progress)}%</Text>
                    </View>
                  )}
                  {ach.completed && ach.completedDate && (
                    <Text style={[styles.completedDate, { color: theme.success }]}>
                      ✓ {new Date(ach.completedDate).toLocaleDateString('es-ES')}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}

            {showAddForm && (
              <View style={[styles.form, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Text style={[styles.formTitle, { color: theme.text }]}>Nuevo Logro</Text>
                <TextInput style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border }]} placeholder="Título" placeholderTextColor={theme.textTertiary} value={newTitle} onChangeText={setNewTitle} />
                <TextInput style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border }]} placeholder="Recompensa (ej: Ir al cine)" placeholderTextColor={theme.textTertiary} value={newReward} onChangeText={setNewReward} />
                
                <Text style={[styles.label, { color: theme.textSecondary }]}>Condición:</Text>
                {conditionTypes.map((type) => (
                  <TouchableOpacity
                    key={type.key}
                    style={[styles.condBtn, { backgroundColor: theme.cardBg, borderColor: theme.border }, newCondition === type.key && { backgroundColor: theme.primary }]}
                    onPress={() => setNewCondition(type.key)}
                  >
                    <Text style={[styles.condText, { color: theme.text }]}>{type.label}</Text>
                  </TouchableOpacity>
                ))}
                
                <TextInput 
                  style={[styles.input, { backgroundColor: theme.cardBg, color: theme.text, borderColor: theme.border }]} 
                  placeholder={conditionTypes.find(t => t.key === newCondition)?.placeholder || "Valor objetivo"} 
                  placeholderTextColor={theme.textTertiary} 
                  keyboardType="numeric" 
                  value={newTargetValue} 
                  onChangeText={setNewTargetValue} 
                />
                
                <View style={styles.formBtns}>
                  <TouchableOpacity style={[styles.formBtn, { backgroundColor: theme.border }]} onPress={() => { setShowAddForm(false); setNewTitle(''); setNewReward(''); setNewCondition(''); setNewTargetValue(''); }}>
                    <Text style={[styles.formBtnText, { color: theme.text }]}>Cancelar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.formBtn, { backgroundColor: theme.primary }]} onPress={addAchievement}>
                    <Text style={[styles.formBtnText, { color: theme.text }]}>Crear</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>

          {!showAddForm && (
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: theme.primary }]} onPress={() => setShowAddForm(true)}>
              <Text style={[styles.addBtnText, { color: theme.text }]}>+ Añadir Logro</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  content: { borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '90%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: 'bold' },
  close: { fontSize: 28 },
  scroll: { maxHeight: 500 },
  empty: { padding: 40, alignItems: 'center', borderRadius: 12 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16 },
  achCard: { padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1 },
  achHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  achTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
  checkbox: { fontSize: 24 },
  reward: { fontSize: 14, marginBottom: 8, fontWeight: '500' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  progressBar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  progressText: { fontSize: 12, fontWeight: '600', minWidth: 40 },
  completedDate: { fontSize: 11, marginTop: 4 },
  form: { padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1 },
  formTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  label: { fontSize: 14, marginBottom: 8 },
  input: { borderRadius: 8, padding: 12, marginBottom: 12, borderWidth: 1 },
  condBtn: { padding: 12, borderRadius: 8, marginBottom: 8, borderWidth: 1 },
  condText: { fontSize: 14 },
  formBtns: { flexDirection: 'row', gap: 12 },
  formBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  formBtnText: { fontSize: 15, fontWeight: '600' },
  addBtn: { padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  addBtnText: { fontSize: 16, fontWeight: '600' },
});
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { loadWeightData, addWeightEntry } from '../../utils/weightTracking';

const screenWidth = Dimensions.get('window').width;

export default function WeightChart() {
  const [weightData, setWeightData] = useState({});
  const [weightHistory, setWeightHistory] = useState([]);
  const [weightLabels, setWeightLabels] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [frequency, setFrequency] = useState(7); // Por defecto semanal
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadData();
  }, [frequency]);

  const loadData = async () => {
    const data = await loadWeightData();
    setWeightData(data);
    calculateWeightHistory(data);
  };

  const calculateWeightHistory = (data) => {
    const today = new Date();
    const history = [];
    const labels = [];
    const days = 30; // Mostrar últimos 30 días

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      if (data[dateStr]) {
        history.push(data[dateStr]);
        const dayLabel = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
        labels.push(dayLabel);
      }
    }

    setWeightHistory(history);
    setWeightLabels(labels);
  };

  const handleAddWeight = async () => {
    if (!newWeight || parseFloat(newWeight) <= 0) {
      Alert.alert('Error', 'Introduce un peso válido');
      return;
    }

    const updatedData = await addWeightEntry(selectedDate, newWeight);
    setWeightData(updatedData);
    calculateWeightHistory(updatedData);
    setNewWeight('');
    setModalVisible(false);
  };

  const canAddWeightToday = () => {
    const today = new Date().toISOString().split('T')[0];
    if (weightData[today]) return false;

    // Verificar si han pasado los días de frecuencia desde la última entrada
    const dates = Object.keys(weightData).sort().reverse();
    if (dates.length === 0) return true;

    const lastDate = new Date(dates[0]);
    const daysSinceLastEntry = Math.floor((new Date() - lastDate) / (1000 * 60 * 60 * 24));

    return daysSinceLastEntry >= frequency;
  };

  const getLatestWeight = () => {
    const dates = Object.keys(weightData).sort().reverse();
    return dates.length > 0 ? weightData[dates[0]] : null;
  };

  const getWeightChange = () => {
    if (weightHistory.length < 2) return null;
    const first = weightHistory[0];
    const last = weightHistory[weightHistory.length - 1];
    const change = last - first;
    return change.toFixed(1);
  };

  const latestWeight = getLatestWeight();
  const weightChange = getWeightChange();

  const frequencyOptions = [
    { label: 'Diario', value: 1 },
    { label: 'Cada 3 días', value: 3 },
    { label: 'Semanal', value: 7 },
    { label: 'Quincenal', value: 15 },
    { label: 'Mensual', value: 30 },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>⚖️ Peso Corporal</Text>
        <TouchableOpacity onPress={() => setSettingsVisible(true)}>
          <Text style={styles.settingsButton}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {latestWeight && (
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{latestWeight} kg</Text>
            <Text style={styles.statLabel}>Último registro</Text>
          </View>
          {weightChange && (
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: parseFloat(weightChange) < 0 ? 'theme.success' : 'theme.warning' }]}>
                {weightChange > 0 ? '+' : ''}{weightChange} kg
              </Text>
              <Text style={styles.statLabel}>Cambio (30d)</Text>
            </View>
          )}
        </View>
      )}

      {weightHistory.length >= 2 ? (
        <LineChart
          data={{
            labels: weightLabels,
            datasets: [
              {
                data: weightHistory,
              },
            ],
          }}
          width={screenWidth - 80}
          height={200}
          chartConfig={{
            backgroundColor: 'theme.cardBg',
            backgroundGradientFrom: 'theme.cardBg',
            backgroundGradientTo: 'theme.cardBg',
            decimalPlaces: 1,
            color: (opacity = 1) => `rgba(251, 191, 36, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: '5',
              strokeWidth: '2',
              stroke: 'theme.gold',
            },
          }}
          bezier
          style={styles.chart}
        />
      ) : (
        <View style={styles.emptyChart}>
          <Text style={styles.emptyChartText}>Añade al menos 2 registros para ver la gráfica</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.addButton, !canAddWeightToday() && styles.addButtonDisabled]}
        onPress={() => {
          if (canAddWeightToday()) {
            setModalVisible(true);
          } else {
            Alert.alert(
              'Espera',
              `Según tu frecuencia (cada ${frequency} ${frequency === 1 ? 'día' : 'días'}), aún no puedes añadir un nuevo registro.`
            );
          }
        }}
      >
        <Text style={styles.addButtonText}>+ Añadir peso</Text>
      </TouchableOpacity>

      {/* Modal para añadir peso */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Registrar peso</Text>

            <Text style={styles.label}>Fecha</Text>
            <Text style={styles.dateText}>{new Date(selectedDate).toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</Text>

            <Text style={styles.label}>Peso (kg)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: 70.5"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
              value={newWeight}
              onChangeText={setNewWeight}
              autoFocus
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setNewWeight('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddWeight}
              >
                <Text style={styles.saveButtonText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de configuración */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={settingsVisible}
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>⚙️ Configuración de peso</Text>

            <Text style={styles.label}>Frecuencia de registro</Text>
            
            {frequencyOptions.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[styles.frequencyOption, frequency === option.value && styles.frequencyOptionActive]}
                onPress={() => setFrequency(option.value)}
              >
                <Text style={[styles.frequencyOptionText, frequency === option.value && styles.frequencyOptionTextActive]}>
                  {option.label}
                </Text>
                {frequency === option.value && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton, { marginTop: 16 }]}
              onPress={() => setSettingsVisible(false)}
            >
              <Text style={styles.saveButtonText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'theme.cardBg',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'theme.border',
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: 'theme.text',
  },
  settingsButton: {
    fontSize: 20,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'theme.gold',
  },
  statLabel: {
    fontSize: 11,
    color: 'theme.textSecondary',
    marginTop: 4,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  emptyChart: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartText: {
    color: 'theme.textTertiary',
    fontSize: 14,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: 'theme.gold',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  addButtonDisabled: {
    backgroundColor: 'theme.border',
  },
  addButtonText: {
    color: 'theme.background',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: 'theme.cardBg',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'theme.text',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: 'theme.textSecondary',
    marginBottom: 8,
    marginTop: 12,
  },
  dateText: {
    fontSize: 16,
    color: 'theme.text',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'theme.background',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: 'theme.text',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'theme.border',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'theme.border',
  },
  cancelButtonText: {
    color: 'theme.text',
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: 'theme.gold',
  },
  saveButtonText: {
    color: 'theme.background',
    fontSize: 16,
    fontWeight: '600',
  },
  frequencyOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'theme.background',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'theme.border',
  },
  frequencyOptionActive: {
    backgroundColor: '#1e3a5f',
    borderColor: 'theme.primary',
  },
  frequencyOptionText: {
    color: 'theme.textSecondary',
    fontSize: 16,
  },
  frequencyOptionTextActive: {
    color: 'theme.text',
    fontWeight: '600',
  },
  checkmark: {
    color: 'theme.primary',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
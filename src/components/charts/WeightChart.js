import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Dimensions, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../../contexts/ThemeContext';

const screenWidth = Dimensions.get('window').width;
const WEIGHT_DATA_KEY = 'weight_tracking_data';
const WEIGHT_FREQUENCY_KEY = 'weight_tracking_frequency';

export default function WeightChart() {
  const { theme } = useTheme();
  const [weightData, setWeightData] = useState([]);
  const [currentWeight, setCurrentWeight] = useState('');
  const [frequency, setFrequency] = useState('weekly');
  const [showInput, setShowInput] = useState(false);

  useEffect(() => {
    loadWeightData();
    loadFrequency();
  }, []);

  const loadWeightData = async () => {
    try {
      const stored = await AsyncStorage.getItem(WEIGHT_DATA_KEY);
      if (stored) {
        setWeightData(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading weight data:', error);
    }
  };

  const loadFrequency = async () => {
    try {
      const stored = await AsyncStorage.getItem(WEIGHT_FREQUENCY_KEY);
      if (stored) {
        setFrequency(stored);
      }
    } catch (error) {
      console.error('Error loading frequency:', error);
    }
  };

  const saveWeightData = async (data) => {
    try {
      await AsyncStorage.setItem(WEIGHT_DATA_KEY, JSON.stringify(data));
      setWeightData(data);
    } catch (error) {
      console.error('Error saving weight data:', error);
    }
  };

  const saveFrequency = async (freq) => {
    try {
      await AsyncStorage.setItem(WEIGHT_FREQUENCY_KEY, freq);
      setFrequency(freq);
    } catch (error) {
      console.error('Error saving frequency:', error);
    }
  };

  const addWeight = () => {
    const weight = parseFloat(currentWeight);
    if (!weight || weight <= 0) {
      Alert.alert('Error', 'Introduce un peso válido');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    const newData = [...weightData.filter(d => d.date !== today), { date: today, weight }];
    newData.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    saveWeightData(newData);
    setCurrentWeight('');
    setShowInput(false);
  };

  const getChartData = () => {
    if (weightData.length === 0) return { labels: [''], datasets: [{ data: [0] }] };

    const sortedData = [...weightData].sort((a, b) => new Date(a.date) - new Date(b.date));
    const labels = sortedData.map(d => {
      const date = new Date(d.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });
    const data = sortedData.map(d => d.weight);

    return { labels, datasets: [{ data }] };
  };

  const chartData = getChartData();

  return (
    <View style={[styles.container, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>⚖️ Seguimiento de Peso</Text>
        <TouchableOpacity onPress={() => setShowInput(!showInput)}>
          <Text style={[styles.addButton, { color: theme.primary }]}>{showInput ? '✕' : '+'}</Text>
        </TouchableOpacity>
      </View>

      {showInput && (
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, { backgroundColor: theme.background, color: theme.text, borderColor: theme.border }]}
            placeholder="Peso en kg"
            placeholderTextColor={theme.textTertiary}
            keyboardType="decimal-pad"
            value={currentWeight}
            onChangeText={setCurrentWeight}
          />
          <TouchableOpacity 
            style={[styles.saveButton, { backgroundColor: theme.primary }]} 
            onPress={addWeight}
          >
            <Text style={[styles.saveButtonText, { color: theme.text }]}>Guardar</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.frequencySelector}>
        {['daily', 'weekly', 'monthly'].map((freq) => (
          <TouchableOpacity
            key={freq}
            style={[
              styles.frequencyButton,
              { backgroundColor: theme.background, borderColor: theme.border },
              frequency === freq && { backgroundColor: theme.primary, borderColor: theme.primary }
            ]}
            onPress={() => saveFrequency(freq)}
          >
            <Text style={[
              styles.frequencyText,
              { color: frequency === freq ? theme.text : theme.textSecondary }
            ]}>
              {freq === 'daily' ? 'Diario' : freq === 'weekly' ? 'Semanal' : 'Mensual'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {weightData.length > 0 ? (
        <LineChart
          data={chartData}
          width={screenWidth - 80}
          height={200}
          chartConfig={{
            backgroundColor: theme.cardBg,
            backgroundGradientFrom: theme.cardBg,
            backgroundGradientTo: theme.cardBg,
            decimalPlaces: 1,
            color: (opacity = 1) => `rgba(96, 165, 250, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
            propsForDots: { r: '4', strokeWidth: '2', stroke: theme.primary },
          }}
          bezier
          style={styles.chart}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No hay datos de peso todavía
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  addButton: {
    fontSize: 28,
    fontWeight: '300',
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
  },
  saveButton: {
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
  },
  saveButtonText: {
    fontWeight: '600',
  },
  frequencySelector: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  frequencyButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  frequencyText: {
    fontSize: 12,
    fontWeight: '500',
  },
  chart: {
    borderRadius: 16,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
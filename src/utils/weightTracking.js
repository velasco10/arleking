import AsyncStorage from '@react-native-async-storage/async-storage';

const WEIGHT_STORAGE_KEY = 'arleking_weight_data';

export const loadWeightData = async () => {
  try {
    const storedData = await AsyncStorage.getItem(WEIGHT_STORAGE_KEY);
    if (storedData) {
      return JSON.parse(storedData);
    }
    return {};
  } catch (error) {
    console.error('Error al cargar datos de peso:', error);
    return {};
  }
};

export const saveWeightData = async (weightData) => {
  try {
    await AsyncStorage.setItem(WEIGHT_STORAGE_KEY, JSON.stringify(weightData));
  } catch (error) {
    console.error('Error al guardar datos de peso:', error);
  }
};

export const addWeightEntry = async (date, weight) => {
  const weightData = await loadWeightData();
  weightData[date] = parseFloat(weight);
  await saveWeightData(weightData);
  return weightData;
};

export const getWeightHistory = async (days = 30) => {
  const weightData = await loadWeightData();
  const today = new Date();
  const history = [];
  const labels = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    if (weightData[dateStr]) {
      history.push(weightData[dateStr]);
      const dayLabel = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
      labels.push(dayLabel);
    }
  }

  return { history, labels };
};
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'arleking_goals';

export const loadGoalsFromStorage = async () => {
  try {
    const storedGoals = await AsyncStorage.getItem(STORAGE_KEY);
    if (storedGoals) {
      return JSON.parse(storedGoals);
    }
    return null;
  } catch (error) {
    console.error('Error al cargar objetivos:', error);
    return null;
  }
};

export const saveGoalsToStorage = async (goals) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  } catch (error) {
    console.error('Error al guardar objetivos:', error);
  }
};
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIFICATION_SETTINGS_KEY = 'arleking_notification_settings';

// Configurar cómo se manejan las notificaciones
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Solicitar permisos
export const requestNotificationPermissions = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  return true;
};

// Programar notificación diaria
export const scheduleDailyReminder = async (hour, minute, title = '🐻 Arleking te recuerda') => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return null;
  }

  // Cancelar notificaciones anteriores
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Programar nueva notificación
  const trigger = {
    hour,
    minute,
    repeats: true,
  };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body: '¡Es hora de completar tus objetivos diarios!',
      data: { type: 'daily_reminder' },
    },
    trigger,
  });

  return id;
};

// Programar recordatorio para un objetivo específico
export const scheduleGoalReminder = async (goalId, goalTitle, hour, minute) => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return null;
  }

  const trigger = {
    hour,
    minute,
    repeats: true,
  };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⚡ Recordatorio: ${goalTitle}`,
      body: '¡No olvides completar este objetivo hoy!',
      data: { type: 'goal_reminder', goalId },
    },
    trigger,
  });

  return id;
};

// Cancelar todas las notificaciones
export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

// Cancelar notificación específica
export const cancelNotification = async (notificationId) => {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};

// Obtener notificaciones programadas
export const getScheduledNotifications = async () => {
  return await Notifications.getAllScheduledNotificationsAsync();
};

// Guardar configuración de notificaciones
export const saveNotificationSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error al guardar configuración de notificaciones:', error);
  }
};

// Cargar configuración de notificaciones
export const loadNotificationSettings = async () => {
  try {
    const settings = await AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY);
    if (settings) {
      return JSON.parse(settings);
    }
    return {
      enabled: false,
      dailyReminderEnabled: false,
      dailyReminderHour: 20,
      dailyReminderMinute: 0,
      goalReminders: {}, // { goalId: { enabled: true, hour: 10, minute: 0, notificationId: 'xxx' } }
    };
  } catch (error) {
    console.error('Error al cargar configuración de notificaciones:', error);
    return {
      enabled: false,
      dailyReminderEnabled: false,
      dailyReminderHour: 20,
      dailyReminderMinute: 0,
      goalReminders: {},
    };
  }
};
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

// Programar notificación diaria (CON TIPO CORRECTO)
export const scheduleDailyReminder = async (hour, minute, title = '🐻 Arleking te recuerda') => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission) {
    return null;
  }

  // Cancelar notificaciones anteriores
  await Notifications.cancelAllScheduledNotificationsAsync();

  // ✅ TRIGGER CORRECTO CON type: 'daily'
  const trigger = {
    type: 'daily',
    hour,
    minute,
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

  // ✅ TRIGGER CORRECTO CON type: 'daily'
  const trigger = {
    type: 'daily',
    hour,
    minute,
  };

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: `⚡ ${goalTitle}`,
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
      goalReminders: {},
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

// Sincronizar recordatorios de objetivos con notificaciones
export const syncGoalReminders = async (goals, currentSettings) => {
  const hasPermission = await requestNotificationPermissions();
  if (!hasPermission || !currentSettings.enabled) {
    return currentSettings;
  }

  const newSettings = { ...currentSettings, goalReminders: {} };

  for (const goal of goals) {
    if (goal.reminderTime && goal.reminderTime.hour !== null && goal.reminderTime.minute !== null) {
      try {
        const id = await scheduleGoalReminder(
          goal.id,
          goal.title,
          goal.reminderTime.hour,
          goal.reminderTime.minute
        );
        if (id) {
          newSettings.goalReminders[goal.id] = {
            enabled: true,
            hour: goal.reminderTime.hour,
            minute: goal.reminderTime.minute,
            notificationId: id,
          };
        }
      } catch (error) {
        console.error(`Error al programar recordatorio para ${goal.title}:`, error);
      }
    }
  }

  await saveNotificationSettings(newSettings);
  return newSettings;
};

// Cambiar estado global de notificaciones
export const toggleNotificationsEnabled = async (enabled) => {
  const settings = await loadNotificationSettings();
  settings.enabled = enabled;

  if (!enabled) {
    await cancelAllNotifications();
  }

  await saveNotificationSettings(settings);
  return settings;
};

// Cambiar recordatorio diario
export const toggleDailyReminder = async (enabled, hour, minute) => {
  try {
    console.log('[Notif] Toggling daily reminder:', { enabled, hour, minute });
    const settings = await loadNotificationSettings();

    if (enabled) {
      console.log('[Notif] Solicitando permisos...');
      const hasPermission = await requestNotificationPermissions();
      console.log('[Notif] Permisos otorgados:', hasPermission);

      if (!hasPermission) {
        console.log('[Notif] Permisos denegados, abortando');
        return settings;
      }

      console.log('[Notif] Programando notificación diaria...');
      const id = await scheduleDailyReminder(hour, minute);
      console.log('[Notif] Notificación programada con ID:', id);

      settings.dailyReminderEnabled = true;
      settings.dailyReminderHour = hour;
      settings.dailyReminderMinute = minute;
    } else {
      console.log('[Notif] Cancelando todas las notificaciones');
      await cancelAllNotifications();
      settings.dailyReminderEnabled = false;
    }

    await saveNotificationSettings(settings);
    console.log('[Notif] Configuración guardada:', settings);
    return settings;
  } catch (error) {
    console.error('[Notif] Error en toggleDailyReminder:', error);
    throw error;
  }
};

// Listener para notificaciones entrantes
export const setupNotificationListener = (onNotification) => {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
    const { type, goalId } = response.notification.request.content.data;

    if (onNotification) {
      onNotification({ type, goalId });
    }
  });

  return () => subscription.remove();
};

// Enviar notificación de prueba inmediata
export const sendTestNotification = async () => {
  try {
    console.log('[Notif] Enviando notificación de prueba...');
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.log('[Notif] Permisos denegados para test');
      return false;
    }

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🐻 ¡Notificación de prueba!',
        body: 'Si ves esto, las notificaciones funcionan correctamente',
        data: { type: 'test' },
      },
      trigger: null, // null = inmediato
    });

    console.log('[Notif] Notificación de prueba enviada con ID:', id);
    return true;
  } catch (error) {
    console.error('[Notif] Error al enviar notificación de prueba:', error);
    throw error;
  }
};
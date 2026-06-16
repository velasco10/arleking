import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Platform,
    TouchableOpacity,
    Switch,
    Alert,
} from 'react-native';
import { loadGoalsFromStorage } from '../utils/storage';
import { useTheme } from '../contexts/ThemeContext';
import {
    loadNotificationSettings,
    toggleNotificationsEnabled,
    toggleDailyReminder,
    syncGoalReminders,
    sendTestNotification,
} from '../utils/notifications';

export default function SettingsScreen() {
    const { theme } = useTheme();
    const [goals, setGoals] = useState([]);
    const [notificationSettings, setNotificationSettings] = useState(null);
    const [showTimeSelector, setShowTimeSelector] = useState(false);
    const [selectedHour, setSelectedHour] = useState(20);
    const [selectedMinute, setSelectedMinute] = useState(0);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const storedGoals = await loadGoalsFromStorage();
        if (storedGoals) {
            setGoals(storedGoals);
        }

        const settings = await loadNotificationSettings();
        setNotificationSettings(settings);
        setSelectedHour(settings.dailyReminderHour);
        setSelectedMinute(settings.dailyReminderMinute);
    };

    const handleToggleNotifications = async (enabled) => {
        try {
            console.log('[Settings] Toggling notifications:', enabled);
            const updated = await toggleNotificationsEnabled(enabled);
            console.log('[Settings] Notifications toggled:', updated);
            setNotificationSettings(updated);

            if (enabled) {
                Alert.alert('✅ Notificaciones activadas', 'Ahora puedes configurar recordatorios');
            } else {
                Alert.alert('❌ Notificaciones desactivadas', 'No recibirás ningún recordatorio');
            }
        } catch (error) {
            console.error('[Settings] Error toggling notifications:', error);
            Alert.alert('⚠️ Error', 'No se pudo cambiar la configuración: ' + error.message);
        }
    };

    const handleToggleDailyReminder = async (enabled) => {
        if (!notificationSettings) return;

        try {
            console.log('[Settings] Toggling daily reminder:', enabled);
            const updated = await toggleDailyReminder(enabled, selectedHour, selectedMinute);
            console.log('[Settings] Settings updated:', updated);
            setNotificationSettings(updated);

            if (enabled) {
                Alert.alert(
                    '✅ Recordatorio diario activado',
                    `Recibirás un recordatorio a las ${String(selectedHour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}`
                );
            } else {
                Alert.alert('❌ Recordatorio desactivado', 'No recibirás más recordatorios diarios');
            }
        } catch (error) {
            console.error('[Settings] Error toggling daily reminder:', error);
            Alert.alert('⚠️ Error', 'No se pudo activar el recordatorio: ' + error.message);
        }
    };

    const handleTestNotification = async () => {
        try {
            console.log('[Settings] Enviando notificación de prueba...');
            const sent = await sendTestNotification();
            if (sent) {
                Alert.alert('✅ Enviada', 'Deberías ver una notificación en unos segundos');
            } else {
                Alert.alert('⚠️', 'No se pudo enviar (permisos denegados)');
            }
        } catch (error) {
            console.error('[Settings] Error en test:', error);
            Alert.alert('❌ Error', error.message);
        }
    };

    const handleChangeDailyReminderTime = async () => {
        if (!notificationSettings?.enabled) {
            Alert.alert('⚠️', 'Primero activa las notificaciones');
            return;
        }

        try {
            const updated = await toggleDailyReminder(true, selectedHour, selectedMinute);
            setNotificationSettings(updated);
            setShowTimeSelector(false);
            Alert.alert(
                '⏰ Recordatorio actualizado',
                `Nueva hora: ${String(selectedHour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}`
            );
        } catch (error) {
            console.error('[Settings] Error changing time:', error);
            Alert.alert('❌ Error', 'No se pudo actualizar la hora');
        }
    };

    const goalsWithReminders = goals.filter(g => g.reminderTime);

    if (!notificationSettings) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <Text style={{ color: theme.text, padding: 20 }}>Cargando...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
                <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>⚙️ Configuración</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Ajustes y preferencias</Text>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>🔔 Notificaciones</Text>

                    <View style={[styles.settingCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <View style={styles.settingLeft}>
                            <Text style={[styles.settingTitle, { color: theme.text }]}>Notificaciones</Text>
                            <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                                {notificationSettings.enabled ? 'Activadas' : 'Desactivadas'}
                            </Text>
                        </View>
                        <Switch
                            value={notificationSettings.enabled}
                            onValueChange={handleToggleNotifications}
                            trackColor={{ false: theme.border, true: theme.primary }}
                        />
                    </View>

                    {notificationSettings.enabled && (
                        <>
                            <TouchableOpacity
                                style={[styles.testButton, { backgroundColor: theme.success }]}
                                onPress={handleTestNotification}
                            >
                                <Text style={styles.testButtonText}>📬 Enviar notificación de prueba</Text>
                            </TouchableOpacity>

                            <View style={[styles.settingCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <View style={styles.settingLeft}>
                                    <Text style={[styles.settingTitle, { color: theme.text }]}>Recordatorio diario</Text>
                                    <Text style={[styles.settingDesc, { color: theme.textSecondary }]}>
                                        {notificationSettings.dailyReminderEnabled ? `${String(notificationSettings.dailyReminderHour).padStart(2, '0')}:${String(notificationSettings.dailyReminderMinute).padStart(2, '0')}` : 'Desactivado'}
                                    </Text>
                                </View>
                                <Switch
                                    value={notificationSettings.dailyReminderEnabled}
                                    onValueChange={handleToggleDailyReminder}
                                    trackColor={{ false: theme.border, true: theme.primary }}
                                />
                            </View>

                            {notificationSettings.dailyReminderEnabled && (
                                <TouchableOpacity
                                    style={[styles.timeButton, { backgroundColor: theme.primary }]}
                                    onPress={() => setShowTimeSelector(!showTimeSelector)}
                                >
                                    <Text style={styles.timeButtonText}>
                                        ⏰ Cambiar hora: {String(selectedHour).padStart(2, '0')}:{String(selectedMinute).padStart(2, '0')}
                                    </Text>
                                </TouchableOpacity>
                            )}

                            {showTimeSelector && (
                                <View style={[styles.timePicker, { backgroundColor: theme.cardBg }]}>
                                    <View style={styles.timePickerRow}>
                                        <View style={styles.timeInputContainer}>
                                            <Text style={[styles.timeLabel, { color: theme.text }]}>Horas</Text>
                                            <View style={styles.spinnerButtons}>
                                                <TouchableOpacity
                                                    style={[styles.spinnerButton, { borderColor: theme.border }]}
                                                    onPress={() => setSelectedHour(h => (h + 1) % 24)}
                                                >
                                                    <Text style={[styles.spinnerText, { color: theme.primary }]}>+</Text>
                                                </TouchableOpacity>
                                                <Text style={[styles.timeValue, { color: theme.text }]}>
                                                    {String(selectedHour).padStart(2, '0')}
                                                </Text>
                                                <TouchableOpacity
                                                    style={[styles.spinnerButton, { borderColor: theme.border }]}
                                                    onPress={() => setSelectedHour(h => (h - 1 + 24) % 24)}
                                                >
                                                    <Text style={[styles.spinnerText, { color: theme.primary }]}>−</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>

                                        <Text style={[styles.timeSeparator, { color: theme.text }]}>:</Text>

                                        <View style={styles.timeInputContainer}>
                                            <Text style={[styles.timeLabel, { color: theme.text }]}>Minutos</Text>
                                            <View style={styles.spinnerButtons}>
                                                <TouchableOpacity
                                                    style={[styles.spinnerButton, { borderColor: theme.border }]}
                                                    onPress={() => setSelectedMinute(m => (m + 5) % 60)}
                                                >
                                                    <Text style={[styles.spinnerText, { color: theme.primary }]}>+</Text>
                                                </TouchableOpacity>
                                                <Text style={[styles.timeValue, { color: theme.text }]}>
                                                    {String(selectedMinute).padStart(2, '0')}
                                                </Text>
                                                <TouchableOpacity
                                                    style={[styles.spinnerButton, { borderColor: theme.border }]}
                                                    onPress={() => setSelectedMinute(m => (m - 5 + 60) % 60)}
                                                >
                                                    <Text style={[styles.spinnerText, { color: theme.primary }]}>−</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    </View>

                                    <TouchableOpacity
                                        style={[styles.confirmButton, { backgroundColor: theme.primary }]}
                                        onPress={handleChangeDailyReminderTime}
                                    >
                                        <Text style={styles.confirmButtonText}>Guardar hora</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>⏰ Recordatorios programados</Text>

                    {goalsWithReminders.length === 0 ? (
                        <View style={[styles.emptyState, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                                No hay recordatorios configurados
                            </Text>
                            <Text style={[styles.emptySubtext, { color: theme.textTertiary }]}>
                                Añade recordatorios al editar tus objetivos
                            </Text>
                        </View>
                    ) : (
                        goalsWithReminders.map((goal) => (
                            <View key={goal.id} style={[styles.reminderCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <View style={styles.reminderInfo}>
                                    <Text style={[styles.reminderTitle, { color: theme.text }]}>{goal.title}</Text>
                                    {goal.reminderTime && typeof goal.reminderTime.hour === 'number' && typeof goal.reminderTime.minute === 'number' && (
                                        <Text style={[styles.reminderTime, { color: theme.gold }]}>
                                            ⏰ {String(goal.reminderTime.hour).padStart(2, '0')}:
                                            {String(goal.reminderTime.minute).padStart(2, '0')}
                                        </Text>
                                    )}
                                </View>
                                {goal.isHabit && (
                                    <View style={[styles.habitBadge, { backgroundColor: theme.success }]}>
                                        <Text style={[styles.habitBadgeText, { color: theme.background }]}>Hábito</Text>
                                    </View>
                                )}
                            </View>
                        ))
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>ℹ️ Información</Text>

                    <View style={[styles.infoCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Versión</Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>1.0.0</Text>
                    </View>

                    <View style={[styles.infoCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Total de objetivos</Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>{goals.length}</Text>
                    </View>

                    <View style={[styles.infoCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Hábitos activos</Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                            {goals.filter(g => g.isHabit && !g.habitCompletedDate).length}
                        </Text>
                    </View>

                    <View style={[styles.infoCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Hábitos completados</Text>
                        <Text style={[styles.infoValue, { color: theme.text }]}>
                            {goals.filter(g => g.isHabit && g.habitCompletedDate).length}
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingBottom: 80,
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: 24,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    headerSubtitle: {
        fontSize: 16,
    },
    section: {
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
    },
    settingCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    settingLeft: {
        flex: 1,
        marginRight: 16,
    },
    settingTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    settingDesc: {
        fontSize: 13,
    },
    testButton: {
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
    },
    testButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    timeButton: {
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
    },
    timeButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    timePicker: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
    },
    timePickerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    timeInputContainer: {
        alignItems: 'center',
    },
    timeLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
    },
    spinnerButtons: {
        alignItems: 'center',
    },
    spinnerButton: {
        borderWidth: 1,
        borderRadius: 6,
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    spinnerText: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    timeValue: {
        fontSize: 28,
        fontWeight: 'bold',
        marginVertical: 8,
    },
    timeSeparator: {
        fontSize: 24,
        fontWeight: 'bold',
        marginHorizontal: 8,
    },
    confirmButton: {
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
    },
    confirmButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    emptyState: {
        padding: 32,
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
    },
    emptyText: {
        fontSize: 14,
        marginBottom: 4,
    },
    emptySubtext: {
        fontSize: 12,
    },
    reminderCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
    },
    reminderInfo: {
        flex: 1,
    },
    reminderTitle: {
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 4,
    },
    reminderTime: {
        fontSize: 13,
    },
    habitBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    habitBadgeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    infoCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
    },
    infoLabel: {
        fontSize: 14,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '600',
    },
});
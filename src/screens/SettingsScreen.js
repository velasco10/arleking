import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Platform,
} from 'react-native';
import { loadGoalsFromStorage } from '../utils/storage';
import { useTheme } from '../contexts/ThemeContext';

export default function SettingsScreen() {
    const { theme } = useTheme();
    const [goals, setGoals] = useState([]);

    React.useEffect(() => {
        loadGoals();
    }, []);

    const loadGoals = async () => {
        const storedGoals = await loadGoalsFromStorage();
        if (storedGoals) {
            setGoals(storedGoals);
        }
    };

    const goalsWithReminders = goals.filter(g => g.reminderTime);

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
                <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>⚙️ Configuración</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Ajustes y preferencias</Text>
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>⏰ Recordatorios programados</Text>
                    <Text style={[styles.sectionNote, { color: theme.textSecondary, backgroundColor: theme.cardBg, borderLeftColor: theme.primary }]}>
                        📱 Nota: Los recordatorios reales requieren un development build. Por ahora solo se muestran configurados.
                    </Text>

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

                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>🚀 Próximamente</Text>

                    <View style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.featureIcon}>🔔</Text>
                        <View style={styles.featureInfo}>
                            <Text style={[styles.featureTitle, { color: theme.text }]}>Notificaciones push</Text>
                            <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>Recordatorios reales en tu dispositivo</Text>
                        </View>
                    </View>

                    <View style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.featureIcon}>📱</Text>
                        <View style={styles.featureInfo}>
                            <Text style={[styles.featureTitle, { color: theme.text }]}>Samsung Health / Apple Health</Text>
                            <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>Sincronización automática de pasos</Text>
                        </View>
                    </View>

                    <View style={[styles.featureCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.featureIcon}>🎨</Text>
                        <View style={styles.featureInfo}>
                            <Text style={[styles.featureTitle, { color: theme.text }]}>Temas personalizados</Text>
                            <Text style={[styles.featureDesc, { color: theme.textSecondary }]}>Colores y estilos a tu gusto</Text>
                        </View>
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
    sectionNote: {
        fontSize: 13,
        marginBottom: 16,
        padding: 12,
        borderRadius: 8,
        borderLeftWidth: 3,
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
    featureCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        padding: 16,
        marginBottom: 8,
        borderWidth: 1,
    },
    featureIcon: {
        fontSize: 28,
        marginRight: 16,
    },
    featureInfo: {
        flex: 1,
    },
    featureTitle: {
        fontSize: 15,
        fontWeight: '600',
        marginBottom: 4,
    },
    featureDesc: {
        fontSize: 12,
    },
});
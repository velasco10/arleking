import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    ScrollView,
    TouchableOpacity,
    Text,
    Alert,
    Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Header from '../components/Header';
import DateSelector from '../components/DateSelector';
import GoalCard from '../components/GoalCard';
import GoalModal from '../components/GoalModal';
import EmptyState from '../components/EmptyState';
import ThemeMenu from '../components/ThemeMenu';
import { loadGoalsFromStorage, saveGoalsToStorage } from '../utils/storage';
import { formatDate, changeDateBy } from '../utils/dateUtils';
import { GOAL_TYPES } from '../constants/goalTypes';
import { calculateHabitStreak, isHabitCompleted, resetHabit, completeHabit } from '../utils/habitUtils';
import WeeklySummary from '../components/WeeklySummary';
import { useTheme } from '../contexts/ThemeContext';
import TemplateSelector from '../components/TemplateSelector';

export default function HomeScreen() {
    const { theme } = useTheme();
    const [goals, setGoals] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [selectedGoal, setSelectedGoal] = useState(null);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    const [goalTitle, setGoalTitle] = useState('');
    const [goalType, setGoalType] = useState(GOAL_TYPES.BOOLEAN);
    const [goalTarget, setGoalTarget] = useState('');
    const [goalUnit, setGoalUnit] = useState('');
    const [goalPoints, setGoalPoints] = useState('10');
    const [goalIsNegative, setGoalIsNegative] = useState(false);
    const [goalIsHabit, setGoalIsHabit] = useState(false);
    const [goalHabitGoalDays, setGoalHabitGoalDays] = useState('21');
    const [goalReminderHour, setGoalReminderHour] = useState(null);
    const [goalReminderMinute, setGoalReminderMinute] = useState(null);
    const [sortBy, setSortBy] = useState('manual');
    const [showSortMenu, setShowSortMenu] = useState(false);
    const [showThemeMenu, setShowThemeMenu] = useState(false);
    const [showTemplateSelector, setShowTemplateSelector] = useState(false);

    useEffect(() => {
        loadGoals();
    }, []);

    useEffect(() => {
        if (goals.length > 0) {
            saveGoals();
        }
    }, [goals]);

    const loadGoals = async () => {
        const storedGoals = await loadGoalsFromStorage();
        if (storedGoals) {
            setGoals(storedGoals);
        }
    };

    const saveGoals = async () => {
        await saveGoalsToStorage(goals);
    };

    const resetForm = () => {
        setGoalTitle('');
        setGoalType(GOAL_TYPES.BOOLEAN);
        setGoalTarget('');
        setGoalUnit('');
        setGoalPoints('10');
        setGoalIsNegative(false);
        setGoalIsHabit(false);
        setGoalHabitGoalDays('21');
        setGoalReminderHour(null);
        setGoalReminderMinute(null);
    };

    const getStreak = (goal) => {
        let streak = 0;
        const today = new Date();

        for (let i = 0; i < 365; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            const wasCompleted = goal.completions[dateStr] &&
                (goal.type === GOAL_TYPES.BOOLEAN
                    ? (goal.isNegative ? !goal.completions[dateStr] : goal.completions[dateStr])
                    : goal.completions[dateStr] >= goal.target);

            if (wasCompleted) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    };

    const getSortedGoals = () => {
        let sorted = [...goals];

        switch (sortBy) {
            case 'points':
                sorted.sort((a, b) => b.points - a.points);
                break;
            case 'streak':
                sorted.sort((a, b) => getStreak(b) - getStreak(a));
                break;
            case 'habit':
                sorted.sort((a, b) => {
                    if (a.isHabit && !b.isHabit) return -1;
                    if (!a.isHabit && b.isHabit) return 1;
                    return 0;
                });
                break;
            default:
                break;
        }

        return sorted;
    };

    const addGoal = () => {
        if (goalTitle.trim() === '') {
            Alert.alert('Error', 'El título del objetivo no puede estar vacío');
            return;
        }

        if ((goalType === GOAL_TYPES.NUMERIC || goalType === GOAL_TYPES.COUNTER) && !goalTarget) {
            Alert.alert('Error', 'Debes establecer un objetivo numérico');
            return;
        }

        const newGoal = {
            id: Date.now().toString(),
            title: goalTitle,
            type: goalType,
            target: goalType === GOAL_TYPES.BOOLEAN ? null : parseFloat(goalTarget),
            unit: goalUnit,
            points: parseInt(goalPoints) || 10,
            isNegative: goalIsNegative,
            createdAt: new Date().toISOString(),
            completions: {},
            isHabit: goalIsHabit,
            habitGoalDays: parseInt(goalHabitGoalDays) || 21,
            habitStartDate: goalIsHabit ? new Date().toISOString().split('T')[0] : null,
            habitCompletedDate: null,
            habitCurrentStreak: 0,
            habitBestStreak: 0,
            reminderTime: goalReminderHour !== null ? { hour: goalReminderHour, minute: goalReminderMinute } : null,
        };

        setGoals([...goals, newGoal]);
        resetForm();
        setModalVisible(false);
    };

    const openEditGoal = (goal) => {
        setSelectedGoal(goal);
        setGoalTitle(goal.title);
        setGoalType(goal.type);
        setGoalTarget(goal.target?.toString() || '');
        setGoalUnit(goal.unit || '');
        setGoalPoints(goal.points.toString());
        setGoalIsNegative(goal.isNegative || false);
        setGoalIsHabit(goal.isHabit || false);
        setGoalHabitGoalDays(goal.habitGoalDays?.toString() || '21');
        setGoalReminderHour(goal.reminderTime?.hour || null);
        setGoalReminderMinute(goal.reminderTime?.minute || null);
        setEditModalVisible(true);
    };

    const saveEditGoal = () => {
        if (goalTitle.trim() === '') {
            Alert.alert('Error', 'El título del objetivo no puede estar vacío');
            return;
        }

        setGoals(
            goals.map((goal) =>
                goal.id === selectedGoal.id
                    ? {
                        ...goal,
                        title: goalTitle,
                        type: goalType,
                        target: goalType === GOAL_TYPES.BOOLEAN ? null : parseFloat(goalTarget),
                        unit: goalUnit,
                        points: parseInt(goalPoints) || 10,
                        isNegative: goalIsNegative,
                        isHabit: goalIsHabit,
                        habitGoalDays: parseInt(goalHabitGoalDays) || 21,
                        habitStartDate: goalIsHabit && !goal.habitStartDate ? new Date().toISOString().split('T')[0] : goal.habitStartDate,
                        reminderTime: goalReminderHour !== null ? { hour: goalReminderHour, minute: goalReminderMinute } : null,
                    }
                    : goal
            )
        );

        resetForm();
        setEditModalVisible(false);
        setSelectedGoal(null);
    };

    const checkHabitStatus = (updatedGoals, changedGoalId) => {
        return updatedGoals.map((goal) => {
            if (goal.id !== changedGoalId) return goal;
            if (!goal.isHabit) return goal;
            if (goal.habitCompletedDate) return goal;

            if (isHabitCompleted(goal)) {
                Alert.alert(
                    '🎉 ¡Hábito completado!',
                    `¡Felicidades! Has completado el hábito "${goal.title}" durante ${goal.habitGoalDays} días consecutivos.`,
                    [{ text: 'Genial!', style: 'default' }]
                );
                return completeHabit(goal);
            }

            const today = new Date().toISOString().split('T')[0];
            if (selectedDate !== today) return goal;

            const isCompleted = goal.completions[today] &&
                (goal.type === GOAL_TYPES.BOOLEAN
                    ? (goal.isNegative ? !goal.completions[today] : goal.completions[today])
                    : goal.completions[today] >= goal.target);

            if (!isCompleted) {
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayStr = yesterday.toISOString().split('T')[0];

                const completedYesterday = goal.completions[yesterdayStr] &&
                    (goal.type === GOAL_TYPES.BOOLEAN
                        ? (goal.isNegative ? !goal.completions[yesterdayStr] : goal.completions[yesterdayStr])
                        : goal.completions[yesterdayStr] >= goal.target);

                if (completedYesterday && !goal.habitBrokenNotified) {
                    const currentStreak = calculateHabitStreak({ ...goal, completions: { ...goal.completions, [today]: false } });

                    if (currentStreak === 0) {
                        Alert.alert(
                            '😔 Racha rota',
                            `Se rompió la racha del hábito "${goal.title}". ¡No te rindas, empieza de nuevo!`,
                            [{ text: 'Continuar', style: 'default' }]
                        );
                        return { ...resetHabit(goal), habitBrokenNotified: true };
                    }
                }
            }

            return { ...goal, habitBrokenNotified: isCompleted ? false : goal.habitBrokenNotified };
        });
    };

    const toggleBooleanGoal = (goalId) => {
        const updatedGoals = goals.map((goal) => {
            if (goal.id === goalId && goal.type === GOAL_TYPES.BOOLEAN) {
                const completions = { ...goal.completions };
                completions[selectedDate] = !completions[selectedDate];
                return { ...goal, completions, habitBrokenNotified: false };
            }
            return goal;
        });

        setGoals(checkHabitStatus(updatedGoals, goalId));
    };

    const updateNumericGoal = (goalId, value) => {
        const updatedGoals = goals.map((goal) => {
            if (goal.id === goalId) {
                const completions = { ...goal.completions };
                const oldValue = completions[selectedDate] || 0;
                const newValue = parseFloat(value) || 0;

                completions[selectedDate] = newValue;

                if (oldValue < goal.target && newValue >= goal.target) {
                    return { ...goal, completions, habitBrokenNotified: false };
                }

                return { ...goal, completions };
            }
            return goal;
        });

        setGoals(checkHabitStatus(updatedGoals, goalId));
    };

    const deleteGoal = (goalId) => {
        Alert.alert(
            'Eliminar objetivo',
            '¿Estás seguro de que quieres eliminar este objetivo?',
            [
                { text: 'Cancelar', style: 'cancel' },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: () => {
                        setGoals(goals.filter((goal) => goal.id !== goalId));
                        if (editModalVisible && selectedGoal?.id === goalId) {
                            setEditModalVisible(false);
                            setSelectedGoal(null);
                            resetForm();
                        }
                    },
                },
            ]
        );
    };

    const getGoalCompletion = (goal) => {
        const value = goal.completions[selectedDate];

        if (goal.type === GOAL_TYPES.BOOLEAN) {
            return value || false;
        }

        return value || 0;
    };

    const isGoalCompleted = (goal) => {
        const value = getGoalCompletion(goal);

        if (goal.type === GOAL_TYPES.BOOLEAN) {
            return goal.isNegative ? !value : value;
        }

        return value >= goal.target;
    };

    const getGoalPoints = (goal) => {
        if (isGoalCompleted(goal)) {
            return goal.points;
        }

        if (goal.type !== GOAL_TYPES.BOOLEAN) {
            const value = getGoalCompletion(goal);
            const percentage = Math.min((value / goal.target) * 100, 100);
            return Math.round((goal.points * percentage) / 100);
        }

        return 0;
    };

    const getTotalPoints = () => {
        return goals.reduce((total, goal) => total + getGoalPoints(goal), 0);
    };

    const getMaxPoints = () => {
        return goals.reduce((total, goal) => total + goal.points, 0);
    };

    const changeDate = (days) => {
        setSelectedDate(changeDateBy(selectedDate, days));
    };

    const applyTemplate = (template) => {
        if (!template) {
            // Crear desde cero
            resetForm();
            setModalVisible(true);
            return;
        }

        // Aplicar plantilla
        setGoalTitle(template.title);
        setGoalType(template.type);
        setGoalTarget(template.target?.toString() || '');
        setGoalUnit(template.unit || '');
        setGoalPoints(template.points.toString());
        setGoalIsNegative(template.isNegative || false);

        // Si tiene sync de salud, marcarlo
        if (template.canSyncHealth) {
            // Aquí guardaremos metadata para sincronización
            setSelectedGoal({ ...template, healthDataType: template.healthDataType });
        }

        setModalVisible(true);
    };

    const totalPoints = getTotalPoints();
    const maxPoints = getMaxPoints();
    const scorePercentage = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar style="light" />

            <View style={[styles.headerContainer, { backgroundColor: theme.cardBg }]}>
                <Header totalPoints={totalPoints} maxPoints={maxPoints} />

                <View style={styles.headerButtons}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => setShowThemeMenu(!showThemeMenu)}
                    >
                        <Text style={[styles.iconButtonText, { color: theme.primary }]}>🎨</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => setShowSortMenu(!showSortMenu)}
                    >
                        <Text style={[styles.iconButtonText, { color: theme.primary }]}>≡</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {showThemeMenu && (
                <ThemeMenu onClose={() => setShowThemeMenu(false)} />
            )}

            {showSortMenu && (
                <View style={[styles.sortMenu, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                    <TouchableOpacity
                        style={[styles.sortOption, sortBy === 'manual' && { backgroundColor: theme.border }]}
                        onPress={() => { setSortBy('manual'); setShowSortMenu(false); }}
                    >
                        <Text style={[styles.sortOptionText, { color: theme.text }]}>📌 Orden manual</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.sortOption, sortBy === 'points' && { backgroundColor: theme.border }]}
                        onPress={() => { setSortBy('points'); setShowSortMenu(false); }}
                    >
                        <Text style={[styles.sortOptionText, { color: theme.text }]}>💎 Por puntos</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.sortOption, sortBy === 'streak' && { backgroundColor: theme.border }]}
                        onPress={() => { setSortBy('streak'); setShowSortMenu(false); }}
                    >
                        <Text style={[styles.sortOptionText, { color: theme.text }]}>🔥 Por racha</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.sortOption, sortBy === 'habit' && { backgroundColor: theme.border }]}
                        onPress={() => { setSortBy('habit'); setShowSortMenu(false); }}
                    >
                        <Text style={[styles.sortOptionText, { color: theme.text }]}>🎯 Hábitos primero</Text>
                    </TouchableOpacity>
                </View>
            )}

            <DateSelector
                selectedDate={selectedDate}
                onDateChange={changeDate}
                scorePercentage={scorePercentage}
            />

            <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
                <WeeklySummary goals={goals} />
            </View>

            <ScrollView style={styles.goalsList} contentContainerStyle={styles.goalsContent}>
                {goals.length === 0 ? (
                    <EmptyState />
                ) : (
                    getSortedGoals().map((goal) => {
                        const completed = isGoalCompleted(goal);
                        const points = getGoalPoints(goal);
                        const streak = getStreak(goal);

                        return (
                            <GoalCard
                                key={goal.id}
                                goal={goal}
                                completed={completed}
                                points={points}
                                streak={streak}
                                currentValue={getGoalCompletion(goal)}
                                onPress={() => {
                                    if (goal.type === GOAL_TYPES.BOOLEAN) {
                                        toggleBooleanGoal(goal.id);
                                    }
                                }}
                                onLongPress={() => openEditGoal(goal)}
                                onValueChange={(value) => updateNumericGoal(goal.id, value)}
                            />
                        );
                    })
                )}
            </ScrollView>

            <TouchableOpacity
                style={[styles.addButton, { backgroundColor: theme.primary }]}
                onPress={() => setShowTemplateSelector(true)}
            >
                <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>

            <TemplateSelector
                visible={showTemplateSelector}
                onClose={() => setShowTemplateSelector(false)}
                onSelectTemplate={applyTemplate}
            />
            <GoalModal
                visible={modalVisible}
                isEditMode={false}
                goalTitle={goalTitle}
                goalType={goalType}
                goalTarget={goalTarget}
                goalUnit={goalUnit}
                goalPoints={goalPoints}
                goalIsNegative={goalIsNegative}
                goalIsHabit={goalIsHabit}
                goalHabitGoalDays={goalHabitGoalDays}
                goalReminderHour={goalReminderHour}
                goalReminderMinute={goalReminderMinute}
                setGoalIsHabit={setGoalIsHabit}
                setGoalHabitGoalDays={setGoalHabitGoalDays}
                setGoalReminderHour={setGoalReminderHour}
                setGoalReminderMinute={setGoalReminderMinute}
                onClose={() => {
                    setModalVisible(false);
                    resetForm();
                }}
                onSave={addGoal}
                setGoalTitle={setGoalTitle}
                setGoalType={setGoalType}
                setGoalTarget={setGoalTarget}
                setGoalUnit={setGoalUnit}
                setGoalPoints={setGoalPoints}
                setGoalIsNegative={setGoalIsNegative}
            />

            <GoalModal
                visible={editModalVisible}
                isEditMode={true}
                goalTitle={goalTitle}
                goalType={goalType}
                goalTarget={goalTarget}
                goalUnit={goalUnit}
                goalPoints={goalPoints}
                goalIsNegative={goalIsNegative}
                goalIsHabit={goalIsHabit}
                goalHabitGoalDays={goalHabitGoalDays}
                goalReminderHour={goalReminderHour}
                goalReminderMinute={goalReminderMinute}
                setGoalIsHabit={setGoalIsHabit}
                setGoalHabitGoalDays={setGoalHabitGoalDays}
                setGoalReminderHour={setGoalReminderHour}
                setGoalReminderMinute={setGoalReminderMinute}
                onClose={() => {
                    setEditModalVisible(false);
                    setSelectedGoal(null);
                    resetForm();
                }}
                onSave={saveEditGoal}
                onDelete={() => deleteGoal(selectedGoal?.id)}
                setGoalTitle={setGoalTitle}
                setGoalType={setGoalType}
                setGoalTarget={setGoalTarget}
                setGoalUnit={setGoalUnit}
                setGoalPoints={setGoalPoints}
                setGoalIsNegative={setGoalIsNegative}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerContainer: {
        position: 'relative',
    },
    headerButtons: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        right: 24,
        flexDirection: 'row',
        gap: 8,
        zIndex: 10,
    },
    iconButton: {
        padding: 8,
        borderRadius: 8,
    },
    iconButtonText: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    sortMenu: {
        marginHorizontal: 24,
        marginTop: -10,
        marginBottom: 10,
        borderRadius: 12,
        padding: 8,
        borderWidth: 1,
    },
    sortOption: {
        padding: 12,
        borderRadius: 8,
    },
    sortOptionText: {
        fontSize: 14,
    },
    goalsList: {
        flex: 1,
    },
    goalsContent: {
        padding: 16,
    },
    addButton: {
        position: 'absolute',
        right: 24,
        bottom: 24,
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    addButtonText: {
        fontSize: 32,
        color: 'theme.text',
        fontWeight: '300',
    },
});
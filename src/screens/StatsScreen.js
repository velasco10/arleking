import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Dimensions,
    Platform,
    TouchableOpacity,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { loadGoalsFromStorage } from '../utils/storage';
import { GOAL_TYPES } from '../constants/goalTypes';
import WeightChart from '../components/charts/WeightChart'; 
import HabitsSection from '../components/HabitsSection';
import { useTheme } from '../contexts/ThemeContext';

const screenWidth = Dimensions.get('window').width;

export default function StatsScreen() {
    const { theme } = useTheme();
    const [goals, setGoals] = useState([]);
    const [pointsData, setPointsData] = useState([]);
    const [daysLabels, setDaysLabels] = useState([]);
    const [selectedRange, setSelectedRange] = useState(7);
    const [bestDay, setBestDay] = useState(null);
    const [worstDay, setWorstDay] = useState(null);

    useEffect(() => {
        loadStats();
    }, [selectedRange]);

    const loadStats = async () => {
        const storedGoals = await loadGoalsFromStorage();
        if (storedGoals) {
            setGoals(storedGoals);
            calculatePointsHistory(storedGoals);
            calculateBestWorstDays(storedGoals);
        }
    };

    const calculatePointsHistory = (goalsData) => {
        const days = selectedRange;
        const today = new Date();
        const points = [];
        const labels = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            let dayPoints = 0;
            goalsData.forEach((goal) => {
                const value = goal.completions[dateStr];

                if (goal.type === GOAL_TYPES.BOOLEAN) {
                    const completed = goal.isNegative ? !value : value;
                    if (completed) {
                        dayPoints += goal.points;
                    }
                } else if (value) {
                    if (value >= goal.target) {
                        dayPoints += goal.points;
                    } else {
                        const percentage = Math.min((value / goal.target) * 100, 100);
                        dayPoints += Math.round((goal.points * percentage) / 100);
                    }
                }
            });

            points.push(dayPoints);

            if (days <= 7) {
                const dayName = date.toLocaleDateString('es-ES', { weekday: 'short' });
                labels.push(dayName.substring(0, 3));
            } else if (days <= 30) {
                labels.push(date.getDate().toString());
            } else {
                if (i % 7 === 0 || i === days - 1) {
                    const dayLabel = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
                    labels.push(dayLabel);
                } else {
                    labels.push('');
                }
            }
        }

        setPointsData(points);
        setDaysLabels(labels);
    };

    const calculateBestWorstDays = (goalsData) => {
        const days = 90;
        const today = new Date();
        let best = { date: null, points: -1 };
        let worst = { date: null, points: Infinity };

        for (let i = 0; i < days; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];

            let dayPoints = 0;
            goalsData.forEach((goal) => {
                const value = goal.completions[dateStr];

                if (goal.type === GOAL_TYPES.BOOLEAN) {
                    const completed = goal.isNegative ? !value : value;
                    if (completed) {
                        dayPoints += goal.points;
                    }
                } else if (value) {
                    if (value >= goal.target) {
                        dayPoints += goal.points;
                    } else {
                        const percentage = Math.min((value / goal.target) * 100, 100);
                        dayPoints += Math.round((goal.points * percentage) / 100);
                    }
                }
            });

            if (dayPoints > best.points) {
                best = { date: dateStr, points: dayPoints };
            }

            if (dayPoints < worst.points && dayPoints > 0) {
                worst = { date: dateStr, points: dayPoints };
            }
        }

        setBestDay(best.points > 0 ? best : null);
        setWorstDay(worst.points < Infinity ? worst : null);
    };

    const getTotalPointsEarned = () => {
        let total = 0;
        goals.forEach((goal) => {
            Object.keys(goal.completions).forEach((date) => {
                const value = goal.completions[date];

                if (goal.type === GOAL_TYPES.BOOLEAN) {
                    const completed = goal.isNegative ? !value : value;
                    if (completed) {
                        total += goal.points;
                    }
                } else if (value >= goal.target) {
                    total += goal.points;
                }
            });
        });
        return total;
    };

    const getLongestStreak = () => {
        let maxStreak = 0;
        let maxStreakGoal = null;

        goals.forEach((goal) => {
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

            if (streak > maxStreak) {
                maxStreak = streak;
                maxStreakGoal = goal;
            }
        });

        return { streak: maxStreak, goal: maxStreakGoal };
    };

    const getAveragePoints = () => {
        if (pointsData.length === 0) return 0;
        const sum = pointsData.reduce((a, b) => a + b, 0);
        return Math.round(sum / pointsData.length);
    };

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('es-ES', {
            day: 'numeric',
            month: 'long',
        });
    };

    const totalPoints = getTotalPointsEarned();
    const longestStreak = getLongestStreak();
    const averagePoints = getAveragePoints();

    const rangeOptions = [
        { label: '7d', value: 7 },
        { label: '30d', value: 30 },
        { label: '90d', value: 90 },
    ];

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
                <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>📊 Estadísticas</Text>
                    <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Tu progreso y logros</Text>
                </View>

                <View style={styles.statsGrid}>
                    <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.statEmoji}>💎</Text>
                        <Text style={[styles.statValue, { color: theme.primary }]}>{totalPoints}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Puntos totales</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.statEmoji}>🔥</Text>
                        <Text style={[styles.statValue, { color: theme.primary }]}>{longestStreak.streak}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Racha más larga</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.statEmoji}>📈</Text>
                        <Text style={[styles.statValue, { color: theme.primary }]}>{averagePoints}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Promedio ({selectedRange}d)</Text>
                    </View>

                    <View style={[styles.statCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <Text style={styles.statEmoji}>🎯</Text>
                        <Text style={[styles.statValue, { color: theme.primary }]}>{goals.length}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Objetivos activos</Text>
                    </View>
                </View>

                <View style={styles.habitsContainer}>
                    <HabitsSection goals={goals} />
                </View>

                {(bestDay || worstDay) && (
                    <View style={styles.bestWorstContainer}>
                        {bestDay && (
                            <View style={[styles.dayCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <Text style={styles.dayCardEmoji}>🏆</Text>
                                <Text style={[styles.dayCardTitle, { color: theme.textSecondary }]}>Mejor día</Text>
                                <Text style={[styles.dayCardDate, { color: theme.text }]}>{formatDate(bestDay.date)}</Text>
                                <Text style={[styles.dayCardPoints, { color: theme.primary }]}>{bestDay.points} pts</Text>
                            </View>
                        )}

                        {worstDay && (
                            <View style={[styles.dayCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <Text style={styles.dayCardEmoji}>💪</Text>
                                <Text style={[styles.dayCardTitle, { color: theme.textSecondary }]}>A mejorar</Text>
                                <Text style={[styles.dayCardDate, { color: theme.text }]}>{formatDate(worstDay.date)}</Text>
                                <Text style={[styles.dayCardPoints, { color: theme.primary }]}>{worstDay.points} pts</Text>
                            </View>
                        )}
                    </View>
                )}

                {pointsData.length > 0 && (
                    <View style={[styles.chartContainer, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                        <View style={styles.chartHeader}>
                            <Text style={[styles.chartTitle, { color: theme.text }]}>Puntuación diaria</Text>
                            <View style={styles.rangeSelector}>
                                {rangeOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.rangeButton,
                                            { backgroundColor: theme.background, borderColor: theme.border },
                                            selectedRange === option.value && { backgroundColor: theme.primary, borderColor: theme.primary }
                                        ]}
                                        onPress={() => setSelectedRange(option.value)}
                                    >
                                        <Text style={[
                                            styles.rangeButtonText,
                                            { color: selectedRange === option.value ? theme.text : theme.textSecondary }
                                        ]}>
                                            {option.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <LineChart
                            data={{
                                labels: daysLabels,
                                datasets: [{ data: pointsData.length > 0 ? pointsData : [0] }],
                            }}
                            width={screenWidth - 80}
                            height={220}
                            chartConfig={{
                                backgroundColor: theme.cardBg,
                                backgroundGradientFrom: theme.cardBg,
                                backgroundGradientTo: theme.cardBg,
                                decimalPlaces: 0,
                                color: (opacity = 1) => `rgba(96, 165, 250, ${opacity})`,
                                labelColor: (opacity = 1) => `rgba(148, 163, 184, ${opacity})`,
                                style: { borderRadius: 16 },
                                propsForDots: { r: '4', strokeWidth: '2', stroke: theme.primary },
                            }}
                            bezier
                            style={styles.chart}
                        />
                    </View>
                )}

                <View style={styles.weightChartContainer}>
                    <WeightChart />
                </View>

                <View style={styles.goalsStatsContainer}>
                    <Text style={[styles.sectionTitle, { color: theme.text }]}>Estadísticas por objetivo</Text>
                    {goals.map((goal) => {
                        const completionCount = Object.values(goal.completions).filter((value) => {
                            if (goal.type === GOAL_TYPES.BOOLEAN) {
                                return goal.isNegative ? !value : value;
                            }
                            return value >= goal.target;
                        }).length;

                        let currentStreak = 0;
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
                                currentStreak++;
                            } else {
                                break;
                            }
                        }

                        const totalDays = Object.keys(goal.completions).length;
                        const successRate = totalDays > 0 ? Math.round((completionCount / totalDays) * 100) : 0;

                        return (
                            <View key={goal.id} style={[styles.goalStatCard, { backgroundColor: theme.cardBg, borderColor: theme.border }]}>
                                <View style={styles.goalStatHeader}>
                                    <Text style={[styles.goalStatTitle, { color: theme.text }]}>
                                        {goal.title} {goal.isNegative && '❌'}
                                    </Text>
                                    {goal.reminderTime && typeof goal.reminderTime.hour === 'number' && typeof goal.reminderTime.minute === 'number' && (
                                        <Text style={[styles.reminderBadge, { color: theme.gold }]}>
                                            ⏰ {String(goal.reminderTime.hour).padStart(2, '0')}:
                                            {String(goal.reminderTime.minute).padStart(2, '0')}
                                        </Text>
                                    )}
                                </View>
                                <View style={styles.goalStatRow}>
                                    <View style={styles.goalStatItem}>
                                        <Text style={[styles.goalStatValue, { color: theme.primary }]}>{completionCount}</Text>
                                        <Text style={[styles.goalStatLabel, { color: theme.textSecondary }]}>completados</Text>
                                    </View>
                                    <View style={styles.goalStatItem}>
                                        <Text style={[styles.goalStatValue, { color: theme.primary }]}>{currentStreak}</Text>
                                        <Text style={[styles.goalStatLabel, { color: theme.textSecondary }]}>racha</Text>
                                    </View>
                                    <View style={styles.goalStatItem}>
                                        <Text style={[styles.goalStatValue, { color: theme.primary }]}>{successRate}%</Text>
                                        <Text style={[styles.goalStatLabel, { color: theme.textSecondary }]}>éxito</Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollView: { flex: 1 },
    content: { paddingBottom: 80 },
    header: {
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingHorizontal: 24,
        paddingBottom: 20,
    },
    headerTitle: { fontSize: 32, fontWeight: 'bold', marginBottom: 4 },
    headerSubtitle: { fontSize: 16 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', padding: 16, gap: 12 },
    statCard: {
        flex: 1,
        minWidth: '45%',
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
    },
    statEmoji: { fontSize: 32, marginBottom: 8 },
    statValue: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
    statLabel: { fontSize: 12, textAlign: 'center' },
    habitsContainer: { paddingHorizontal: 24, marginBottom: 16 },
    bestWorstContainer: { flexDirection: 'row', paddingHorizontal: 16, gap: 12, marginBottom: 16 },
    dayCard: {
        flex: 1,
        borderRadius: 16,
        padding: 16,
        alignItems: 'center',
        borderWidth: 1,
    },
    dayCardEmoji: { fontSize: 28, marginBottom: 8 },
    dayCardTitle: { fontSize: 12, marginBottom: 4 },
    dayCardDate: { fontSize: 14, fontWeight: '500', marginBottom: 4 },
    dayCardPoints: { fontSize: 18, fontWeight: 'bold' },
    chartContainer: {
        marginHorizontal: 24,
        marginBottom: 24,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
    },
    chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    chartTitle: { fontSize: 18, fontWeight: '600' },
    rangeSelector: { flexDirection: 'row', gap: 8 },
    rangeButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
    },
    rangeButtonText: { fontSize: 12, fontWeight: '500' },
    chart: { borderRadius: 16 },
    weightChartContainer: { paddingHorizontal: 24, marginBottom: 24 },
    goalsStatsContainer: { paddingHorizontal: 24 },
    sectionTitle: { fontSize: 20, fontWeight: '600', marginBottom: 16 },
    goalStatCard: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    goalStatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    goalStatTitle: { fontSize: 16, fontWeight: '600', flex: 1 },
    reminderBadge: {
        fontSize: 11,
        backgroundColor: '#1e1a0d',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    goalStatRow: { flexDirection: 'row', justifyContent: 'space-around' },
    goalStatItem: { alignItems: 'center' },
    goalStatValue: { fontSize: 20, fontWeight: 'bold' },
    goalStatLabel: { fontSize: 11, marginTop: 4 },
});
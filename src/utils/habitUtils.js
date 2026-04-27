import { GOAL_TYPES } from '../constants/goalTypes';

// Calcular racha actual del hábito
export const calculateHabitStreak = (goal) => {
  if (!goal.isHabit || !goal.habitStartDate) return 0;
  
  let streak = 0;
  const today = new Date();
  const startDate = new Date(goal.habitStartDate + 'T00:00:00');
  
  // Recorrer desde hoy hacia atrás hasta la fecha de inicio
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Si llegamos antes de la fecha de inicio, parar
    if (date < startDate) {
      break;
    }
    
    const wasCompleted = goal.completions[dateStr] &&
      (goal.type === GOAL_TYPES.BOOLEAN
        ? (goal.isNegative ? !goal.completions[dateStr] : goal.completions[dateStr])
        : goal.completions[dateStr] >= goal.target);
    
    if (wasCompleted) {
      streak++;
    } else {
      // Si es hoy o ayer y no está completado, la racha se rompe
      // Pero si es un día futuro, lo ignoramos
      const isToday = dateStr === today.toISOString().split('T')[0];
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const isYesterday = dateStr === yesterday.toISOString().split('T')[0];
      
      if (i === 0) {
        // Hoy no completado aún - la racha sigue siendo válida
        continue;
      } else {
        // Día pasado no completado - racha rota
        break;
      }
    }
  }
  
  return streak;
};

// Verificar si el hábito está completado
export const isHabitCompleted = (goal) => {
  if (!goal.isHabit || goal.habitCompletedDate) return !!goal.habitCompletedDate;
  
  const streak = calculateHabitStreak(goal);
  return streak >= goal.habitGoalDays;
};

// Calcular progreso del hábito (0-100%)
export const getHabitProgress = (goal) => {
  if (!goal.isHabit) return 0;
  
  const streak = calculateHabitStreak(goal);
  return Math.min((streak / goal.habitGoalDays) * 100, 100);
};

// Resetear hábito (cuando se rompe la racha)
export const resetHabit = (goal) => {
  const currentStreak = calculateHabitStreak(goal);
  
  return {
    ...goal,
    habitStartDate: new Date().toISOString().split('T')[0],
    habitBestStreak: Math.max(goal.habitBestStreak || 0, currentStreak),
  };
};

// Completar hábito (cuando alcanza el objetivo)
export const completeHabit = (goal) => {
  return {
    ...goal,
    habitCompletedDate: new Date().toISOString(),
    habitBestStreak: Math.max(goal.habitBestStreak || 0, calculateHabitStreak(goal)),
  };
};

// Verificar si se rompió la racha específicamente HOY
export const checkIfStreakBrokenToday = (goal) => {
  if (!goal.isHabit || !goal.habitStartDate) return false;
  
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  // Si ayer estaba completado
  const completedYesterday = goal.completions[yesterdayStr] &&
    (goal.type === GOAL_TYPES.BOOLEAN
      ? (goal.isNegative ? !goal.completions[yesterdayStr] : goal.completions[yesterdayStr])
      : goal.completions[yesterdayStr] >= goal.target);
  
  // Y hoy NO está completado
  const completedToday = goal.completions[today] &&
    (goal.type === GOAL_TYPES.BOOLEAN
      ? (goal.isNegative ? !goal.completions[today] : goal.completions[today])
      : goal.completions[today] >= goal.target);
  
  // La racha se rompió si ayer sí y hoy no
  return completedYesterday && !completedToday;
};
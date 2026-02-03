// Nutrition calculation utilities

import { Meal, FoodItem } from '../types/meal.types';
import { DailyGoals, UserProfile, ActivityLevel } from '../types/user.types';
import { ACTIVITY_MULTIPLIERS, DEFAULT_GOALS } from './constants';

/**
 * Calculate total nutrition from a list of food items
 */
export const calculateTotals = (foods: FoodItem[]) => {
  return foods.reduce(
    (totals, food) => ({
      calories: totals.calories + food.calories,
      protein: totals.protein + food.protein,
      carbs: totals.carbs + food.carbs,
      fat: totals.fat + food.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
};

/**
 * Calculate daily totals from a list of meals
 */
export const calculateDailyTotals = (meals: Meal[]) => {
  return meals.reduce(
    (totals, meal) => ({
      calories: totals.calories + meal.totalCalories,
      protein: totals.protein + meal.totalProtein,
      carbs: totals.carbs + meal.totalCarbs,
      fat: totals.fat + meal.totalFat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
};

/**
 * Calculate progress percentage (capped at 100%)
 */
export const calculateProgress = (current: number, goal: number): number => {
  if (goal <= 0) return 0;
  const progress = (current / goal) * 100;
  return Math.min(progress, 100);
};

/**
 * Calculate remaining amount
 */
export const calculateRemaining = (current: number, goal: number): number => {
  return Math.max(goal - current, 0);
};

/**
 * Calculate BMR using Mifflin-St Jeor equation
 * @param weight - Weight in kg
 * @param height - Height in cm
 * @param age - Age in years
 * @param isMale - Gender
 */
export const calculateBMR = (
  weight: number,
  height: number,
  age: number,
  isMale: boolean = true
): number => {
  // Mifflin-St Jeor equation
  const bmr = 10 * weight + 6.25 * height - 5 * age + (isMale ? 5 : -161);
  return Math.round(bmr);
};

/**
 * Calculate TDEE (Total Daily Energy Expenditure)
 */
export const calculateTDEE = (bmr: number, activityLevel: ActivityLevel): number => {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
};

/**
 * Calculate recommended daily calories based on goal
 */
export const calculateDailyCalories = (
  tdee: number,
  goal: 'lose' | 'maintain' | 'gain'
): number => {
  switch (goal) {
    case 'lose':
      return Math.round(tdee - 500); // 500 calorie deficit
    case 'gain':
      return Math.round(tdee + 300); // 300 calorie surplus
    case 'maintain':
    default:
      return tdee;
  }
};

/**
 * Calculate macro goals based on calorie goal and ratios
 */
export const calculateMacroGoals = (
  calories: number,
  ratios: { protein: number; carbs: number; fat: number }
): { protein: number; carbs: number; fat: number } => {
  // Protein: 4 cal/g, Carbs: 4 cal/g, Fat: 9 cal/g
  return {
    protein: Math.round((calories * (ratios.protein / 100)) / 4),
    carbs: Math.round((calories * (ratios.carbs / 100)) / 4),
    fat: Math.round((calories * (ratios.fat / 100)) / 9),
  };
};

/**
 * Get personalized daily goals based on user profile
 */
export const getPersonalizedGoals = (profile: UserProfile): DailyGoals => {
  // Calculate BMR (assuming male for now, can be extended)
  const bmr = calculateBMR(profile.weight, profile.height, profile.age, true);
  
  // Calculate TDEE
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  
  // Calculate daily calories based on goal
  const calories = calculateDailyCalories(tdee, profile.goal);
  
  // Default macro split: 30% protein, 40% carbs, 30% fat
  const macros = calculateMacroGoals(calories, { protein: 30, carbs: 40, fat: 30 });
  
  return {
    calories,
    ...macros,
    fiber: 25, // Default fiber goal
  };
};

/**
 * Format number with commas (e.g., 2,000)
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString();
};

/**
 * Format macro value (e.g., "45g" or "45")
 */
export const formatMacro = (value: number, unit: string = 'g'): string => {
  return `${Math.round(value)}${unit}`;
};

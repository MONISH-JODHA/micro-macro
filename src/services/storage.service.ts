// Storage service for persisting data locally

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Meal } from '../types/meal.types';
import { DailyGoals, UserProfile, AppSettings } from '../types/user.types';
import { STORAGE_KEYS, DEFAULT_GOALS } from '../utils/constants';
import { getTodayString } from '../utils/dateHelpers';

/**
 * Generic storage helpers
 */
const getItem = async <T>(key: string, defaultValue: T): Promise<T> => {
  try {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key}:`, error);
    return defaultValue;
  }
};

const setItem = async <T>(key: string, value: T): Promise<void> => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
    throw error;
  }
};

/**
 * Meals storage
 */
export const saveMeal = async (meal: Meal): Promise<void> => {
  const meals = await getMeals();
  meals.push(meal);
  await setItem(STORAGE_KEYS.meals, meals);
};

export const getMeals = async (): Promise<Meal[]> => {
  return getItem<Meal[]>(STORAGE_KEYS.meals, []);
};

export const getMealsByDate = async (date: string): Promise<Meal[]> => {
  const meals = await getMeals();
  return meals.filter((meal) => meal.timestamp.startsWith(date));
};

export const getTodaysMeals = async (): Promise<Meal[]> => {
  return getMealsByDate(getTodayString());
};

export const updateMeal = async (updatedMeal: Meal): Promise<void> => {
  const meals = await getMeals();
  const index = meals.findIndex((m) => m.id === updatedMeal.id);
  if (index !== -1) {
    meals[index] = updatedMeal;
    await setItem(STORAGE_KEYS.meals, meals);
  }
};

export const deleteMeal = async (mealId: string): Promise<void> => {
  const meals = await getMeals();
  const filteredMeals = meals.filter((m) => m.id !== mealId);
  await setItem(STORAGE_KEYS.meals, filteredMeals);
};

/**
 * Goals storage
 */
export const getGoals = async (): Promise<DailyGoals> => {
  return getItem<DailyGoals>(STORAGE_KEYS.goals, DEFAULT_GOALS);
};

export const saveGoals = async (goals: DailyGoals): Promise<void> => {
  await setItem(STORAGE_KEYS.goals, goals);
};

/**
 * User profile storage
 */
export const getUserProfile = async (): Promise<UserProfile | null> => {
  return getItem<UserProfile | null>(STORAGE_KEYS.userProfile, null);
};

export const saveUserProfile = async (profile: UserProfile): Promise<void> => {
  await setItem(STORAGE_KEYS.userProfile, profile);
};

/**
 * App settings storage
 */
export const getSettings = async (): Promise<AppSettings> => {
  const defaultSettings: AppSettings = {
    darkMode: false,
    geminiApiKey: '',
    notifications: true,
    reminderTimes: {
      breakfast: '08:00',
      lunch: '12:00',
      dinner: '18:00',
    },
  };
  return getItem<AppSettings>(STORAGE_KEYS.settings, defaultSettings);
};

export const saveSettings = async (settings: AppSettings): Promise<void> => {
  await setItem(STORAGE_KEYS.settings, settings);
};

export const getGeminiApiKey = async (): Promise<string> => {
  const settings = await getSettings();
  return settings.geminiApiKey;
};

export const saveGeminiApiKey = async (apiKey: string): Promise<void> => {
  const settings = await getSettings();
  settings.geminiApiKey = apiKey;
  await saveSettings(settings);
};

/**
 * Onboarding
 */
export const isOnboardingComplete = async (): Promise<boolean> => {
  return getItem<boolean>(STORAGE_KEYS.onboardingComplete, false);
};

export const setOnboardingComplete = async (): Promise<void> => {
  await setItem(STORAGE_KEYS.onboardingComplete, true);
};

/**
 * Clear all data (for reset)
 */
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
  } catch (error) {
    console.error('Error clearing data:', error);
    throw error;
  }
};

/**
 * Get meals for date range (for analytics)
 */
export const getMealsForDateRange = async (
  startDate: string,
  endDate: string
): Promise<Meal[]> => {
  const meals = await getMeals();
  return meals.filter((meal) => {
    const mealDate = meal.timestamp.split('T')[0];
    return mealDate >= startDate && mealDate <= endDate;
  });
};

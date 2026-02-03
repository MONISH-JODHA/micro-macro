// Meals state management with Zustand

import { create } from 'zustand';
import { Meal } from '../types/meal.types';
import * as storage from '../services/storage.service';
import { getTodayString } from '../utils/dateHelpers';
import { calculateDailyTotals } from '../utils/calculations';

interface MealsState {
  meals: Meal[];
  todaysMeals: Meal[];
  isLoading: boolean;
  error: string | null;
  
  // Daily totals
  dailyTotals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  
  // Actions
  loadMeals: () => Promise<void>;
  loadTodaysMeals: () => Promise<void>;
  addMeal: (meal: Meal) => Promise<void>;
  updateMeal: (meal: Meal) => Promise<void>;
  deleteMeal: (mealId: string) => Promise<void>;
  getMealsByDate: (date: string) => Promise<Meal[]>;
  clearError: () => void;
}

export const useMealsStore = create<MealsState>((set, get) => ({
  meals: [],
  todaysMeals: [],
  isLoading: false,
  error: null,
  dailyTotals: { calories: 0, protein: 0, carbs: 0, fat: 0 },
  
  loadMeals: async () => {
    set({ isLoading: true, error: null });
    try {
      const meals = await storage.getMeals();
      set({ meals, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  loadTodaysMeals: async () => {
    set({ isLoading: true, error: null });
    try {
      const todaysMeals = await storage.getTodaysMeals();
      const dailyTotals = calculateDailyTotals(todaysMeals);
      set({ todaysMeals, dailyTotals, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  addMeal: async (meal: Meal) => {
    set({ isLoading: true, error: null });
    try {
      await storage.saveMeal(meal);
      
      // Update state
      const { meals, todaysMeals } = get();
      const newMeals = [...meals, meal];
      
      // Check if meal is from today
      const today = getTodayString();
      const isToday = meal.timestamp.startsWith(today);
      const newTodaysMeals = isToday ? [...todaysMeals, meal] : todaysMeals;
      const dailyTotals = calculateDailyTotals(newTodaysMeals);
      
      set({
        meals: newMeals,
        todaysMeals: newTodaysMeals,
        dailyTotals,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  updateMeal: async (meal: Meal) => {
    set({ isLoading: true, error: null });
    try {
      await storage.updateMeal(meal);
      
      // Update state
      const { meals, todaysMeals } = get();
      const newMeals = meals.map((m) => (m.id === meal.id ? meal : m));
      const newTodaysMeals = todaysMeals.map((m) => (m.id === meal.id ? meal : m));
      const dailyTotals = calculateDailyTotals(newTodaysMeals);
      
      set({
        meals: newMeals,
        todaysMeals: newTodaysMeals,
        dailyTotals,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  deleteMeal: async (mealId: string) => {
    set({ isLoading: true, error: null });
    try {
      await storage.deleteMeal(mealId);
      
      // Update state
      const { meals, todaysMeals } = get();
      const newMeals = meals.filter((m) => m.id !== mealId);
      const newTodaysMeals = todaysMeals.filter((m) => m.id !== mealId);
      const dailyTotals = calculateDailyTotals(newTodaysMeals);
      
      set({
        meals: newMeals,
        todaysMeals: newTodaysMeals,
        dailyTotals,
        isLoading: false,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  getMealsByDate: async (date: string) => {
    try {
      return await storage.getMealsByDate(date);
    } catch (error) {
      return [];
    }
  },
  
  clearError: () => set({ error: null }),
}));

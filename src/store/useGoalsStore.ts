// Goals state management with Zustand

import { create } from 'zustand';
import { DailyGoals } from '../types/user.types';
import * as storage from '../services/storage.service';
import { DEFAULT_GOALS } from '../utils/constants';

interface GoalsState {
  goals: DailyGoals;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  loadGoals: () => Promise<void>;
  updateGoals: (goals: DailyGoals) => Promise<void>;
  resetGoals: () => Promise<void>;
}

export const useGoalsStore = create<GoalsState>((set) => ({
  goals: DEFAULT_GOALS,
  isLoading: false,
  error: null,
  
  loadGoals: async () => {
    set({ isLoading: true, error: null });
    try {
      const goals = await storage.getGoals();
      set({ goals, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  updateGoals: async (goals: DailyGoals) => {
    set({ isLoading: true, error: null });
    try {
      await storage.saveGoals(goals);
      set({ goals, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  resetGoals: async () => {
    set({ isLoading: true, error: null });
    try {
      await storage.saveGoals(DEFAULT_GOALS);
      set({ goals: DEFAULT_GOALS, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
}));

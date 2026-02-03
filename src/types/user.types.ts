// Type definitions for user profile and goals

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type GoalType = 'lose' | 'maintain' | 'gain';
export type MacroPreset = 'standard' | 'low_carb' | 'high_protein' | 'keto' | 'custom';

export interface UserProfile {
  name: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  targetWeight?: number; // kg
  activityLevel: ActivityLevel;
  goal: GoalType;
}

export interface DailyGoals {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  fiber?: number; // grams
}

export interface MacroRatios {
  protein: number; // percentage (0-100)
  carbs: number; // percentage (0-100)
  fat: number; // percentage (0-100)
}

export interface AppSettings {
  darkMode: boolean;
  geminiApiKey: string;
  notifications: boolean;
  reminderTimes: {
    breakfast: string; // HH:MM format
    lunch: string;
    dinner: string;
  };
}

// Preset macro ratios
export const MACRO_PRESETS: Record<MacroPreset, MacroRatios> = {
  standard: { protein: 20, carbs: 50, fat: 30 },
  low_carb: { protein: 30, carbs: 20, fat: 50 },
  high_protein: { protein: 45, carbs: 30, fat: 25 },
  keto: { protein: 25, carbs: 5, fat: 70 },
  custom: { protein: 25, carbs: 50, fat: 25 },
};

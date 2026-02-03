// App-wide constants and default values

export const APP_NAME = 'NutriTracker';

// Default daily goals (can be customized by user)
export const DEFAULT_GOALS = {
  calories: 2000,
  protein: 100, // grams
  carbs: 250, // grams
  fat: 67, // grams
  fiber: 25, // grams
};

// Color constants matching iOS system colors
export const COLORS = {
  // Primary colors
  primary: '#007AFF',
  secondary: '#5856D6',
  
  // Status colors
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  
  // Macro colors
  calories: '#FF9500',
  protein: '#FF3B30',
  carbs: '#34C759',
  fat: '#007AFF',
  
  // Background colors
  background: '#FFFFFF',
  backgroundSecondary: '#F2F2F7',
  
  // Dark mode backgrounds
  backgroundDark: '#000000',
  backgroundSecondaryDark: '#1C1C1E',
  
  // Text colors
  text: '#000000',
  textSecondary: '#8E8E93',
  textDark: '#FFFFFF',
  textSecondaryDark: '#8E8E93',
  
  // Other
  border: '#C6C6C8',
  cardBackground: '#FFFFFF',
  cardBackgroundDark: '#1C1C1E',
};

// Meal type labels and icons
export const MEAL_TYPES = {
  breakfast: { label: 'Breakfast', icon: 'weather-sunny', emoji: '🌅' },
  lunch: { label: 'Lunch', icon: 'food', emoji: '🍽️' },
  dinner: { label: 'Dinner', icon: 'weather-night', emoji: '🌙' },
  snack: { label: 'Snack', icon: 'cookie', emoji: '🍿' },
};

// Storage keys for AsyncStorage
export const STORAGE_KEYS = {
  meals: '@nutrition_tracker/meals',
  goals: '@nutrition_tracker/goals',
  userProfile: '@nutrition_tracker/user_profile',
  settings: '@nutrition_tracker/settings',
  onboardingComplete: '@nutrition_tracker/onboarding_complete',
};

// API configuration
export const API_CONFIG = {
  geminiModel: 'gemini-1.5-flash', // Fast and efficient for food recognition
  maxImageSize: 4 * 1024 * 1024, // 4MB max image size
  timeout: 30000, // 30 second timeout
};

// Activity level multipliers for TDEE calculation
export const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2, // Little or no exercise
  light: 1.375, // Light exercise 1-3 days/week
  moderate: 1.55, // Moderate exercise 3-5 days/week
  active: 1.725, // Hard exercise 6-7 days/week
  very_active: 1.9, // Very hard exercise, physical job
};

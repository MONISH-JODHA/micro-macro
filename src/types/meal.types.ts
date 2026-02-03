// Type definitions for meals and food items

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export interface FoodItem {
  id: string;
  name: string;
  quantity: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  confidence?: number;
}

export interface Meal {
  id: string;
  imageUri?: string;
  mealType: MealType;
  timestamp: string;
  foods: FoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  notes?: string;
}

export interface DailyMeals {
  date: string; // YYYY-MM-DD format
  meals: Meal[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

// AI Response types
export interface AIFoodAnalysis {
  foods: FoodItem[];
  confidence: number;
  rawResponse?: string;
}

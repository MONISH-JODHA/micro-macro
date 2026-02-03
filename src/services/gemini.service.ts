// Gemini AI Service for food recognition

import { GoogleGenerativeAI } from '@google/generative-ai';
import * as FileSystem from 'expo-file-system/legacy';
import { FoodItem, AIFoodAnalysis } from '../types/meal.types';

// Simple ID generator (React Native compatible)
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 12);
};

// Initialize with default key (will be replaced by user's key)
let genAI: GoogleGenerativeAI | null = null;

/**
 * Initialize Gemini with API key
 */
export const initializeGemini = (apiKey: string) => {
  genAI = new GoogleGenerativeAI(apiKey);
};

/**
 * Check if Gemini is initialized
 */
export const isGeminiInitialized = (): boolean => {
  return genAI !== null;
};

/**
 * Convert image URI to base64
 */
const imageToBase64 = async (imageUri: string): Promise<string> => {
  try {
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: 'base64',
    });
    return base64;
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw new Error('Failed to process image');
  }
};

/**
 * Analyze food with a provided API key (standalone function)
 */
export const analyzeFood = async (imageUri: string, apiKey: string): Promise<AIFoodAnalysis> => {
  const ai = new GoogleGenerativeAI(apiKey);
  
  try {
    // Convert image to base64
    const base64Image = await imageToBase64(imageUri);
    
    // Get the Gemini model
    const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

    // Create the prompt for food analysis
    const prompt = `Analyze this food image and identify all food items visible. For each food item, estimate the nutritional content based on typical serving sizes.

Return ONLY a valid JSON object in this exact format (no markdown, no code blocks, just raw JSON):
{
  "foods": [
    {
      "name": "Food name",
      "quantity": "Estimated serving size (e.g., '1 cup', '2 pieces', '150g')",
      "calories": number (estimated calories),
      "protein": number (grams of protein),
      "carbs": number (grams of carbohydrates),
      "fat": number (grams of fat)
    }
  ],
  "confidence": number between 0 and 1 (your confidence in the identification)
}

If you see multiple food items, include all of them in the foods array.
If you cannot identify the food clearly, still provide your best estimate with a lower confidence score.
Be accurate with nutritional values - use standard food database values when possible.`;

    // Generate content with the image
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: base64Image,
        },
      },
    ]);

    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    let analysisResult;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse Gemini response:', text);
      throw new Error('Failed to parse food analysis results');
    }

    // Add unique IDs to food items
    const foodsWithIds: FoodItem[] = analysisResult.foods.map((food: any) => ({
      id: generateId(),
      name: food.name || 'Unknown food',
      servingSize: food.quantity || '1 serving',
      calories: Math.round(food.calories || 0),
      protein: Math.round(food.protein || 0),
      carbs: Math.round(food.carbs || 0),
      fat: Math.round(food.fat || 0),
      confidence: analysisResult.confidence || 0.7,
    }));

    return {
      foods: foodsWithIds,
      confidence: analysisResult.confidence || 0.7,
      rawResponse: text,
    };
  } catch (error: any) {
    console.error('Error analyzing food image:', error);
    
    if (error.message?.includes('API key')) {
      throw new Error('Invalid API key. Please check your Gemini API key in Settings.');
    }
    
    throw new Error(error.message || 'Failed to analyze food image');
  }
};

/**
 * Estimate nutrition from text description
 */
export const estimateNutritionFromText = async (foodDescription: string): Promise<FoodItem[]> => {
  if (!genAI) {
    throw new Error('Gemini AI is not initialized. Please add your API key in Settings.');
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `Estimate the nutritional content for: "${foodDescription}"

Return ONLY a valid JSON object in this exact format:
{
  "foods": [
    {
      "name": "Food name",
      "quantity": "Serving size",
      "calories": number,
      "protein": number (grams),
      "carbs": number (grams),
      "fat": number (grams)
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const analysisResult = JSON.parse(jsonMatch[0]);
    
    return analysisResult.foods.map((food: any) => ({
      id: generateId(),
      name: food.name || foodDescription,
      servingSize: food.quantity || '1 serving',
      calories: Math.round(food.calories || 0),
      protein: Math.round(food.protein || 0),
      carbs: Math.round(food.carbs || 0),
      fat: Math.round(food.fat || 0),
    }));
  } catch (error: any) {
    console.error('Error estimating nutrition:', error);
    throw new Error('Failed to estimate nutrition');
  }
};

// Export as a service object for cleaner imports
export const GeminiService = {
  analyzeFood,
  initializeGemini,
  isGeminiInitialized,
  estimateNutritionFromText,
};

export default GeminiService;

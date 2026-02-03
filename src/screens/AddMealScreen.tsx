// Premium Add Meal Screen - Camera, AI analysis, and logging

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { useMealsStore } from '../store/useMealsStore';
import { useUserStore } from '../store/useUserStore';
import { GeminiService } from '../services/gemini.service';
import { FoodItem, MealType } from '../types/meal.types';
import { MEAL_TYPES } from '../utils/constants';
import { FoodResultCard } from '../components/FoodResultCard';
// Simple ID generator (React Native compatible)
const generateId = (): string => Date.now().toString(36) + Math.random().toString(36).substring(2, 12);

export const AddMealScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  const cameraRef = useRef<CameraView>(null);
  
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [mealType, setMealType] = useState<MealType>('lunch');
  
  const { addMeal } = useMealsStore();
  const { settings } = useUserStore();

  const handleTakePhoto = async () => {
    if (!cameraRef.current) return;
    
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
      });
      
      if (photo?.uri) {
        setImageUri(photo.uri);
        setShowCamera(false);
        analyzeImage(photo.uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [4, 3],
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        analyzeImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const analyzeImage = async (uri: string) => {
    if (!settings.geminiApiKey) {
      Alert.alert(
        'API Key Required',
        'Please add your Gemini API key in Settings to use AI food recognition.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Go to Settings', onPress: () => navigation.navigate('Settings') },
        ]
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await GeminiService.analyzeFood(uri, settings.geminiApiKey);
      if (result.foods && result.foods.length > 0) {
        setFoods(result.foods.map(f => ({ ...f, id: generateId() })));
      } else {
        Alert.alert('No Food Detected', 'Could not identify any food in the image. Try again or add manually.');
      }
    } catch (error: any) {
      console.error('Error analyzing image:', error);
      Alert.alert('Analysis Failed', error.message || 'Failed to analyze the image');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddManualFood = () => {
    const newFood: FoodItem = {
      id: generateId(),
      name: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      quantity: '1 serving',
    };
    setFoods([...foods, newFood]);
  };

  const handleUpdateFood = (id: string, updates: Partial<FoodItem>) => {
    setFoods(foods.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleRemoveFood = (id: string) => {
    setFoods(foods.filter(f => f.id !== id));
  };

  const handleSaveMeal = async () => {
    if (foods.length === 0) {
      Alert.alert('No Foods', 'Please add at least one food item');
      return;
    }

    const validFoods = foods.filter(f => f.name.trim() !== '');
    if (validFoods.length === 0) {
      Alert.alert('Invalid Foods', 'Please enter food names');
      return;
    }

    try {
      await addMeal({
        id: generateId(),
        mealType,
        foods: validFoods,
        timestamp: new Date().toISOString(),
        imageUri: imageUri ?? undefined,
        totalCalories: validFoods.reduce((sum, f) => sum + f.calories, 0),
        totalProtein: validFoods.reduce((sum, f) => sum + f.protein, 0),
        totalCarbs: validFoods.reduce((sum, f) => sum + f.carbs, 0),
        totalFat: validFoods.reduce((sum, f) => sum + f.fat, 0),
      });

      Alert.alert('Success', 'Meal logged successfully!', [
        { text: 'OK', onPress: () => navigation.navigate('Home') },
      ]);
    } catch (error) {
      console.error('Error saving meal:', error);
      Alert.alert('Error', 'Failed to save meal');
    }
  };

  const handleOpenCamera = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Permission Required', 'Camera permission is needed to take photos');
        return;
      }
    }
    setShowCamera(true);
  };

  const styles = createStyles(colors, isDark);

  // Camera View
  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView 
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
        />
        {/* Overlay positioned absolutely on top of camera */}
        <SafeAreaView style={styles.cameraOverlay}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowCamera(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          
          <View style={styles.cameraFrame}>
            <View style={styles.frameCorner} />
            <View style={[styles.frameCorner, styles.frameTopRight]} />
            <View style={[styles.frameCorner, styles.frameBottomLeft]} />
            <View style={[styles.frameCorner, styles.frameBottomRight]} />
          </View>
          
          <View style={styles.cameraControls}>
            <Text style={styles.cameraHint}>Position your food in the frame</Text>
            <TouchableOpacity 
              style={styles.captureButton}
              onPress={handleTakePhoto}
            >
              <View style={styles.captureButtonInner} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Add Meal</Text>
          </View>

          {/* Image Section */}
          <View style={styles.imageSection}>
            {imageUri ? (
              <View style={styles.imagePreview}>
                <Image source={{ uri: imageUri }} style={styles.previewImage} />
                <TouchableOpacity 
                  style={styles.changeImageButton}
                  onPress={() => {
                    setImageUri(null);
                    setFoods([]);
                  }}
                >
                  <Text style={styles.changeImageText}>Change</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.imageOptions}>
                <TouchableOpacity 
                  style={styles.imageOption}
                  onPress={handleOpenCamera}
                >
                  <Text style={styles.imageOptionEmoji}>📷</Text>
                  <Text style={styles.imageOptionText}>Take Photo</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.imageOption}
                  onPress={handlePickImage}
                >
                  <Text style={styles.imageOptionEmoji}>🖼️</Text>
                  <Text style={styles.imageOptionText}>Choose Photo</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Loading State */}
          {isAnalyzing && (
            <View style={styles.loadingCard}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Analyzing your food...</Text>
              <Text style={styles.loadingSubtext}>AI is identifying nutrients</Text>
            </View>
          )}

          {/* Meal Type Selector */}
          {!isAnalyzing && (
            <View style={styles.mealTypeSection}>
              <Text style={styles.sectionTitle}>Meal Type</Text>
              <View style={styles.mealTypeGrid}>
                {(Object.keys(MEAL_TYPES) as MealType[]).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.mealTypeButton,
                      mealType === type && styles.mealTypeButtonActive,
                    ]}
                    onPress={() => setMealType(type)}
                  >
                    <Text style={styles.mealTypeEmoji}>{MEAL_TYPES[type].emoji}</Text>
                    <Text style={[
                      styles.mealTypeText,
                      mealType === type && styles.mealTypeTextActive,
                    ]}>
                      {MEAL_TYPES[type].label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {/* Foods List */}
          {!isAnalyzing && foods.length > 0 && (
            <View style={styles.foodsSection}>
              <Text style={styles.sectionTitle}>Detected Foods</Text>
              {foods.map((food) => (
                <FoodResultCard
                  key={food.id}
                  food={food}
                  onUpdate={(updates) => handleUpdateFood(food.id, updates)}
                  onRemove={() => handleRemoveFood(food.id)}
                />
              ))}
            </View>
          )}

          {/* Add Manual Food */}
          {!isAnalyzing && (
            <TouchableOpacity 
              style={styles.addFoodButton}
              onPress={handleAddManualFood}
            >
              <Text style={styles.addFoodIcon}>+</Text>
              <Text style={styles.addFoodText}>Add Food Manually</Text>
            </TouchableOpacity>
          )}

          {/* Save Button */}
          {!isAnalyzing && foods.length > 0 && (
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveMeal}
            >
              <Text style={styles.saveButtonText}>Log Meal</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    paddingVertical: spacing.lg,
  },
  title: {
    ...typography.largeTitle,
    color: colors.text,
  },
  imageSection: {
    marginBottom: spacing.xl,
  },
  imageOptions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  imageOption: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadows.sm,
  },
  imageOptionEmoji: {
    fontSize: 40,
    marginBottom: spacing.md,
  },
  imageOptionText: {
    ...typography.subheadBold,
    color: colors.text,
  },
  imagePreview: {
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: borderRadius.xl,
  },
  changeImageButton: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.sm,
  },
  changeImageText: {
    ...typography.footnoteBold,
    color: '#FFFFFF',
  },
  loadingCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xxxl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  loadingText: {
    ...typography.headline,
    color: colors.text,
    marginTop: spacing.lg,
  },
  loadingSubtext: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  mealTypeSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.title3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  mealTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  mealTypeButton: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    minWidth: '23%',
    flex: 1,
    ...shadows.sm,
  },
  mealTypeButtonActive: {
    backgroundColor: colors.primary,
  },
  mealTypeEmoji: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  mealTypeText: {
    ...typography.caption1,
    color: colors.text,
  },
  mealTypeTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  foodsSection: {
    marginBottom: spacing.xl,
  },
  addFoodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  addFoodIcon: {
    fontSize: 24,
    color: colors.primary,
    marginRight: spacing.sm,
  },
  addFoodText: {
    ...typography.bodyBold,
    color: colors.primary,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  saveButtonText: {
    ...typography.bodyBold,
    color: '#FFFFFF',
  },
  // Camera styles
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  closeButton: {
    alignSelf: 'flex-start',
    margin: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  cameraFrame: {
    width: 280,
    height: 280,
    alignSelf: 'center',
    position: 'relative',
  },
  frameCorner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: '#FFFFFF',
    borderTopWidth: 3,
    borderLeftWidth: 3,
    top: 0,
    left: 0,
  },
  frameTopRight: {
    left: undefined,
    right: 0,
    borderLeftWidth: 0,
    borderRightWidth: 3,
  },
  frameBottomLeft: {
    top: undefined,
    bottom: 0,
    borderTopWidth: 0,
    borderBottomWidth: 3,
  },
  frameBottomRight: {
    top: undefined,
    left: undefined,
    right: 0,
    bottom: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  cameraControls: {
    alignItems: 'center',
    paddingBottom: spacing.xxxl,
  },
  cameraHint: {
    ...typography.subhead,
    color: '#FFFFFF',
    marginBottom: spacing.xl,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  captureButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
  },
});

export default AddMealScreen;

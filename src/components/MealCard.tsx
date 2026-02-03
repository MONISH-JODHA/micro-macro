// Premium Meal card component for displaying logged meals

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert } from 'react-native';
import { Meal } from '../types/meal.types';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { formatMealTime } from '../utils/dateHelpers';
import { MEAL_TYPES } from '../utils/constants';

interface MealCardProps {
  meal: Meal;
  onPress?: () => void;
  onDelete?: () => void;
}

export const MealCard: React.FC<MealCardProps> = ({
  meal,
  onPress,
  onDelete,
}) => {
  const { colors, isDark } = useTheme();
  const mealInfo = MEAL_TYPES[meal.mealType];
  
  const handleLongPress = () => {
    if (onDelete) {
      Alert.alert(
        'Delete Meal',
        'Are you sure you want to delete this meal?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', onPress: onDelete, style: 'destructive' },
        ]
      );
    }
  };

  // Get food names for display
  const foodNames = meal.foods.map((f) => f.name).join(', ');
  const truncatedNames = foodNames.length > 35 
    ? foodNames.substring(0, 35) + '...' 
    : foodNames;

  const styles = createStyles(colors, isDark);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
      {/* Meal image or placeholder */}
      {meal.imageUri ? (
        <Image source={{ uri: meal.imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholderImage]}>
          <Text style={styles.emoji}>{mealInfo.emoji}</Text>
        </View>
      )}
      
      {/* Meal info */}
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.mealType}>{mealInfo.label}</Text>
          <Text style={styles.time}>{formatMealTime(meal.timestamp)}</Text>
        </View>
        
        <Text style={styles.foods} numberOfLines={1}>
          {truncatedNames || 'No foods logged'}
        </Text>
        
        <View style={styles.macros}>
          <View style={styles.caloriesBadge}>
            <Text style={styles.caloriesText}>{Math.round(meal.totalCalories)} cal</Text>
          </View>
          <Text style={styles.macroText}>P: {Math.round(meal.totalProtein)}g</Text>
          <Text style={styles.macroDivider}>•</Text>
          <Text style={styles.macroText}>C: {Math.round(meal.totalCarbs)}g</Text>
          <Text style={styles.macroDivider}>•</Text>
          <Text style={styles.macroText}>F: {Math.round(meal.totalFat)}g</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginVertical: spacing.xs,
    ...shadows.sm,
  },
  image: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.md,
    marginRight: spacing.md,
  },
  placeholderImage: {
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 28,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxs,
  },
  mealType: {
    ...typography.headline,
    color: colors.text,
  },
  time: {
    ...typography.caption1,
    color: colors.textSecondary,
  },
  foods: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  macros: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  caloriesBadge: {
    backgroundColor: `${colors.calories}20`,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: borderRadius.sm,
    marginRight: spacing.sm,
  },
  caloriesText: {
    ...typography.footnoteBold,
    color: colors.calories,
  },
  macroDivider: {
    marginHorizontal: spacing.xs,
    color: colors.textTertiary,
    fontSize: 8,
  },
  macroText: {
    ...typography.caption1,
    color: colors.textSecondary,
  },
});

export default MealCard;

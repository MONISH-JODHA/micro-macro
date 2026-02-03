// Premium Food Result Card - Editable food item from AI

import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { FoodItem } from '../types/meal.types';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';

interface FoodResultCardProps {
  food: FoodItem;
  onUpdate: (updates: Partial<FoodItem>) => void;
  onRemove: () => void;
}

export const FoodResultCard: React.FC<FoodResultCardProps> = ({
  food,
  onUpdate,
  onRemove,
}) => {
  const { colors, isDark } = useTheme();
  const [isEditing, setIsEditing] = useState(false);

  const styles = createStyles(colors, isDark);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.nameContainer}>
          {isEditing ? (
            <TextInput
              style={styles.nameInput}
              value={food.name}
              onChangeText={(text) => onUpdate({ name: text })}
              placeholder="Food name"
              placeholderTextColor={colors.textTertiary}
              autoFocus={true}
            />
          ) : (
            <Text style={styles.name}>{food.name || 'Unnamed food'}</Text>
          )}
          {food.servingSize && !isEditing && (
            <Text style={styles.serving}>{food.servingSize}</Text>
          )}
        </View>
        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => setIsEditing(!isEditing)}
          >
            <Text style={styles.editButtonText}>{isEditing ? '✓' : '✏️'}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.removeButton}
            onPress={onRemove}
          >
            <Text style={styles.removeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Nutrition Grid */}
      <View style={styles.nutritionGrid}>
        <View style={styles.nutritionItem}>
          <Text style={[styles.nutritionValue, { color: colors.calories }]}>
            {isEditing ? (
              <TextInput
                style={[styles.nutritionInput, { color: colors.calories }]}
                value={String(food.calories)}
                onChangeText={(text) => onUpdate({ calories: parseInt(text) || 0 })}
                keyboardType="number-pad"
              />
            ) : (
              Math.round(food.calories)
            )}
          </Text>
          <Text style={styles.nutritionLabel}>Calories</Text>
        </View>
        
        <View style={styles.nutritionItem}>
          <Text style={[styles.nutritionValue, { color: colors.protein }]}>
            {isEditing ? (
              <TextInput
                style={[styles.nutritionInput, { color: colors.protein }]}
                value={String(food.protein)}
                onChangeText={(text) => onUpdate({ protein: parseInt(text) || 0 })}
                keyboardType="number-pad"
              />
            ) : (
              `${Math.round(food.protein)}g`
            )}
          </Text>
          <Text style={styles.nutritionLabel}>Protein</Text>
        </View>
        
        <View style={styles.nutritionItem}>
          <Text style={[styles.nutritionValue, { color: colors.carbs }]}>
            {isEditing ? (
              <TextInput
                style={[styles.nutritionInput, { color: colors.carbs }]}
                value={String(food.carbs)}
                onChangeText={(text) => onUpdate({ carbs: parseInt(text) || 0 })}
                keyboardType="number-pad"
              />
            ) : (
              `${Math.round(food.carbs)}g`
            )}
          </Text>
          <Text style={styles.nutritionLabel}>Carbs</Text>
        </View>
        
        <View style={styles.nutritionItem}>
          <Text style={[styles.nutritionValue, { color: colors.fat }]}>
            {isEditing ? (
              <TextInput
                style={[styles.nutritionInput, { color: colors.fat }]}
                value={String(food.fat)}
                onChangeText={(text) => onUpdate({ fat: parseInt(text) || 0 })}
                keyboardType="number-pad"
              />
            ) : (
              `${Math.round(food.fat)}g`
            )}
          </Text>
          <Text style={styles.nutritionLabel}>Fat</Text>
        </View>
      </View>

      {/* Confidence indicator */}
      {food.confidence !== undefined && (
        <View style={styles.confidenceBar}>
          <View 
            style={[
              styles.confidenceFill,
              { 
                width: `${food.confidence * 100}%`,
                backgroundColor: food.confidence > 0.8 ? colors.success : 
                                food.confidence > 0.5 ? colors.warning : colors.error,
              },
            ]} 
          />
        </View>
      )}
    </View>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  nameContainer: {
    flex: 1,
    marginRight: spacing.md,
  },
  name: {
    ...typography.headline,
    color: colors.text,
  },
  nameInput: {
    ...typography.headline,
    color: colors.text,
    padding: 0,
    margin: 0,
    borderBottomWidth: 1,
    borderBottomColor: colors.primary,
  },
  serving: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  editButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    fontSize: 14,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: isDark ? '#3D1518' : '#FFF0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 14,
    color: colors.error,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutritionItem: {
    alignItems: 'center',
    flex: 1,
  },
  nutritionValue: {
    ...typography.subheadBold,
  },
  nutritionInput: {
    ...typography.subheadBold,
    textAlign: 'center',
    minWidth: 40,
    padding: 0,
    margin: 0,
  },
  nutritionLabel: {
    ...typography.caption2,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  confidenceBar: {
    height: 3,
    backgroundColor: colors.border,
    borderRadius: 2,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    borderRadius: 2,
  },
});

export default FoodResultCard;

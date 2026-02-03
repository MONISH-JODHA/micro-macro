// Premium Diary Screen - Meal history with date picker

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { useMealsStore } from '../store/useMealsStore';
import { useGoalsStore } from '../store/useGoalsStore';
import { MealCard } from '../components/MealCard';
import { Meal } from '../types/meal.types';
import { 
  getTodayString, 
  formatDateDisplay, 
  getPreviousDays,
  getDayAbbreviation,
} from '../utils/dateHelpers';
import { calculateDailyTotals } from '../utils/calculations';

export const DiaryScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [selectedDate, setSelectedDate] = useState(getTodayString());
  const [meals, setMeals] = useState<Meal[]>([]);
  const { getMealsByDate, deleteMeal } = useMealsStore();
  const { goals } = useGoalsStore();
  
  // Get last 14 days for the date picker
  const dates = getPreviousDays(14);

  const loadMeals = useCallback(async () => {
    const dayMeals = await getMealsByDate(selectedDate);
    setMeals(dayMeals);
  }, [selectedDate, getMealsByDate]);

  useFocusEffect(
    useCallback(() => {
      loadMeals();
    }, [loadMeals])
  );

  const dailyTotals = calculateDailyTotals(meals);
  const isToday = selectedDate === getTodayString();

  const styles = createStyles(colors, isDark);

  const renderDateItem = ({ item: date }: { item: string }) => {
    const isSelected = date === selectedDate;
    const dayAbbr = getDayAbbreviation(date);
    const dayNum = new Date(date).getDate();
    
    return (
      <TouchableOpacity
        style={[
          styles.dateItem,
          isSelected && styles.dateItemSelected,
        ]}
        onPress={() => setSelectedDate(date)}
      >
        <Text style={[
          styles.dateDayName,
          isSelected && styles.dateDayNameSelected,
        ]}>
          {dayAbbr}
        </Text>
        <Text style={[
          styles.dateDayNum,
          isSelected && styles.dateDayNumSelected,
        ]}>
          {dayNum}
        </Text>
        {date === getTodayString() && !isSelected && (
          <View style={styles.todayDot} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Diary</Text>
        <Text style={styles.subtitle}>
          {isToday ? 'Today' : formatDateDisplay(selectedDate)}
        </Text>
      </View>

      {/* Date Picker */}
      <View style={styles.datePickerContainer}>
        <FlatList
          data={dates}
          renderItem={renderDateItem}
          keyExtractor={(item) => item}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.datePickerContent}
          inverted={true}
        />
      </View>

      {/* Daily Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.calories }]}>
              {Math.round(dailyTotals.calories)}
            </Text>
            <Text style={styles.summaryLabel}>Calories</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.protein }]}>
              {Math.round(dailyTotals.protein)}g
            </Text>
            <Text style={styles.summaryLabel}>Protein</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.carbs }]}>
              {Math.round(dailyTotals.carbs)}g
            </Text>
            <Text style={styles.summaryLabel}>Carbs</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.fat }]}>
              {Math.round(dailyTotals.fat)}g
            </Text>
            <Text style={styles.summaryLabel}>Fat</Text>
          </View>
        </View>
      </View>

      {/* Meals List */}
      <ScrollView 
        style={styles.mealsList}
        contentContainerStyle={styles.mealsContent}
        showsVerticalScrollIndicator={false}
      >
        {meals.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyEmoji}>📋</Text>
            </View>
            <Text style={styles.emptyTitle}>No meals logged</Text>
            <Text style={styles.emptySubtext}>
              {isToday 
                ? 'Start logging your meals today' 
                : 'No meals were logged on this day'}
            </Text>
          </View>
        ) : (
          meals.map((meal) => (
            <MealCard
              key={meal.id}
              meal={meal}
              onDelete={() => {
                deleteMeal(meal.id);
                loadMeals();
              }}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    ...typography.largeTitle,
    color: colors.text,
  },
  subtitle: {
    ...typography.subhead,
    color: colors.textSecondary,
    marginTop: 4,
  },
  datePickerContainer: {
    backgroundColor: colors.card,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  datePickerContent: {
    paddingHorizontal: spacing.lg,
  },
  dateItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 48,
    height: 64,
    marginHorizontal: spacing.xs,
    borderRadius: borderRadius.md,
    backgroundColor: 'transparent',
  },
  dateItemSelected: {
    backgroundColor: colors.primary,
  },
  dateDayName: {
    ...typography.caption2,
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  dateDayNameSelected: {
    color: '#FFFFFF',
  },
  dateDayNum: {
    ...typography.title3,
    color: colors.text,
    marginTop: 4,
  },
  dateDayNumSelected: {
    color: '#FFFFFF',
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: colors.card,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    ...typography.headline,
  },
  summaryLabel: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.border,
  },
  mealsList: {
    flex: 1,
  },
  mealsContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    marginTop: spacing.lg,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  emptyEmoji: {
    fontSize: 36,
  },
  emptyTitle: {
    ...typography.headline,
    color: colors.text,
  },
  emptySubtext: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});

export default DiaryScreen;

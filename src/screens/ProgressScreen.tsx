// Premium Progress Screen - Analytics and stats

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { useMealsStore } from '../store/useMealsStore';
import { useGoalsStore } from '../store/useGoalsStore';
import { getPreviousDays, getDayAbbreviation } from '../utils/dateHelpers';
import { calculateDailyTotals } from '../utils/calculations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type TimeRange = '7days' | '14days' | '30days';

export const ProgressScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const [timeRange, setTimeRange] = useState<TimeRange>('7days');
  const [averages, setAverages] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    meals: 0,
    daysLogged: 0,
  });
  const [weeklyData, setWeeklyData] = useState<{ day: string; calories: number }[]>([]);
  
  const { getMealsByDate } = useMealsStore();
  const { goals } = useGoalsStore();

  const loadData = useCallback(async () => {
    const days = timeRange === '7days' ? 7 : timeRange === '14days' ? 14 : 30;
    const dates = getPreviousDays(days).reverse();
    
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;
    let totalMeals = 0;
    let daysWithData = 0;
    
    const chartData: { day: string; calories: number }[] = [];
    
    for (const date of dates) {
      const meals = await getMealsByDate(date);
      const totals = calculateDailyTotals(meals);
      
      chartData.push({
        day: getDayAbbreviation(date),
        calories: totals.calories,
      });
      
      if (meals.length > 0) {
        totalCalories += totals.calories;
        totalProtein += totals.protein;
        totalCarbs += totals.carbs;
        totalFat += totals.fat;
        totalMeals += meals.length;
        daysWithData++;
      }
    }
    
    const divisor = daysWithData || 1;
    setAverages({
      calories: Math.round(totalCalories / divisor),
      protein: Math.round(totalProtein / divisor),
      carbs: Math.round(totalCarbs / divisor),
      fat: Math.round(totalFat / divisor),
      meals: Math.round((totalMeals / divisor) * 10) / 10,
      daysLogged: daysWithData,
    });
    
    setWeeklyData(chartData.slice(-7));
  }, [timeRange, getMealsByDate]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const maxCalories = Math.max(...weeklyData.map(d => d.calories), goals.calories);
  const totalMacros = averages.protein + averages.carbs + averages.fat;

  const styles = createStyles(colors, isDark);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Progress</Text>
        </View>
        
        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {(['7days', '14days', '30days'] as TimeRange[]).map((range) => (
            <TouchableOpacity
              key={range}
              style={[
                styles.timeRangeButton,
                timeRange === range && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range)}
            >
              <Text style={[
                styles.timeRangeText,
                timeRange === range && styles.timeRangeTextActive,
              ]}>
                {range === '7days' ? '7 Days' : range === '14days' ? '14 Days' : '30 Days'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Daily Averages</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.calories }]}>
                {averages.calories}
              </Text>
              <Text style={styles.statLabel}>Calories</Text>
              <Text style={styles.statGoal}>Goal: {goals.calories}</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.protein }]}>
                {averages.protein}g
              </Text>
              <Text style={styles.statLabel}>Protein</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.carbs }]}>
                {averages.carbs}g
              </Text>
              <Text style={styles.statLabel}>Carbs</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: colors.fat }]}>
                {averages.fat}g
              </Text>
              <Text style={styles.statLabel}>Fat</Text>
            </View>
          </View>
        </View>

        {/* Weekly Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>This Week</Text>
          <View style={styles.barChart}>
            {weeklyData.map((data, index) => {
              const barHeight = maxCalories > 0 
                ? (data.calories / maxCalories) * 120 
                : 0;
              const isGoalMet = data.calories >= goals.calories * 0.9 && data.calories <= goals.calories * 1.1;
              
              return (
                <View key={index} style={styles.barContainer}>
                  <View style={styles.barWrapper}>
                    <View 
                      style={[
                        styles.bar,
                        { 
                          height: Math.max(barHeight, 4),
                          backgroundColor: data.calories > 0 
                            ? (isGoalMet ? colors.success : colors.calories)
                            : colors.border,
                        },
                      ]} 
                    />
                  </View>
                  <Text style={styles.barLabel}>{data.day}</Text>
                  {data.calories > 0 && (
                    <Text style={styles.barValue}>{Math.round(data.calories)}</Text>
                  )}
                </View>
              );
            })}
          </View>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
              <Text style={styles.legendText}>On target</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.calories }]} />
              <Text style={styles.legendText}>Off target</Text>
            </View>
          </View>
        </View>

        {/* Macro Distribution */}
        <View style={styles.macroCard}>
          <Text style={styles.cardTitle}>Macro Distribution</Text>
          {totalMacros > 0 ? (
            <>
              <View style={styles.macroBar}>
                <View 
                  style={[
                    styles.macroSegment,
                    { 
                      flex: averages.protein / totalMacros, 
                      backgroundColor: colors.protein,
                      borderTopLeftRadius: borderRadius.full,
                      borderBottomLeftRadius: borderRadius.full,
                    },
                  ]} 
                />
                <View 
                  style={[
                    styles.macroSegment,
                    { flex: averages.carbs / totalMacros, backgroundColor: colors.carbs },
                  ]} 
                />
                <View 
                  style={[
                    styles.macroSegment,
                    { 
                      flex: averages.fat / totalMacros, 
                      backgroundColor: colors.fat,
                      borderTopRightRadius: borderRadius.full,
                      borderBottomRightRadius: borderRadius.full,
                    },
                  ]} 
                />
              </View>
              <View style={styles.macroLegend}>
                <View style={styles.macroLegendItem}>
                  <View style={[styles.macroDot, { backgroundColor: colors.protein }]} />
                  <Text style={styles.macroLegendText}>
                    Protein {Math.round((averages.protein / totalMacros) * 100)}%
                  </Text>
                </View>
                <View style={styles.macroLegendItem}>
                  <View style={[styles.macroDot, { backgroundColor: colors.carbs }]} />
                  <Text style={styles.macroLegendText}>
                    Carbs {Math.round((averages.carbs / totalMacros) * 100)}%
                  </Text>
                </View>
                <View style={styles.macroLegendItem}>
                  <View style={[styles.macroDot, { backgroundColor: colors.fat }]} />
                  <Text style={styles.macroLegendText}>
                    Fat {Math.round((averages.fat / totalMacros) * 100)}%
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyChartText}>No data yet</Text>
            </View>
          )}
        </View>

        {/* Stats Card */}
        <View style={styles.statsCard}>
          <Text style={styles.cardTitle}>Summary</Text>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>Days logged</Text>
            <Text style={styles.statRowValue}>{averages.daysLogged}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>Avg meals per day</Text>
            <Text style={styles.statRowValue}>{averages.meals}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>Goal achievement</Text>
            <Text style={styles.statRowValue}>
              {averages.calories > 0 
                ? `${Math.round((averages.calories / goals.calories) * 100)}%`
                : '-'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (colors: any, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
  timeRangeContainer: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
    marginBottom: spacing.lg,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: borderRadius.sm,
  },
  timeRangeButtonActive: {
    backgroundColor: colors.primary,
  },
  timeRangeText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  timeRangeTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  cardTitle: {
    ...typography.title3,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statBox: {
    width: '50%',
    paddingVertical: spacing.sm,
  },
  statValue: {
    ...typography.numberSmall,
  },
  statLabel: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
  statGoal: {
    ...typography.caption1,
    color: colors.textTertiary,
    marginTop: spacing.xxs,
  },
  chartCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    marginBottom: spacing.md,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
  },
  bar: {
    width: '60%',
    borderRadius: borderRadius.sm,
    minHeight: 4,
  },
  barLabel: {
    ...typography.caption2,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    textTransform: 'uppercase',
  },
  barValue: {
    ...typography.caption2,
    color: colors.textTertiary,
    marginTop: 2,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  legendText: {
    ...typography.caption1,
    color: colors.textSecondary,
  },
  macroCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  macroBar: {
    flexDirection: 'row',
    height: 12,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  macroSegment: {
    height: '100%',
  },
  macroLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  macroLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  macroDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: spacing.xs,
  },
  macroLegendText: {
    ...typography.caption1,
    color: colors.text,
  },
  emptyChart: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartText: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  statsCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  statRowLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  statRowValue: {
    ...typography.bodyBold,
    color: colors.text,
  },
});

export default ProgressScreen;

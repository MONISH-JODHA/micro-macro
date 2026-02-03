// Premium Home Screen - Main dashboard with daily progress

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMealsStore } from '../store/useMealsStore';
import { useGoalsStore } from '../store/useGoalsStore';
import { useUserStore } from '../store/useUserStore';
import { useTheme } from '../theme/ThemeContext';
import { ProgressRing } from '../components/ProgressRing';
import { NutritionBar } from '../components/NutritionBar';
import { MealCard } from '../components/MealCard';
import { QuickAddButton } from '../components/QuickAddButton';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { calculateProgress, formatNumber } from '../utils/calculations';
import { formatDateDisplay, getTodayString } from '../utils/dateHelpers';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  
  const { todaysMeals, dailyTotals, loadTodaysMeals, isLoading, deleteMeal } = useMealsStore();
  const { goals, loadGoals } = useGoalsStore();
  const { loadUser, settings } = useUserStore();

  useEffect(() => {
    const initializeApp = async () => {
      await loadUser();
      await loadGoals();
      await loadTodaysMeals();
    };
    initializeApp();
  }, []);

  const handleRefresh = async () => {
    await loadTodaysMeals();
  };

  const caloriesProgress = calculateProgress(dailyTotals.calories, goals.calories);
  const remainingCalories = Math.max(goals.calories - dailyTotals.calories, 0);
  const hasApiKey = settings.geminiApiKey !== '';

  const styles = createStyles(colors, isDark);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={isLoading} 
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Today</Text>
            <Text style={styles.dateText}>{formatDateDisplay(getTodayString())}</Text>
          </View>
          <TouchableOpacity 
            style={styles.profileButton}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.profileEmoji}>👤</Text>
          </TouchableOpacity>
        </View>

        {/* API Key Warning */}
        {!hasApiKey && (
          <TouchableOpacity 
            style={styles.warningBanner}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.warningIcon}>⚠️</Text>
            <View style={styles.warningTextContainer}>
              <Text style={styles.warningTitle}>Setup Required</Text>
              <Text style={styles.warningSubtitle}>Add your Gemini API key to enable AI food recognition</Text>
            </View>
            <Text style={styles.warningArrow}>›</Text>
          </TouchableOpacity>
        )}

        {/* Calories Card */}
        <View style={styles.caloriesCard}>
          <View style={styles.caloriesHeader}>
            <Text style={styles.caloriesLabel}>Calories</Text>
            <Text style={styles.caloriesGoal}>/ {formatNumber(goals.calories)}</Text>
          </View>
          
          <View style={styles.caloriesContent}>
            <ProgressRing
              progress={caloriesProgress}
              size={140}
              strokeWidth={14}
              color={colors.calories}
              backgroundColor={isDark ? '#2C2C2E' : '#F2F2F7'}
              value={formatNumber(Math.round(dailyTotals.calories))}
              label="kcal"
            />
            
            <View style={styles.caloriesStats}>
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: colors.success }]}>
                  {formatNumber(Math.round(dailyTotals.calories))}
                </Text>
                <Text style={styles.statLabel}>Eaten</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={[styles.statValue, { color: remainingCalories > 0 ? colors.primary : colors.warning }]}>
                  {formatNumber(Math.round(remainingCalories))}
                </Text>
                <Text style={styles.statLabel}>Remaining</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Macros Card */}
        <View style={styles.macrosCard}>
          <Text style={styles.sectionTitle}>Macronutrients</Text>
          
          <View style={styles.macrosGrid}>
            <MacroItem 
              label="Carbs"
              current={dailyTotals.carbs}
              goal={goals.carbs}
              color={colors.carbs}
              colors={colors}
            />
            <MacroItem 
              label="Fat"
              current={dailyTotals.fat}
              goal={goals.fat}
              color={colors.fat}
              colors={colors}
            />
            <MacroItem 
              label="Protein"
              current={dailyTotals.protein}
              goal={goals.protein}
              color={colors.protein}
              colors={colors}
            />
          </View>
        </View>

        {/* Today's Meals */}
        <View style={styles.mealsSection}>
          <View style={styles.mealsSectionHeader}>
            <Text style={styles.sectionTitle}>Today's Meals</Text>
            {todaysMeals.length > 0 && (
              <Text style={styles.mealCount}>{todaysMeals.length} logged</Text>
            )}
          </View>
          
          {todaysMeals.length === 0 ? (
            <View style={styles.emptyMeals}>
              <View style={styles.emptyIconContainer}>
                <Text style={styles.emptyEmoji}>🍽️</Text>
              </View>
              <Text style={styles.emptyTitle}>No meals logged yet</Text>
              <Text style={styles.emptySubtext}>
                Tap the + button to add your first meal
              </Text>
            </View>
          ) : (
            todaysMeals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                onDelete={() => deleteMeal(meal.id)}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Quick Add FAB */}
      <View style={styles.fabContainer}>
        <QuickAddButton onPress={() => navigation.navigate('AddMeal')} />
      </View>
    </SafeAreaView>
  );
};

// Macro item component
const MacroItem = ({ label, current, goal, color, colors }: {
  label: string;
  current: number;
  goal: number;
  color: string;
  colors: any;
}) => {
  const progress = Math.min((current / goal) * 100, 100);
  
  return (
    <View style={{
      flex: 1,
      alignItems: 'center',
      paddingHorizontal: spacing.sm,
    }}>
      <View style={{
        width: 50,
        height: 50,
        borderRadius: 25,
        borderWidth: 4,
        borderColor: color,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.sm,
        backgroundColor: `${color}15`,
      }}>
        <Text style={{
          fontSize: 12,
          fontWeight: '700',
          color: color,
        }}>
          {Math.round(progress)}%
        </Text>
      </View>
      <Text style={{
        fontSize: 15,
        fontWeight: '600',
        color: colors.text,
      }}>
        {Math.round(current)}g
      </Text>
      <Text style={{
        fontSize: 12,
        color: colors.textSecondary,
        marginTop: 2,
      }}>
        {label}
      </Text>
      <Text style={{
        fontSize: 11,
        color: colors.textTertiary,
      }}>
        / {Math.round(goal)}g
      </Text>
    </View>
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
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  greeting: {
    ...typography.title1,
    color: colors.text,
  },
  dateText: {
    ...typography.subhead,
    color: colors.textSecondary,
    marginTop: 2,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.sm,
  },
  profileEmoji: {
    fontSize: 20,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: isDark ? '#3D2E00' : '#FFF9E6',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.warning,
  },
  warningIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  warningTextContainer: {
    flex: 1,
  },
  warningTitle: {
    ...typography.subheadBold,
    color: isDark ? '#FFD60A' : '#8B6914',
  },
  warningSubtitle: {
    ...typography.caption1,
    color: isDark ? '#FFD60A99' : '#8B691499',
    marginTop: 2,
  },
  warningArrow: {
    fontSize: 24,
    color: isDark ? '#FFD60A' : '#8B6914',
    fontWeight: '300',
  },
  caloriesCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  caloriesHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: spacing.lg,
  },
  caloriesLabel: {
    ...typography.title2,
    color: colors.text,
  },
  caloriesGoal: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  caloriesContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caloriesStats: {
    flex: 1,
    marginLeft: spacing.xl,
  },
  statItem: {
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
  },
  statValue: {
    ...typography.numberSmall,
    color: colors.text,
  },
  statLabel: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  macrosCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  sectionTitle: {
    ...typography.title3,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  macrosGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mealsSection: {
    marginBottom: spacing.lg,
  },
  mealsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mealCount: {
    ...typography.footnote,
    color: colors.textSecondary,
  },
  emptyMeals: {
    alignItems: 'center',
    paddingVertical: spacing.xxxl,
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    ...shadows.sm,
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
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
});

export default HomeScreen;

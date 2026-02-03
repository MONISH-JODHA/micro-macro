// Premium Settings Screen with Theme Toggle

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../theme/theme';
import { useUserStore } from '../store/useUserStore';
import { useGoalsStore } from '../store/useGoalsStore';
import { useMealsStore } from '../store/useMealsStore';
import { StorageService } from '../services/storage.service';

export const SettingsScreen: React.FC = () => {
  const { colors, isDark, toggleTheme, setTheme, themeMode } = useTheme();
  const { settings, updateSettings } = useUserStore();
  const { goals, updateGoals } = useGoalsStore();
  const { clearAllMeals } = useMealsStore();
  
  const [apiKey, setApiKey] = useState(settings.geminiApiKey || '');
  const [caloriesGoal, setCaloriesGoal] = useState(String(goals.calories));
  const [proteinGoal, setProteinGoal] = useState(String(goals.protein));
  const [carbsGoal, setCarbsGoal] = useState(String(goals.carbs));
  const [fatGoal, setFatGoal] = useState(String(goals.fat));

  const handleSaveApiKey = async () => {
    await updateSettings({ geminiApiKey: apiKey });
    Alert.alert('Success', 'API key saved successfully');
  };

  const handleSaveGoals = async () => {
    await updateGoals({
      calories: parseInt(caloriesGoal) || 2000,
      protein: parseInt(proteinGoal) || 150,
      carbs: parseInt(carbsGoal) || 250,
      fat: parseInt(fatGoal) || 65,
    });
    Alert.alert('Success', 'Goals updated successfully');
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will delete all your meal history. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear', 
          style: 'destructive',
          onPress: async () => {
            await clearAllMeals();
            await StorageService.clearAllData();
            Alert.alert('Done', 'All data has been cleared');
          }
        },
      ]
    );
  };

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
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Text style={styles.settingLabel}>🌙 Dark Mode</Text>
                <Text style={styles.settingDescription}>
                  {themeMode === 'system' ? 'Following system' : (isDark ? 'On' : 'Off')}
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.themeOptions}>
              {(['light', 'dark', 'system'] as const).map((mode) => (
                <TouchableOpacity
                  key={mode}
                  style={[
                    styles.themeOption,
                    themeMode === mode && { backgroundColor: colors.primary },
                  ]}
                  onPress={() => setTheme(mode)}
                >
                  <Text style={[
                    styles.themeOptionText,
                    themeMode === mode && { color: '#FFFFFF' },
                  ]}>
                    {mode === 'light' ? '☀️ Light' : mode === 'dark' ? '🌙 Dark' : '📱 System'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* AI Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Food Recognition</Text>
          <View style={styles.card}>
            <Text style={styles.inputLabel}>Gemini API Key</Text>
            <TextInput
              style={styles.input}
              value={apiKey}
              onChangeText={setApiKey}
              placeholder="Enter your Gemini API key"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry={true}
              autoCapitalize="none"
            />
            <Text style={styles.inputHint}>
              Get your free API key at ai.google.dev
            </Text>
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveApiKey}
            >
              <Text style={styles.saveButtonText}>Save API Key</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily Goals Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Daily Goals</Text>
          <View style={styles.card}>
            <View style={styles.goalRow}>
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>🔥 Calories</Text>
                <TextInput
                  style={styles.goalInput}
                  value={caloriesGoal}
                  onChangeText={setCaloriesGoal}
                  keyboardType="number-pad"
                  placeholder="2000"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>💪 Protein (g)</Text>
                <TextInput
                  style={styles.goalInput}
                  value={proteinGoal}
                  onChangeText={setProteinGoal}
                  keyboardType="number-pad"
                  placeholder="150"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
            </View>
            
            <View style={styles.goalRow}>
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>🍞 Carbs (g)</Text>
                <TextInput
                  style={styles.goalInput}
                  value={carbsGoal}
                  onChangeText={setCarbsGoal}
                  keyboardType="number-pad"
                  placeholder="250"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
              <View style={styles.goalItem}>
                <Text style={styles.goalLabel}>🥑 Fat (g)</Text>
                <TextInput
                  style={styles.goalInput}
                  value={fatGoal}
                  onChangeText={setFatGoal}
                  keyboardType="number-pad"
                  placeholder="65"
                  placeholderTextColor={colors.textTertiary}
                />
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.saveButton}
              onPress={handleSaveGoals}
            >
              <Text style={styles.saveButtonText}>Save Goals</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.dangerButton}
              onPress={handleClearData}
            >
              <Text style={styles.dangerButtonText}>🗑️ Clear All Data</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>NutriTracker</Text>
              <Text style={styles.aboutValue}>v1.0.0</Text>
            </View>
            <View style={styles.divider} />
            <Text style={styles.aboutDescription}>
              AI-powered nutrition tracking to help you reach your health goals.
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
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.footnote,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingLabel: {
    ...typography.body,
    color: colors.text,
  },
  settingDescription: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  themeOption: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  themeOptionText: {
    ...typography.footnote,
    color: colors.text,
  },
  inputLabel: {
    ...typography.subheadBold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    ...typography.body,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  inputHint: {
    ...typography.caption1,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  saveButtonText: {
    ...typography.bodyBold,
    color: '#FFFFFF',
  },
  goalRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  goalItem: {
    flex: 1,
  },
  goalLabel: {
    ...typography.footnote,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  goalInput: {
    backgroundColor: colors.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    ...typography.body,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    textAlign: 'center',
  },
  dangerButton: {
    backgroundColor: isDark ? '#3D1518' : '#FFF0F0',
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  dangerButtonText: {
    ...typography.bodyBold,
    color: colors.error,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aboutLabel: {
    ...typography.headline,
    color: colors.text,
  },
  aboutValue: {
    ...typography.subhead,
    color: colors.textSecondary,
  },
  aboutDescription: {
    ...typography.footnote,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

export default SettingsScreen;

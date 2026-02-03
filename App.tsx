// Main App Entry Point with Theme Provider

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { View, ActivityIndicator, StyleSheet, Text, useColorScheme } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { lightTheme, darkTheme, spacing, shadows } from './src/theme/theme';
import { useUserStore } from './src/store/useUserStore';
import { useGoalsStore } from './src/store/useGoalsStore';
import { useMealsStore } from './src/store/useMealsStore';
import { HomeScreen } from './src/screens/HomeScreen';
import { DiaryScreen } from './src/screens/DiaryScreen';
import { AddMealScreen } from './src/screens/AddMealScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();

// Tab icon component using theme colors
const TabIcon = ({ name, emoji, focused, activeColor, inactiveColor }: { 
  name: string; 
  emoji: string; 
  focused: boolean;
  activeColor: string;
  inactiveColor: string;
}) => (
  <View style={tabStyles.iconContainer}>
    <Text style={[
      tabStyles.emoji, 
      { opacity: focused ? 1 : 0.5 }
    ]}>
      {emoji}
    </Text>
    <Text style={[
      tabStyles.label, 
      { color: focused ? activeColor : inactiveColor }
    ]}>
      {name}
    </Text>
  </View>
);

const tabStyles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  label: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
});

// Main navigation with theme support - INSIDE ThemeProvider
const AppNavigator = () => {
  const { colors, isDark } = useTheme();
  
  const navigationTheme = {
    dark: isDark,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.tabBar,
      text: colors.text,
      border: colors.tabBarBorder,
      notification: colors.primary,
    },
    fonts: DefaultTheme.fonts,
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: 1,
            height: 85,
            paddingTop: 8,
            paddingBottom: 24,
          },
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon 
                name="Home" 
                focused={focused} 
                emoji="🏠" 
                activeColor={colors.tabActive}
                inactiveColor={colors.tabInactive}
              />
            ),
          }}
        />
        <Tab.Screen 
          name="Diary" 
          component={DiaryScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon 
                name="Diary" 
                focused={focused} 
                emoji="📅" 
                activeColor={colors.tabActive}
                inactiveColor={colors.tabInactive}
              />
            ),
          }}
        />
        <Tab.Screen 
          name="AddMeal" 
          component={AddMealScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <View style={{
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: -20,
              }}>
                <View style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  ...shadows.lg,
                }}>
                  <Text style={{
                    fontSize: 28,
                    color: '#fff',
                    fontWeight: '300',
                    marginTop: -2,
                  }}>+</Text>
                </View>
              </View>
            ),
          }}
        />
        <Tab.Screen 
          name="Progress" 
          component={ProgressScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon 
                name="Progress" 
                focused={focused} 
                emoji="📊" 
                activeColor={colors.tabActive}
                inactiveColor={colors.tabInactive}
              />
            ),
          }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon 
                name="Settings" 
                focused={focused} 
                emoji="⚙️" 
                activeColor={colors.tabActive}
                inactiveColor={colors.tabInactive}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

// App initialization wrapper - INSIDE ThemeProvider
const AppContent = () => {
  const [isReady, setIsReady] = useState(false);
  const { colors } = useTheme();
  
  const { loadUser } = useUserStore();
  const { loadGoals } = useGoalsStore();
  const { loadTodaysMeals } = useMealsStore();

  useEffect(() => {
    const initialize = async () => {
      try {
        await loadUser();
        await loadGoals();
        await loadTodaysMeals();
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsReady(true);
      }
    };

    initialize();
  }, []);

  if (!isReady) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.loadingCard, { backgroundColor: colors.card }]}>
          <Text style={styles.loadingEmoji}>🥗</Text>
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 16 }} />
          <Text style={[styles.loadingText, { color: colors.text }]}>NutriTracker</Text>
          <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>Loading your data...</Text>
        </View>
      </View>
    );
  }

  return <AppNavigator />;
};

// Root App - Wraps everything in providers
export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingCard: {
    padding: spacing.xxxl,
    borderRadius: 24,
    alignItems: 'center',
    ...shadows.lg,
  },
  loadingEmoji: {
    fontSize: 64,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 24,
    fontWeight: '700',
  },
  loadingSubtext: {
    marginTop: 8,
    fontSize: 14,
  },
});

// Premium App theme configuration with Light/Dark mode

import { Appearance } from 'react-native';

// Premium color palette
const palette = {
  // Primary - vibrant blue
  blue: {
    50: '#EBF5FF',
    100: '#D6EBFF',
    200: '#ADD6FF',
    300: '#85C1FF',
    400: '#5CADFF',
    500: '#0066FF',
    600: '#0052CC',
    700: '#003D99',
    800: '#002966',
    900: '#001433',
  },
  
  // Success - vibrant green
  green: {
    500: '#00C853',
    600: '#00A843',
  },
  
  // Warning - warm orange
  orange: {
    500: '#FF9500',
    600: '#E68600',
  },
  
  // Error - coral red
  red: {
    500: '#FF3B30',
    600: '#E02D22',
  },
  
  // Neutrals
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },
  
  // Dark mode specific
  dark: {
    bg: '#0D0D0D',
    bgSecondary: '#1A1A1A',
    card: '#1E1E1E',
    cardElevated: '#262626',
    border: '#333333',
  },
};

// Macro nutrient colors
const macroColors = {
  calories: '#FF9500',   // Orange
  protein: '#5856D6',    // Purple
  carbs: '#34C759',      // Green
  fat: '#FF3B30',        // Red
  fiber: '#00BCD4',      // Cyan
  sugar: '#FF2D55',      // Pink
};

export const lightTheme = {
  dark: false,
  colors: {
    primary: palette.blue[500],
    primaryLight: palette.blue[100],
    secondary: palette.blue[700],
    
    success: palette.green[500],
    warning: palette.orange[500],
    error: palette.red[500],
    
    // Macro colors
    calories: macroColors.calories,
    protein: macroColors.protein,
    carbs: macroColors.carbs,
    fat: macroColors.fat,
    
    // Backgrounds
    background: '#F2F2F7',
    backgroundSecondary: '#FFFFFF',
    card: '#FFFFFF',
    cardElevated: '#FFFFFF',
    
    // Text
    text: '#1C1C1E',
    textSecondary: '#8E8E93',
    textTertiary: '#AEAEB2',
    textInverse: '#FFFFFF',
    
    // Other
    border: '#E5E5EA',
    borderLight: '#F2F2F7',
    divider: '#C6C6C8',
    
    // Tab bar
    tabBar: '#FFFFFF',
    tabBarBorder: '#E5E5EA',
    tabActive: palette.blue[500],
    tabInactive: '#8E8E93',
    
    // Gradient backgrounds for cards
    gradientStart: '#FFFFFF',
    gradientEnd: '#F8F8FC',
  },
};

export const darkTheme = {
  dark: true,
  colors: {
    primary: palette.blue[400],
    primaryLight: palette.blue[900],
    secondary: palette.blue[300],
    
    success: palette.green[500],
    warning: palette.orange[500],
    error: palette.red[500],
    
    // Macro colors (slightly brighter for dark mode)
    calories: '#FFB340',
    protein: '#7B7AFF',
    carbs: '#4CD964',
    fat: '#FF5C4D',
    
    // Backgrounds
    background: palette.dark.bg,
    backgroundSecondary: palette.dark.bgSecondary,
    card: palette.dark.card,
    cardElevated: palette.dark.cardElevated,
    
    // Text
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    textTertiary: '#636366',
    textInverse: '#1C1C1E',
    
    // Other
    border: palette.dark.border,
    borderLight: '#2C2C2E',
    divider: '#38383A',
    
    // Tab bar
    tabBar: palette.dark.card,
    tabBarBorder: palette.dark.border,
    tabActive: palette.blue[400],
    tabInactive: '#636366',
    
    // Gradient backgrounds for cards
    gradientStart: palette.dark.card,
    gradientEnd: palette.dark.cardElevated,
  },
};

// Spacing system (4px base)
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Border radius
export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

// Typography
export const typography = {
  // Large titles
  largeTitle: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: 0.37,
    lineHeight: 41,
  },
  // Titles
  title1: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: 0.36,
    lineHeight: 34,
  },
  title2: {
    fontSize: 22,
    fontWeight: '700' as const,
    letterSpacing: 0.35,
    lineHeight: 28,
  },
  title3: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.38,
    lineHeight: 25,
  },
  // Headlines
  headline: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
    lineHeight: 22,
  },
  // Body
  body: {
    fontSize: 17,
    fontWeight: '400' as const,
    letterSpacing: -0.41,
    lineHeight: 22,
  },
  bodyBold: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
    lineHeight: 22,
  },
  // Callout
  callout: {
    fontSize: 16,
    fontWeight: '400' as const,
    letterSpacing: -0.32,
    lineHeight: 21,
  },
  // Subhead
  subhead: {
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: -0.24,
    lineHeight: 20,
  },
  subheadBold: {
    fontSize: 15,
    fontWeight: '600' as const,
    letterSpacing: -0.24,
    lineHeight: 20,
  },
  // Footnote
  footnote: {
    fontSize: 13,
    fontWeight: '400' as const,
    letterSpacing: -0.08,
    lineHeight: 18,
  },
  footnoteBold: {
    fontSize: 13,
    fontWeight: '600' as const,
    letterSpacing: -0.08,
    lineHeight: 18,
  },
  // Caption
  caption1: {
    fontSize: 12,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 16,
  },
  caption2: {
    fontSize: 11,
    fontWeight: '400' as const,
    letterSpacing: 0.07,
    lineHeight: 13,
  },
  // Numbers
  numberLarge: {
    fontSize: 48,
    fontWeight: '700' as const,
    letterSpacing: 0,
    lineHeight: 52,
  },
  numberMedium: {
    fontSize: 32,
    fontWeight: '700' as const,
    letterSpacing: 0,
    lineHeight: 36,
  },
  numberSmall: {
    fontSize: 24,
    fontWeight: '600' as const,
    letterSpacing: 0,
    lineHeight: 28,
  },
};

// Shadows
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.20,
    shadowRadius: 24,
    elevation: 12,
  },
};

// Helper to get current theme based on system preference
export const getTheme = (colorScheme: 'light' | 'dark' | null | undefined) => {
  return colorScheme === 'dark' ? darkTheme : lightTheme;
};

// Default export for backward compatibility
export const theme = {
  colors: lightTheme.colors,
  spacing,
  borderRadius,
  typography,
  shadows,
};

export type ThemeColors = typeof lightTheme.colors;
export type Theme = typeof lightTheme;

// Horizontal nutrition progress bar component

import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { theme } from '../theme/theme';

interface NutritionBarProps {
  label: string;
  current: number;
  goal: number;
  color?: string;
  unit?: string;
  showRemaining?: boolean;
}

export const NutritionBar: React.FC<NutritionBarProps> = ({
  label,
  current,
  goal,
  color = theme.colors.primary,
  unit = 'g',
  showRemaining = false,
}) => {
  const progress = Math.min((current / goal) * 100, 100);
  const remaining = Math.max(goal - current, 0);
  const isOver = current > goal;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <Text style={[styles.values, isOver && styles.overValue]}>
          {Math.round(current)}{unit} / {Math.round(goal)}{unit}
        </Text>
      </View>
      
      <View style={styles.barContainer}>
        <View style={styles.barBackground}>
          <View
            style={[
              styles.barFill,
              {
                width: `${progress}%`,
                backgroundColor: isOver ? theme.colors.warning : color,
              },
            ]}
          />
        </View>
      </View>
      
      {showRemaining && !isOver && (
        <Text style={styles.remaining}>
          {Math.round(remaining)}{unit} remaining
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  values: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  overValue: {
    color: theme.colors.warning,
  },
  barContainer: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barBackground: {
    flex: 1,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  remaining: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
});

export default NutritionBar;

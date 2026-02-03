// Date helper utilities

import { format, parseISO, isToday, isYesterday, startOfDay, endOfDay, subDays, addDays } from 'date-fns';

/**
 * Get current date in YYYY-MM-DD format
 */
export const getTodayString = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};

/**
 * Format a date string for display
 */
export const formatDateDisplay = (dateString: string): string => {
  const date = parseISO(dateString);
  
  if (isToday(date)) {
    return 'Today';
  }
  
  if (isYesterday(date)) {
    return 'Yesterday';
  }
  
  return format(date, 'EEEE, MMM d');
};

/**
 * Format time for display (e.g., "2:30 PM")
 */
export const formatTimeDisplay = (timestamp: string): string => {
  return format(parseISO(timestamp), 'h:mm a');
};

/**
 * Format date for meal card (e.g., "2:30 PM")
 */
export const formatMealTime = (timestamp: string): string => {
  return format(parseISO(timestamp), 'h:mm a');
};

/**
 * Get date string from Date object
 */
export const getDateString = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

/**
 * Get start of day for a date string
 */
export const getStartOfDay = (dateString: string): Date => {
  return startOfDay(parseISO(dateString));
};

/**
 * Get end of day for a date string
 */
export const getEndOfDay = (dateString: string): Date => {
  return endOfDay(parseISO(dateString));
};

/**
 * Get previous N days as date strings
 */
export const getPreviousDays = (numDays: number): string[] => {
  const days: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < numDays; i++) {
    days.push(getDateString(subDays(today, i)));
  }
  
  return days;
};

/**
 * Get next N days as date strings
 */
export const getNextDays = (numDays: number): string[] => {
  const days: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < numDays; i++) {
    days.push(getDateString(addDays(today, i)));
  }
  
  return days;
};

/**
 * Get current timestamp in ISO format
 */
export const getCurrentTimestamp = (): string => {
  return new Date().toISOString();
};

/**
 * Get day of week abbreviation (Mon, Tue, etc.)
 */
export const getDayAbbreviation = (dateString: string): string => {
  return format(parseISO(dateString), 'EEE');
};

/**
 * Get day number (1-31)
 */
export const getDayNumber = (dateString: string): number => {
  return parseISO(dateString).getDate();
};

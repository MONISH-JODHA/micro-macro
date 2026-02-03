// User state management with Zustand

import { create } from 'zustand';
import { UserProfile, AppSettings } from '../types/user.types';
import * as storage from '../services/storage.service';
import { initializeGemini } from '../services/gemini.service';

interface UserState {
  profile: UserProfile | null;
  settings: AppSettings;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  
  // Actions
  loadUser: () => Promise<void>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  updateSettings: (settings: AppSettings) => Promise<void>;
  setGeminiApiKey: (apiKey: string) => Promise<void>;
  clearError: () => void;
}

const defaultSettings: AppSettings = {
  darkMode: false,
  geminiApiKey: '',
  notifications: true,
  reminderTimes: {
    breakfast: '08:00',
    lunch: '12:00',
    dinner: '18:00',
  },
};

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  settings: defaultSettings,
  isLoading: false,
  isInitialized: false,
  error: null,
  
  loadUser: async () => {
    set({ isLoading: true, error: null });
    try {
      const [profile, settings] = await Promise.all([
        storage.getUserProfile(),
        storage.getSettings(),
      ]);
      
      // Initialize Gemini if API key exists
      if (settings.geminiApiKey) {
        initializeGemini(settings.geminiApiKey);
      }
      
      set({
        profile,
        settings,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false, isInitialized: true });
    }
  },
  
  updateProfile: async (profile: UserProfile) => {
    set({ isLoading: true, error: null });
    try {
      await storage.saveUserProfile(profile);
      set({ profile, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  updateSettings: async (settings: AppSettings) => {
    set({ isLoading: true, error: null });
    try {
      await storage.saveSettings(settings);
      
      // Re-initialize Gemini if API key changed
      if (settings.geminiApiKey) {
        initializeGemini(settings.geminiApiKey);
      }
      
      set({ settings, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  
  setGeminiApiKey: async (apiKey: string) => {
    const { settings } = get();
    const newSettings = { ...settings, geminiApiKey: apiKey };
    
    try {
      await storage.saveSettings(newSettings);
      initializeGemini(apiKey);
      set({ settings: newSettings });
    } catch (error: any) {
      set({ error: error.message });
    }
  },
  
  clearError: () => set({ error: null }),
}));

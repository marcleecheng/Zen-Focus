import { DiaryEntry, FocusSession } from '@/types/focus';

// Local storage keys
const DIARY_ENTRIES_KEY = 'zen-focus-diary';
const CURRENT_SESSION_KEY = 'zen-focus-current-session';
const WISDOM_CACHE_KEY = 'zen-focus-wisdom-cache';

export const storage = {
  // Diary entries
  getDiaryEntries: (): DiaryEntry[] => {
    if (typeof window === 'undefined') return [];
    try {
      const entries = localStorage.getItem(DIARY_ENTRIES_KEY);
      return entries ? JSON.parse(entries) : [];
    } catch {
      return [];
    }
  },

  saveDiaryEntry: (entry: DiaryEntry): void => {
    if (typeof window === 'undefined') return;
    try {
      const entries = storage.getDiaryEntries();
      const existingIndex = entries.findIndex(e => e.id === entry.id);
      
      if (existingIndex >= 0) {
        entries[existingIndex] = entry;
      } else {
        entries.push(entry);
      }
      
      localStorage.setItem(DIARY_ENTRIES_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Failed to save diary entry:', error);
    }
  },

  // Current session
  getCurrentSession: (): FocusSession | null => {
    if (typeof window === 'undefined') return null;
    try {
      const session = localStorage.getItem(CURRENT_SESSION_KEY);
      if (!session) return null;
      
      const parsed = JSON.parse(session);
      // Convert date strings back to Date objects
      parsed.startTime = new Date(parsed.startTime);
      if (parsed.completedAt) {
        parsed.completedAt = new Date(parsed.completedAt);
      }
      
      return parsed;
    } catch {
      return null;
    }
  },

  saveCurrentSession: (session: FocusSession): void => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(session));
    } catch (error) {
      console.error('Failed to save current session:', error);
    }
  },

  clearCurrentSession: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CURRENT_SESSION_KEY);
  },

  // Wisdom cache
  getCachedWisdom: (): Record<string, string[]> => {
    if (typeof window === 'undefined') return {};
    try {
      const wisdom = localStorage.getItem(WISDOM_CACHE_KEY);
      return wisdom ? JSON.parse(wisdom) : {};
    } catch {
      return {};
    }
  },

  cacheWisdom: (activityId: string, wisdom: string): void => {
    if (typeof window === 'undefined') return;
    try {
      const cache = storage.getCachedWisdom();
      if (!cache[activityId]) {
        cache[activityId] = [];
      }
      
      // Keep only last 10 wisdom messages per activity
      cache[activityId].unshift(wisdom);
      cache[activityId] = cache[activityId].slice(0, 10);
      
      localStorage.setItem(WISDOM_CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
      console.error('Failed to cache wisdom:', error);
    }
  }
};

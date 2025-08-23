// User Profile & Memory System Types

export interface UserProfile {
  id: string;
  createdAt: Date;
  lastActiveAt: Date;
  isPremium: boolean;
  preferences: UserPreferences;
  analytics: UserAnalytics;
  conversationMemory: ConversationMemory[];
  focusPatterns: FocusPattern[];
  personalityInsights: PersonalityInsights;
}

export interface UserPreferences {
  defaultDuration: number;
  favoriteActivities: string[];
  wisdomStyle: 'motivational' | 'philosophical' | 'practical' | 'adaptive';
  notifications: boolean;
  theme: 'light' | 'dark' | 'auto';
  language: string;
}

export interface UserAnalytics {
  totalSessions: number;
  totalFocusTime: number; // in minutes
  averageSessionLength: number;
  streakCurrent: number;
  streakLongest: number;
  completionRate: number; // percentage
  activityBreakdown: Record<string, number>; // activity -> session count
  weeklyStats: WeeklyStats[];
  monthlyStats: MonthlyStats[];
}

export interface WeeklyStats {
  weekStart: Date;
  sessionsCompleted: number;
  totalMinutes: number;
  averageDaily: number;
}

export interface MonthlyStats {
  month: string; // YYYY-MM
  sessionsCompleted: number;
  totalMinutes: number;
  growthRate: number; // percentage vs previous month
}

// Conversation Memory - For Learning User Patterns
export interface ConversationMemory {
  id: string;
  sessionId: string;
  timestamp: Date;
  activity: string;
  trigger: 'stop_attempt' | 'completed' | 'reflection';
  userInput: string;
  llmResponse: string;
  outcome: 'stayed_focused' | 'stopped_legitimate' | 'stopped_trivial';
  emotionalTone: 'frustrated' | 'calm' | 'motivated' | 'distracted' | 'urgent';
  reasonCategory: 'emergency' | 'physical_need' | 'distraction' | 'boredom' | 'external_pressure';
  tags: string[]; // for ML categorization later
}

// Focus Pattern Analysis
export interface FocusPattern {
  id: string;
  date: Date;
  activity: string;
  duration: number;
  timeOfDay: string; // "morning", "afternoon", "evening", "night"
  dayOfWeek: number; // 0-6
  completed: boolean;
  interruptions: number;
  commonExcuses: string[]; // most frequent stop reasons for this activity
  successFactors: string[]; // conditions that led to completion
}

// AI Personality Insights (Premium Feature)
export interface PersonalityInsights {
  lastAnalyzed: Date;
  focusPersonality: 'deep_worker' | 'burst_worker' | 'social_worker' | 'night_owl' | 'early_bird';
  motivationTriggers: string[]; // what phrases/approaches work best
  weaknessTriggers: string[]; // what excuses they use most
  optimalTimes: string[]; // best focus times
  challengeAreas: string[]; // activities they struggle with
  strengths: string[]; // what they're naturally good at
  coachingStyle: 'gentle' | 'firm' | 'socratic' | 'encouraging'; // AI should adapt to this
  growthMetrics: {
    resilienceScore: number; // 0-100, how well they handle interruptions
    consistencyScore: number; // 0-100, how regular their practice is
    challengeAcceptance: number; // 0-100, how they respond to difficult questions
  };
}

// Session-specific memory
export interface SessionContext {
  currentStreak: number;
  recentActivities: string[]; // last 5 activities
  todaysSessions: number;
  currentMood: 'energetic' | 'tired' | 'focused' | 'distracted' | 'stressed';
  environmentNotes: string[]; // user-reported context
}

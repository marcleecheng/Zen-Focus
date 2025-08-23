// User Memory & Profile Management System
import { 
  UserProfile, 
  ConversationMemory, 
  FocusPattern, 
  PersonalityInsights,
  UserAnalytics,
  SessionContext 
} from '@/types/user';

// Local Storage Keys
const USER_PROFILE_KEY = 'zen-focus-user-profile';
const CONVERSATION_MEMORY_KEY = 'zen-focus-conversations';
const FOCUS_PATTERNS_KEY = 'zen-focus-patterns';
const SESSION_CONTEXT_KEY = 'zen-focus-session-context';

export class UserMemorySystem {
  
  // Initialize user profile
  static initializeUser(): UserProfile {
    const existingProfile = this.getUserProfile();
    if (existingProfile) return existingProfile;

    const newProfile: UserProfile = {
      id: Date.now().toString(),
      createdAt: new Date(),
      lastActiveAt: new Date(),
      isPremium: false,
      preferences: {
        defaultDuration: 25,
        favoriteActivities: [],
        wisdomStyle: 'adaptive',
        notifications: true,
        theme: 'light',
        language: 'en'
      },
      analytics: {
        totalSessions: 0,
        totalFocusTime: 0,
        averageSessionLength: 0,
        streakCurrent: 0,
        streakLongest: 0,
        completionRate: 0,
        activityBreakdown: {},
        weeklyStats: [],
        monthlyStats: []
      },
      conversationMemory: [],
      focusPatterns: [],
      personalityInsights: {
        lastAnalyzed: new Date(),
        focusPersonality: 'deep_worker',
        motivationTriggers: [],
        weaknessTriggers: [],
        optimalTimes: [],
        challengeAreas: [],
        strengths: [],
        coachingStyle: 'gentle',
        growthMetrics: {
          resilienceScore: 50,
          consistencyScore: 50,
          challengeAcceptance: 50
        }
      }
    };

    this.saveUserProfile(newProfile);
    return newProfile;
  }

  // Get user profile
  static getUserProfile(): UserProfile | null {
    if (typeof window === 'undefined') return null;
    try {
      const profile = localStorage.getItem(USER_PROFILE_KEY);
      if (!profile) return null;
      
      const parsed = JSON.parse(profile);
      // Convert date strings back to Date objects
      parsed.createdAt = new Date(parsed.createdAt);
      parsed.lastActiveAt = new Date(parsed.lastActiveAt);
      parsed.personalityInsights.lastAnalyzed = new Date(parsed.personalityInsights.lastAnalyzed);
      
      return parsed;
    } catch {
      return null;
    }
  }

  // Save user profile
  static saveUserProfile(profile: UserProfile): void {
    if (typeof window === 'undefined') return;
    profile.lastActiveAt = new Date();
    try {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save user profile:', error);
    }
  }

  // Record conversation for learning
  static recordConversation(memory: Omit<ConversationMemory, 'id' | 'timestamp'>): void {
    if (typeof window === 'undefined') return;
    
    const conversation: ConversationMemory = {
      ...memory,
      id: Date.now().toString(),
      timestamp: new Date()
    };

    try {
      const conversations = this.getConversationMemory();
      conversations.push(conversation);
      
      // Keep only last 100 conversations locally (rest can go to backend later)
      const recentConversations = conversations.slice(-100);
      localStorage.setItem(CONVERSATION_MEMORY_KEY, JSON.stringify(recentConversations));

      // Update user profile with conversation
      const profile = this.getUserProfile();
      if (profile) {
        profile.conversationMemory = recentConversations;
        this.saveUserProfile(profile);
      }
    } catch (error) {
      console.error('Failed to record conversation:', error);
    }
  }

  // Get conversation memory
  static getConversationMemory(): ConversationMemory[] {
    if (typeof window === 'undefined') return [];
    try {
      const conversations = localStorage.getItem(CONVERSATION_MEMORY_KEY);
      if (!conversations) return [];
      
      const parsed = JSON.parse(conversations);
      return parsed.map((conv: any) => ({
        ...conv,
        timestamp: new Date(conv.timestamp)
      }));
    } catch {
      return [];
    }
  }

  // Record focus pattern
  static recordFocusPattern(pattern: Omit<FocusPattern, 'id'>): void {
    if (typeof window === 'undefined') return;
    
    const focusPattern: FocusPattern = {
      ...pattern,
      id: Date.now().toString()
    };

    try {
      const patterns = this.getFocusPatterns();
      patterns.push(focusPattern);
      
      // Keep only last 50 patterns locally
      const recentPatterns = patterns.slice(-50);
      localStorage.setItem(FOCUS_PATTERNS_KEY, JSON.stringify(recentPatterns));

      // Update analytics
      this.updateAnalytics(focusPattern);
    } catch (error) {
      console.error('Failed to record focus pattern:', error);
    }
  }

  // Get focus patterns
  static getFocusPatterns(): FocusPattern[] {
    if (typeof window === 'undefined') return [];
    try {
      const patterns = localStorage.getItem(FOCUS_PATTERNS_KEY);
      if (!patterns) return [];
      
      const parsed = JSON.parse(patterns);
      return parsed.map((pattern: any) => ({
        ...pattern,
        date: new Date(pattern.date)
      }));
    } catch {
      return [];
    }
  }

  // Update user analytics
  static updateAnalytics(focusPattern: FocusPattern): void {
    const profile = this.getUserProfile();
    if (!profile) return;

    const analytics = profile.analytics;
    
    // Update basic stats
    analytics.totalSessions += 1;
    if (focusPattern.completed) {
      analytics.totalFocusTime += focusPattern.duration;
    }
    analytics.averageSessionLength = analytics.totalFocusTime / analytics.totalSessions;
    
    // Update activity breakdown
    analytics.activityBreakdown[focusPattern.activity] = 
      (analytics.activityBreakdown[focusPattern.activity] || 0) + 1;
    
    // Calculate completion rate
    const recentPatterns = this.getFocusPatterns().slice(-20); // Last 20 sessions
    const completedRecent = recentPatterns.filter(p => p.completed).length;
    analytics.completionRate = recentPatterns.length > 0 
      ? (completedRecent / recentPatterns.length) * 100 
      : 0;
    
    // Update streaks
    if (focusPattern.completed) {
      analytics.streakCurrent += 1;
      analytics.streakLongest = Math.max(analytics.streakLongest, analytics.streakCurrent);
    } else {
      analytics.streakCurrent = 0;
    }

    this.saveUserProfile(profile);
  }

  // Analyze user patterns (Premium feature preparation)
  static analyzeUserPatterns(): PersonalityInsights | null {
    const profile = this.getUserProfile();
    if (!profile || !profile.isPremium) return null;

    const conversations = this.getConversationMemory();
    const patterns = this.getFocusPatterns();
    
    // This is where ML analysis would happen
    // For now, return basic insights based on patterns
    
    const insights: PersonalityInsights = {
      ...profile.personalityInsights,
      lastAnalyzed: new Date(),
      
      // Analyze most common stop reasons
      weaknessTriggers: this.extractCommonReasons(conversations, 'stopped_trivial'),
      
      // Analyze successful completion factors
      motivationTriggers: this.extractSuccessFactors(patterns),
      
      // Determine optimal focus times
      optimalTimes: this.findOptimalTimes(patterns),
      
      // Activities they struggle with
      challengeAreas: this.findChallengingActivities(patterns),
      
      // Calculate growth metrics
      growthMetrics: {
        resilienceScore: this.calculateResilienceScore(conversations),
        consistencyScore: this.calculateConsistencyScore(patterns),
        challengeAcceptance: this.calculateChallengeAcceptance(conversations)
      }
    };

    return insights;
  }

  // Helper methods for analysis
  private static extractCommonReasons(conversations: ConversationMemory[], outcome: string): string[] {
    return conversations
      .filter(conv => conv.outcome === outcome)
      .map(conv => conv.reasonCategory)
      .reduce((acc, reason) => {
        acc[reason] = (acc[reason] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
      .toString()
      .split(',');
  }

  private static extractSuccessFactors(patterns: FocusPattern[]): string[] {
    const successful = patterns.filter(p => p.completed);
    // Analyze patterns in successful sessions
    return ['morning_sessions', 'shorter_durations', 'reading_activity'];
  }

  private static findOptimalTimes(patterns: FocusPattern[]): string[] {
    const timeSuccess = patterns.reduce((acc, pattern) => {
      if (pattern.completed) {
        acc[pattern.timeOfDay] = (acc[pattern.timeOfDay] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(timeSuccess)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 2)
      .map(([time]) => time);
  }

  private static findChallengingActivities(patterns: FocusPattern[]): string[] {
    const activitySuccess = patterns.reduce((acc, pattern) => {
      if (!acc[pattern.activity]) acc[pattern.activity] = { total: 0, completed: 0 };
      acc[pattern.activity].total += 1;
      if (pattern.completed) acc[pattern.activity].completed += 1;
      return acc;
    }, {} as Record<string, { total: number; completed: number }>);

    return Object.entries(activitySuccess)
      .map(([activity, stats]) => ({
        activity,
        rate: stats.completed / stats.total
      }))
      .filter(item => item.rate < 0.5)
      .map(item => item.activity);
  }

  private static calculateResilienceScore(conversations: ConversationMemory[]): number {
    const totalInterruptions = conversations.length;
    const stayedFocused = conversations.filter(c => c.outcome === 'stayed_focused').length;
    return totalInterruptions > 0 ? (stayedFocused / totalInterruptions) * 100 : 50;
  }

  private static calculateConsistencyScore(patterns: FocusPattern[]): number {
    // Calculate based on regularity of sessions
    const last7Days = patterns.filter(p => 
      (new Date().getTime() - p.date.getTime()) / (1000 * 60 * 60 * 24) <= 7
    );
    return Math.min((last7Days.length / 7) * 100, 100);
  }

  private static calculateChallengeAcceptance(conversations: ConversationMemory[]): number {
    const challenged = conversations.filter(c => 
      c.llmResponse.includes('?') && c.outcome === 'stayed_focused'
    ).length;
    const totalChallenges = conversations.filter(c => c.llmResponse.includes('?')).length;
    return totalChallenges > 0 ? (challenged / totalChallenges) * 100 : 50;
  }

  // Export data for premium backup/sync
  static exportUserData(): string {
    const profile = this.getUserProfile();
    const conversations = this.getConversationMemory();
    const patterns = this.getFocusPatterns();
    
    return JSON.stringify({
      profile,
      conversations,
      patterns,
      exportedAt: new Date()
    });
  }

  // Clear all data (for testing or account deletion)
  static clearAllData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(USER_PROFILE_KEY);
    localStorage.removeItem(CONVERSATION_MEMORY_KEY);
    localStorage.removeItem(FOCUS_PATTERNS_KEY);
    localStorage.removeItem(SESSION_CONTEXT_KEY);
  }
}

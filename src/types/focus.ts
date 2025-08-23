export interface FocusActivity {
  id: string;
  name: string;
  duration: number; // in minutes
  wisdomStyle: 'motivational' | 'philosophical' | 'practical';
  description: string;
}

export interface FocusSession {
  id: string;
  activity: FocusActivity;
  startTime: Date;
  duration: number;
  isActive: boolean;
  progress: number; // 0-100%
  currentWisdom: string;
  isComplete: boolean;
  completedAt?: Date;
}

export interface DiaryEntry {
  id: string;
  date: Date;
  activity: string;
  duration: number;
  wisdomReceived: string;
  personalReflection?: string;
  completed: boolean;
}

export interface WisdomMessage {
  text: string;
  style: 'motivational' | 'philosophical' | 'practical';
  activity: string;
}

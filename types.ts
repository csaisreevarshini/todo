
export enum HabitStatus {
  COMPLETED = 'completed',
  PENDING = 'pending',
  MISSED = 'missed'
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  status: HabitStatus;
  streak: number;
  lastUpdated: string;
}

export interface AIInsight {
  advice: string;
  suggestions: string[];
  motivationalQuote: string;
}

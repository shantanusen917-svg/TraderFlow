
export type Emotion = 'Happy' | 'Neutral' | 'Stressed' | 'Angry' | 'Disciplined';

export interface SessionData {
  profit: number;
  loss: number;
  tradesWon: number;
  tradesLost: number;
  emotion: Emotion;
  notes: string;
}

export interface DayEntry {
  id: string;
  date: string;
  target: number;
  sessions: {
    morning: SessionData;
    afternoon: SessionData;
    night: SessionData;
  };
}

export interface SessionTimes {
  morning: string;
  afternoon: string;
  night: string;
}

export interface AppSettings {
  dailyTarget: number;
  sessionTimes: SessionTimes;
  demoMode: boolean;
  capital: number;
  currency: string;
}

export type View = 'dashboard' | 'daily' | 'history' | 'settings';

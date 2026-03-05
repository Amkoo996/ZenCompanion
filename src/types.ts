export interface MoodLog {
  id: number;
  mood: string;
  score: number;
  note: string;
  created_at: string;
}

export interface UserProfile {
  name: string;
  language: 'bs' | 'sr' | 'en';
  theme: 'dark' | 'light';
}

export interface Exercise {
  id: string;
  title: string;
  duration: string;
  type: 'breathing' | 'meditation' | 'journal' | 'movement';
  description: string;
  icon: string;
}

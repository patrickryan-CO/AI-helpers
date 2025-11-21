export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  LESSON = 'LESSON',
  CHAT_SHERPA = 'CHAT_SHERPA', // Gemini 3 Pro Chat
  LIVE_DOJO = 'LIVE_DOJO', // Live API Voice
  IMAGE_STUDIO = 'IMAGE_STUDIO', // Flash Image Editing
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  duration: string;
  xp: number;
  content: string;
  completed: boolean;
  locked: boolean;
  category: 'gemini' | 'notebooklm' | 'multimodal';
}

export interface UserProgress {
  xp: number;
  level: number;
  completedLessonIds: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

import { Lesson } from './types';

export const LEVELS = [
  { minXp: 0, title: 'Novice Explorer' },
  { minXp: 100, title: 'Base Camp Hiker' },
  { minXp: 300, title: 'Alpine Guide' },
  { minXp: 600, title: 'Summit Master' },
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'l1',
    title: 'Welcome to the Climb',
    description: 'Understand the basics of Generative AI and the Gemini ecosystem.',
    duration: '1 min',
    xp: 20,
    content: `
      ### Welcome, Traveler!
      
      You are about to embark on a journey to master Google's most powerful AI tools.
      
      **What is Gemini?**
      Gemini is Google's family of multimodal AI models. "Multimodal" means it can understand text, images, audio, and video seamlessly.
      
      **The Models:**
      - **Gemini Pro:** The best balance for complex reasoning.
      - **Gemini Flash:** Optimized for speed and efficiency.
      - **Gemini Nano:** Built for on-device tasks.
      
      Complete this lesson to earn your first badge!
    `,
    completed: false,
    locked: false,
    category: 'gemini'
  },
  {
    id: 'l2',
    title: 'NotebookLM Essentials',
    description: 'Learn how to turn your documents into experts.',
    duration: '2 min',
    xp: 30,
    content: `
      ### Your Personal Research Assistant
      
      NotebookLM is grounded in *your* data. Unlike a general chatbot, it prioritizes the documents you upload.
      
      **Key Features:**
      1. **Source Guide:** Upload PDFs, Text files, or Copy/Paste text.
      2. **Audio Overview:** Generate a podcast-style conversation between two AI hosts discussing your material.
      3. **Citations:** Every answer includes a citation linking back to the specific part of your source.
      
      It's perfect for students, researchers, and anyone drowning in documentation.
    `,
    completed: false,
    locked: false, // Usually locked, open for demo
    category: 'notebooklm'
  },
  {
    id: 'l3',
    title: 'Speaking with Gemini',
    description: 'Introduction to the Live API capabilities.',
    duration: '1 min',
    xp: 25,
    content: `
      ### The Power of Voice
      
      The Gemini Live API enables real-time, low-latency voice conversations. It's not just speech-to-text; it's a fluid conversation.
      
      **Try the Live Dojo:**
      Head to the "Live Dojo" tab in this app. You can speak to Gemini 2.5 natively. It can be interrupted, it laughs, and it understands nuance.
      
      **Pro Tip:** Try asking it to tell a joke or roleplay a job interview!
    `,
    completed: false,
    locked: true,
    category: 'gemini'
  },
  {
    id: 'l4',
    title: 'Visual creativity',
    description: 'Editing images with natural language.',
    duration: '2 min',
    xp: 40,
    content: `
      ### Editing Reality
      
      Gemini 2.5 Flash Image capabilities allow for advanced image understanding and generation.
      
      **What you can do:**
      - Describe changes: "Add a hat", "Make it sunset".
      - Analyze scenes: "What type of plant is this?".
      
      Visit the **Image Studio** tab to try editing photos yourself!
    `,
    completed: false,
    locked: true,
    category: 'multimodal'
  }
];

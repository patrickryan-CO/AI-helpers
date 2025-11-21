import React, { useState, useEffect } from 'react';
import { ViewState, Lesson, UserProgress } from './types';
import { INITIAL_LESSONS } from './constants';
import Dashboard from './components/Dashboard';
import LessonView from './components/LessonView';
import Navigation from './components/Navigation';
import SherpaChat from './components/SherpaChat';
import ImageDojo from './components/ImageDojo';
import LiveDojo from './components/LiveDojo';
import { Compass } from 'lucide-react';

function App() {
  const [view, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  
  // Persisted state simulation (in reality use localStorage)
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [progress, setProgress] = useState<UserProgress>({
    xp: 0,
    level: 1,
    completedLessonIds: []
  });

  const handleSelectLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setView(ViewState.LESSON);
  };

  const handleLessonComplete = (lessonId: string, xpReward: number) => {
    // Update progress
    const newXp = progress.xp + xpReward;
    const newCompletedIds = [...progress.completedLessonIds, lessonId];
    
    setProgress({
      ...progress,
      xp: newXp,
      completedLessonIds: newCompletedIds
    });

    // Update lessons state (unlock next lesson logic is simplified here)
    const updatedLessons = lessons.map((l, index) => {
      if (l.id === lessonId) {
        return { ...l, completed: true };
      }
      // Simple unlock logic: if previous is completed, unlock this one
      // In a real app, use a dependency graph
      const prevLesson = lessons[index - 1];
      if (prevLesson && prevLesson.id === lessonId && index + 1 < lessons.length) {
         // This logic needs to run on the whole array, 
         // easier to just unlock the next one in the list for this demo
      }
      return l;
    });

    // Unlock next logic
    const lessonIndex = lessons.findIndex(l => l.id === lessonId);
    if (lessonIndex !== -1 && lessonIndex + 1 < lessons.length) {
        updatedLessons[lessonIndex + 1].locked = false;
    }

    setLessons(updatedLessons);
    setActiveLesson(null); // Close lesson view
    setView(ViewState.DASHBOARD);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 h-16 flex items-center px-4 shadow-sm justify-between">
        <div className="flex items-center gap-2 text-slate-800">
          <div className="bg-blue-600 text-white p-1.5 rounded-lg">
            <Compass size={20} />
          </div>
          <h1 className="font-bold text-lg tracking-tight">AI Sherpa</h1>
        </div>
        <div className="text-xs font-bold bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200">
          {progress.xp} XP
        </div>
      </header>

      {/* Main Content Area */}
      <main className="w-full">
        {view === ViewState.DASHBOARD && (
          <Dashboard 
            lessons={lessons} 
            progress={progress} 
            onSelectLesson={handleSelectLesson} 
          />
        )}

        {view === ViewState.LESSON && activeLesson && (
          <LessonView 
            lesson={activeLesson} 
            onBack={() => setView(ViewState.DASHBOARD)}
            onComplete={handleLessonComplete}
          />
        )}

        {view === ViewState.CHAT_SHERPA && <SherpaChat />}
        
        {view === ViewState.IMAGE_STUDIO && <ImageDojo />}
        
        {view === ViewState.LIVE_DOJO && <LiveDojo />}
      </main>

      {/* Bottom Navigation */}
      {view !== ViewState.LESSON && (
        <Navigation currentView={view} onChangeView={setView} />
      )}
    </div>
  );
}

export default App;
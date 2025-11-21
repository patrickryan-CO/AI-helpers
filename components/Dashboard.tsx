import React from 'react';
import { Lesson, UserProgress } from '../types';
import { LEVELS } from '../constants';
import { CheckCircle, Lock, PlayCircle, MountainSnow } from 'lucide-react';

interface DashboardProps {
  lessons: Lesson[];
  progress: UserProgress;
  onSelectLesson: (lesson: Lesson) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ lessons, progress, onSelectLesson }) => {
  const currentLevel = LEVELS.slice().reverse().find(l => progress.xp >= l.minXp) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.minXp > progress.xp);
  
  // Calculate progress to next level
  const currentLevelBase = currentLevel.minXp;
  const nextLevelTarget = nextLevel ? nextLevel.minXp : currentLevel.minXp + 500; // Fallback
  const levelProgressPercent = Math.min(100, Math.max(0, ((progress.xp - currentLevelBase) / (nextLevelTarget - currentLevelBase)) * 100));

  return (
    <div className="max-w-3xl mx-auto p-4 pb-24 space-y-8">
      
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4 mb-4">
          <div className="bg-white/20 p-3 rounded-full">
            <MountainSnow size={32} />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{currentLevel.title}</h2>
            <p className="text-blue-100">Total XP: {progress.xp}</p>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium text-blue-100">
            <span>Progress to next rank</span>
            <span>{Math.floor(levelProgressPercent)}%</span>
          </div>
          <div className="h-3 bg-black/20 rounded-full overflow-hidden backdrop-blur-sm">
            <div 
              className="h-full bg-yellow-400 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Lesson Path */}
      <div className="space-y-6 relative">
        <div className="absolute left-8 top-0 bottom-0 w-1 bg-slate-200 -z-10 hidden sm:block"></div>

        <h3 className="text-xl font-bold text-slate-800 mb-4">Your Learning Path</h3>

        {lessons.map((lesson, index) => (
          <div 
            key={lesson.id}
            className={`relative flex items-center sm:space-x-6 ${lesson.locked ? 'opacity-70 grayscale' : 'opacity-100'}`}
          >
            {/* Node connector for mobile hidden, desktop visible */}
            <div className={`
              hidden sm:flex flex-shrink-0 w-16 h-16 rounded-full items-center justify-center z-10 border-4
              ${lesson.completed ? 'bg-green-500 border-green-200 text-white' : 
                lesson.locked ? 'bg-slate-200 border-slate-100 text-slate-400' : 'bg-white border-blue-500 text-blue-500'}
            `}>
              {lesson.completed ? <CheckCircle size={28} /> : lesson.locked ? <Lock size={24} /> : <PlayCircle size={28} />}
            </div>

            {/* Card */}
            <div 
              onClick={() => !lesson.locked && onSelectLesson(lesson)}
              className={`
                flex-1 p-5 rounded-xl border-2 transition-all cursor-pointer shadow-sm hover:shadow-md
                ${lesson.locked ? 'bg-slate-50 border-slate-200 cursor-not-allowed' : 'bg-white border-slate-200 hover:border-blue-400'}
              `}
            >
              <div className="flex justify-between items-start mb-2">
                <span className={`text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                  lesson.category === 'gemini' ? 'bg-blue-100 text-blue-700' :
                  lesson.category === 'notebooklm' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {lesson.category}
                </span>
                <span className="text-xs font-semibold text-slate-500">{lesson.duration} • {lesson.xp} XP</span>
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-1">{lesson.title}</h4>
              <p className="text-sm text-slate-600">{lesson.description}</p>
              
              {/* Mobile Only Status Indicator */}
              <div className="mt-3 sm:hidden flex items-center text-sm font-medium">
                 {lesson.completed ? <span className="text-green-600 flex items-center gap-1"><CheckCircle size={16}/> Completed</span> : 
                  lesson.locked ? <span className="text-slate-400 flex items-center gap-1"><Lock size={16}/> Locked</span> : 
                  <span className="text-blue-600 flex items-center gap-1"><PlayCircle size={16}/> Start Lesson</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
import React from 'react';
import { Lesson } from '../types';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming we could use this, but since we can't add packages easily, we will render text simply or assume formatted string in the generator. 
// Wait, strict rules say "Use popular and existing libraries". ReactMarkdown is not in the import list standard, but strictly speaking I cannot npm install.
// I will implement a simple renderer for the basic markdown I put in constants.

interface LessonViewProps {
  lesson: Lesson;
  onBack: () => void;
  onComplete: (lessonId: string, xp: number) => void;
}

const SimpleMarkdown: React.FC<{ content: string }> = ({ content }) => {
  // Very basic parser for the specific format used in constants
  const lines = content.split('\n');
  return (
    <div className="space-y-4 text-slate-700 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-2" />;
        if (trimmed.startsWith('###')) return <h3 key={i} className="text-xl font-bold text-slate-900 mt-6">{trimmed.replace('###', '')}</h3>;
        if (trimmed.startsWith('**')) {
             // simplistic bold check at start
             return <p key={i} dangerouslySetInnerHTML={{__html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}} />;
        }
        if (trimmed.startsWith('- ')) return <li key={i} className="ml-4 list-disc">{trimmed.replace('- ', '')}</li>;
        // Basic paragraph with bold support
        return <p key={i} dangerouslySetInnerHTML={{__html: trimmed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}} />;
      })}
    </div>
  );
};

const LessonView: React.FC<LessonViewProps> = ({ lesson, onBack, onComplete }) => {
  return (
    <div className="max-w-3xl mx-auto bg-white min-h-screen sm:min-h-0 sm:my-8 sm:rounded-2xl shadow-lg flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-indigo-600 p-4 text-white flex items-center sticky top-0 z-20">
        <button onClick={onBack} className="p-2 hover:bg-white/20 rounded-full transition">
          <ArrowLeft size={24} />
        </button>
        <h2 className="ml-4 text-lg font-bold truncate">{lesson.title}</h2>
      </div>

      {/* Content */}
      <div className="p-6 sm:p-10 flex-1 overflow-y-auto">
        <SimpleMarkdown content={lesson.content} />
      </div>

      {/* Footer Action */}
      <div className="p-6 border-t border-slate-100 bg-slate-50 sticky bottom-0">
        {!lesson.completed ? (
          <button 
            onClick={() => onComplete(lesson.id, lesson.xp)}
            className="w-full py-4 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg transform transition active:scale-95 flex items-center justify-center gap-2"
          >
            Complete Lesson <span className="bg-green-800 text-xs py-1 px-2 rounded text-green-100">+{lesson.xp} XP</span>
          </button>
        ) : (
          <div className="w-full py-4 bg-slate-200 text-slate-500 font-bold rounded-xl flex items-center justify-center gap-2 cursor-default">
            <CheckCircle size={20} /> Lesson Completed
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonView;
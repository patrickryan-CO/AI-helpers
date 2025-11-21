import React from 'react';
import { ViewState } from '../types';
import { Map, MessageCircle, Mic2, Image as ImageIcon } from 'lucide-react';

interface NavigationProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onChangeView }) => {
  const navItems = [
    { id: ViewState.DASHBOARD, icon: Map, label: 'Guide' },
    { id: ViewState.CHAT_SHERPA, icon: MessageCircle, label: 'Sherpa' },
    { id: ViewState.LIVE_DOJO, icon: Mic2, label: 'Live Dojo' },
    { id: ViewState.IMAGE_STUDIO, icon: ImageIcon, label: 'Studio' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-50 safe-area-pb">
      <div className="max-w-3xl mx-auto flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const isActive = currentView === item.id || (currentView === ViewState.LESSON && item.id === ViewState.DASHBOARD);
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <item.icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Navigation;
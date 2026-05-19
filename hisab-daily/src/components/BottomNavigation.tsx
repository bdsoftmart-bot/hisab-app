import React from 'react';
import { Wallet, CheckSquare, Calendar } from 'lucide-react';
import { TabType } from '../types';

interface BottomNavigationProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  pendingNotesCount: number;
}

export default function BottomNavigation({
  activeTab,
  setActiveTab,
  pendingNotesCount,
}: BottomNavigationProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 backdrop-blur-md border-t border-white/[0.06] py-2 px-6">
      <div className="max-w-md mx-auto flex justify-around items-center">
        
        {/* Hisab Tab Indicator */}
        <button
          id="tabHisabBtn"
          onClick={() => setActiveTab('hisab')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition duration-150 relative ${
            activeTab === 'hisab'
              ? 'text-teal-400 font-bold'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {activeTab === 'hisab' && (
            <span className="absolute inset-0 bg-teal-500/5 rounded-xl border border-teal-500/10 -z-10" />
          )}
          <Wallet className={`w-5.5 h-5.5 mb-1 transition duration-150 ${activeTab === 'hisab' ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] tracking-wide">Hisab Ledger</span>
        </button>

        {/* Kaj Notes Tab Indicator */}
        <button
          id="tabNotesBtn"
          onClick={() => setActiveTab('notes')}
          className={`flex flex-col items-center justify-center py-1 px-4 rounded-xl transition duration-150 relative ${
            activeTab === 'notes'
              ? 'text-teal-400 font-bold'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {activeTab === 'notes' && (
            <span className="absolute inset-0 bg-teal-500/5 rounded-xl border border-teal-500/10 -z-10" />
          )}
          <div className="relative">
            <CheckSquare className={`w-5.5 h-5.5 mb-1 transition duration-150 ${activeTab === 'notes' ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
            
            {pendingNotesCount > 0 && (
              <span 
                id="pendingNotesBadge" 
                className="absolute -top-1 -right-2 bg-gradient-to-r from-teal-500 to-indigo-500 text-slate-950 text-[9px] font-black h-4 w-4 rounded-full flex items-center justify-center border border-slate-950 shadow-md font-mono animate-pulse"
              >
                {pendingNotesCount}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-wide">Kaj Notes</span>
        </button>

      </div>
    </div>
  );
}

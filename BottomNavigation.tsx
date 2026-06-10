import React from 'react';
import { Wallet, CheckSquare, BarChart2 } from 'lucide-react';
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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-white/[0.08] py-2 px-4 shadow-xl">
      <div className="max-w-md mx-auto flex justify-around items-center">
        
        {/* Hisab Tab Indicator */}
        <button
          id="tabHisabBtn"
          onClick={() => setActiveTab('hisab')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-150 relative ${
            activeTab === 'hisab'
              ? 'text-teal-400 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {activeTab === 'hisab' && (
            <span className="absolute inset-x-2 inset-y-0.5 bg-teal-500/5 rounded-xl border border-teal-500/10 -z-10" />
          )}
          <Wallet className={`w-5 h-5 mb-1 transition duration-150 ${activeTab === 'hisab' ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] tracking-wide">Hisab Ledger</span>
        </button>

        {/* Stats & Insights Tab Indicator */}
        <button
          id="tabStatsBtn"
          onClick={() => setActiveTab('stats')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-150 relative ${
            activeTab === 'stats'
              ? 'text-teal-400 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {activeTab === 'stats' && (
            <span className="absolute inset-x-2 inset-y-0.5 bg-teal-500/5 rounded-xl border border-teal-500/10 -z-10" />
          )}
          <BarChart2 className={`w-5 h-5 mb-1 transition duration-150 ${activeTab === 'stats' ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
          <span className="text-[10px] tracking-wide">Month & Stats</span>
        </button>

        {/* Kaj Notes Tab Indicator */}
        <button
          id="tabNotesBtn"
          onClick={() => setActiveTab('notes')}
          className={`flex-1 flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-150 relative ${
            activeTab === 'notes'
              ? 'text-teal-400 font-bold scale-105'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {activeTab === 'notes' && (
            <span className="absolute inset-x-2 inset-y-0.5 bg-teal-500/5 rounded-xl border border-teal-500/10 -z-10" />
          )}
          <div className="relative">
            <CheckSquare className={`w-5 h-5 mb-1 transition duration-150 ${activeTab === 'notes' ? 'stroke-[2.2px]' : 'stroke-[1.8px]'}`} />
            
            {pendingNotesCount > 0 && (
              <span 
                id="pendingNotesBadge" 
                className="absolute -top-1.5 -right-2 bg-gradient-to-r from-teal-400 to-indigo-500 text-slate-950 text-[9px] font-black h-4 w-4 rounded-full flex items-center justify-center border border-slate-950 shadow-md font-mono"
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

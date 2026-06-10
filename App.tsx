import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, CheckSquare, Sparkles, Filter, Info, Trash2 } from 'lucide-react';

import { Transaction, KajNote, UserProfile, TabType } from './types';
import UserProfileHeader from './components/UserProfileHeader';
import HisabSection from './components/HisabSection';
import StatsSection from './components/StatsSection';
import NotesSection from './components/NotesSection';
import BottomNavigation from './components/BottomNavigation';

// Key bindings for LocalStorage
const LOCAL_STORAGE_KEYS = {
  PROFILE: 'hisab_daily_profile',
  TRANSACTIONS: 'hisab_daily_transactions',
  NOTES: 'hisab_daily_notes',
};

// Beautiful initial onboarding sets to avoid cold empty states
const DEFAULT_PROFILE: UserProfile = {
  name: 'Sagor Ahmed',
  currencySymbol: '৳',
};

const INITIAL_TRANSACTIONS = (): Transaction[] => {
  const local = localStorage.getItem(LOCAL_STORAGE_KEYS.TRANSACTIONS);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      // safe fallback
    }
  }
  
  // Default raw dates for instant onboarding stats
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  
  const todayYMD = today.toISOString().split('T')[0];
  const yesterdayYMD = yesterday.toISOString().split('T')[0];
  
  return [
    {
      id: 'tx-1',
      title: 'Received Tuition Salary',
      amount: 12000,
      type: 'income',
      category: 'Salary',
      date: 'Today',
      time: '10:15 AM',
      rawDate: todayYMD,
    },
    {
      id: 'tx-2',
      title: 'Grocery Superstore Supermarket',
      amount: 1450,
      type: 'expense',
      category: 'Food',
      date: 'Today',
      time: '07:22 PM',
      rawDate: todayYMD,
    },
    {
      id: 'tx-3',
      title: 'Broadband Internet / WiFi Bill',
      amount: 800,
      type: 'expense',
      category: 'Bills',
      date: 'Yesterday',
      time: '12:40 PM',
      rawDate: yesterdayYMD,
    },
  ];
};

const INITIAL_NOTES = (): KajNote[] => {
  const local = localStorage.getItem(LOCAL_STORAGE_KEYS.NOTES);
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      // safe fallback
    }
  }
  return [
    {
      id: 'task-1',
      text: 'Click on my avatar / profile name at the top to change it anytime.',
      completed: false,
      createdAt: '08:00 AM',
      priority: 'high',
    },
    {
      id: 'task-2',
      text: 'Export JSON secure backups to never lose offline ledger logs.',
      completed: false,
      createdAt: '09:30 AM',
      priority: 'medium',
    },
    {
      id: 'task-3',
      text: 'Checked out the premium Month & Stats visual tab!',
      completed: true,
      createdAt: '10:00 AM',
      priority: 'low',
    },
  ];
};

export default function App() {
  // 1. Core Profile Setup & Initialization
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.PROFILE);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // safe fallback
      }
    }
    return DEFAULT_PROFILE;
  });

  // 2. Transaction Setup & Initialization
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);

  // 3. Notes Setup & Initialization
  const [notes, setNotes] = useState<KajNote[]>(INITIAL_NOTES);

  // 4. View State
  const [activeTab, setActiveTab] = useState<TabType>('hisab');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state variables back to LocalStorage triggered on update
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.NOTES, JSON.stringify(notes));
  }, [notes]);

  // Toast alert system
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  // Profile modifier
  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setProfile(updatedProfile);
    triggerToast('Preferences synchronized successfully!');
  };

  // Transaction Ledger Modifiers (Accepts rawDate from child custom-forms)
  const handleAddTransaction = (newTx: { title: string; amount: number; type: 'income' | 'expense'; category: string; rawDate: string }) => {
    const rawDateObj = new Date(newTx.rawDate);
    const formattedDate = rawDateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const transaction: Transaction = {
      ...newTx,
      id: `tx-${Date.now()}`,
      date: formattedDate,
      time: formattedTime,
    };

    setTransactions((prev) => [transaction, ...prev]);
    triggerToast(`Added ${newTx.type === 'income' ? 'Income' : 'Expense'}: ${newTx.title}`);
  };

  const handleDeleteTransaction = (id: string) => {
    const itemToDelete = transactions.find((t) => t.id === id);
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    if (itemToDelete) {
      triggerToast(`Removed: ${itemToDelete.title}`);
    }
  };

  // Daily Notes/Kaj Modifiers
  const handleAddNote = (text: string, priority: 'low' | 'medium' | 'high') => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    const newNote: KajNote = {
      id: `task-${Date.now()}`,
      text,
      completed: false,
      createdAt: formattedTime,
      priority,
    };

    setNotes((prev) => [newNote, ...prev]);
    triggerToast('Kaj task listed successfully!');
  };

  const handleToggleNote = (id: string) => {
    let completedState = false;
    setNotes((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          completedState = !n.completed;
          return { ...n, completed: !n.completed };
        }
        return n;
      })
    );
    if (completedState) {
      triggerToast('Task completed! Keep it up.');
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    triggerToast('Task cleared from checklist.');
  };

  const handleClearCompletedNotes = () => {
    setNotes((prev) => prev.filter((n) => !n.completed));
    triggerToast('All done tasks cleaned out!');
  };

  // Hard Reset capability
  const handleResetAllData = () => {
    setProfile(DEFAULT_PROFILE);
    setTransactions([]);
    setNotes([]);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.PROFILE);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.TRANSACTIONS);
    localStorage.removeItem(LOCAL_STORAGE_KEYS.NOTES);
    triggerToast('All offline database entries deleted.');
  };

  // Pending notes badge count
  const pendingNotesCount = notes.filter((n) => !n.completed).length;

  return (
    <div className="min-h-screen bg-[#060a13] text-slate-100 flex flex-col font-sans relative pb-16">
      
      {/* Toast Alert Indicator */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            id="toastNotification"
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 16, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className="fixed top-0 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-teal-500/30 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2 max-w-[90%] w-sm text-center"
          >
            <div className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span id="toastText" className="text-xs font-semibold text-teal-300 font-sans">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full flex-1 flex flex-col">
        
        {/* Profile Card Header */}
        <UserProfileHeader
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          onResetAllData={handleResetAllData}
          onTriggerToast={triggerToast}
        />

        {/* Dynamic content rendering zone */}
        <main className="flex-1 w-full max-w-2xl mx-auto py-2">
          <AnimatePresence mode="wait">
            {activeTab === 'hisab' ? (
              <motion.div
                key="hisabView"
                id="hisabViewContainer"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="w-full"
              >
                <HisabSection
                  transactions={transactions}
                  profile={profile}
                  onAddTransaction={handleAddTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              </motion.div>
            ) : activeTab === 'stats' ? (
              <motion.div
                key="statsView"
                id="statsViewContainer"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="w-full"
              >
                <StatsSection
                  transactions={transactions}
                  profile={profile}
                />
              </motion.div>
            ) : (
              <motion.div
                key="notesView"
                id="notesViewContainer"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="w-full"
              >
                <NotesSection
                  notes={notes}
                  onAddNote={handleAddNote}
                  onToggleNote={handleToggleNote}
                  onDeleteNote={handleDeleteNote}
                  onClearCompletedNotes={handleClearCompletedNotes}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Sticky bottom navigator with badge count */}
        <BottomNavigation
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          pendingNotesCount={pendingNotesCount}
        />
      </div>
    </div>
  );
}

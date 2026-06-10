import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Edit2, Check, DollarSign, RefreshCw, Download, Upload } from 'lucide-react';
import { UserProfile } from '../types';

interface UserProfileHeaderProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetAllData?: () => void;
  onTriggerToast?: (msg: string) => void;
}

const SUPPORTED_CURRENCIES = [
  { symbol: '৳', name: 'BDT (Taka)' },
  { symbol: '₹', name: 'INR (Rupee)' },
  { symbol: '$', name: 'USD (Dollar)' },
  { symbol: '€', name: 'EUR (Euro)' },
  { symbol: '£', name: 'GBP (Pound)' },
  { symbol: '¥', name: 'JPY/CNY (Yen)' },
  { symbol: 'د.إ', name: 'AED (Dirham)' },
];

export default function UserProfileHeader({
  profile,
  onUpdateProfile,
  onResetAllData,
  onTriggerToast,
}: UserProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(profile.name);
  const [showSettings, setShowSettings] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setEditedName(profile.name);
  }, [profile.name]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSaveName = () => {
    const trimmed = editedName.trim();
    if (trimmed) {
      onUpdateProfile({ ...profile, name: trimmed });
    } else {
      setEditedName(profile.name);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      setEditedName(profile.name);
      setIsEditing(false);
    }
  };

  const handleSelectCurrency = (sym: string) => {
    onUpdateProfile({ ...profile, currencySymbol: sym });
    setShowSettings(false);
  };

  // Export all LocalStorage as a clean downloadable backup file
  const handleExportData = () => {
    try {
      const backupObj = {
        profile: localStorage.getItem('hisab_daily_profile'),
        transactions: localStorage.getItem('hisab_daily_transactions'),
        notes: localStorage.getItem('hisab_daily_notes'),
        exportedAt: new Date().toISOString(),
      };
      const dataStr = JSON.stringify(backupObj, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `Hisab_Daily_Backup_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      if (onTriggerToast) {
        onTriggerToast('Backup JSON downloaded successfully!');
      }
    } catch (err) {
      alert('Failed to generate export file. Ensure permissions are allowed.');
    }
  };

  // Import JSON backup and reconstruct LocalStorage state securely
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.profile) localStorage.setItem('hisab_daily_profile', parsed.profile);
        if (parsed.transactions) localStorage.setItem('hisab_daily_transactions', parsed.transactions);
        if (parsed.notes) localStorage.setItem('hisab_daily_notes', parsed.notes);
        
        if (onTriggerToast) {
          onTriggerToast('Backup imported perfectly! Syncing layout...');
        }
        setTimeout(() => {
          window.location.reload();
        }, 1200);
      } catch (err) {
        alert('Invalid backup file. Re-download another copy.');
      }
    };
    fileReader.readAsText(file);
  };

  const getInitials = (userName: string) => {
    const parts = userName.trim().split(/\s+/);
    if (parts.length > 1) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0] ? parts[0].substring(0, 2).toUpperCase() : 'ME';
  };

  return (
    <header className="relative w-full bg-slate-900 border-b border-white/[0.06] pt-5 pb-5 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative group/avatar">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-500 to-indigo-500 rounded-full blur-xs opacity-75 group-hover/avatar:opacity-100 transition duration-300"></div>
            <div className="relative w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center border border-white/10 text-white font-bold text-sm tracking-wide shadow-inner">
              {getInitials(profile.name)}
            </div>
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span>Hello, click to edit</span>
              <span className="inline-block w-1 h-1 rounded-full bg-slate-500"></span>
              <span className="font-mono text-[10px] text-teal-400 uppercase tracking-wider">DAILY OWNER</span>
            </div>

            <div className="flex items-center gap-2 mt-0.5">
              <AnimatePresence mode="wait">
                {isEditing ? (
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 5 }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      id="userNameInput"
                      value={editedName}
                      onChange={(e) => setEditedName(e.target.value)}
                      onBlur={handleSaveName}
                      onKeyDown={handleKeyDown}
                      maxLength={18}
                      className="bg-slate-950 text-white text-base font-semibold px-2 py-0.5 rounded border border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 w-36 max-w-[150px] font-sans shadow-md animate-none"
                    />
                    <button
                      id="saveNameBtn"
                      onClick={handleSaveName}
                      className="p-1 rounded bg-teal-500 text-slate-955 bg-teal-500 text-slate-950 hover:bg-teal-400 transition"
                      title="Save name"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 cursor-pointer group select-none"
                    title="Click to rename"
                  >
                    <span id="userNameDisplay" className="text-white text-base font-bold group-hover:text-teal-400 transition duration-150">
                      {profile.name}
                    </span>
                    <Edit2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-teal-400 opacity-60 group-hover:opacity-100 transition duration-150" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Global branding */}
        <div className="flex items-center gap-3">
          <div className="text-right flex flex-col items-end">
            <h1 className="text-sm font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-indigo-400 font-sans">
              HISAB DAILY
            </h1>
            <span className="text-[10px] font-mono text-slate-500">v1.3.0</span>
          </div>

          <button
            id="currencyTrigger"
            onClick={() => setShowSettings(!showSettings)}
            className="w-8 h-8 rounded-lg bg-slate-800 border border-white/[0.06] flex items-center justify-center hover:bg-slate-700 hover:text-white text-slate-300 transition-all duration-200"
            title="Settings & Currency Options"
          >
            <span className="font-bold text-sm text-teal-400 font-sans">{profile.currencySymbol}</span>
          </button>
        </div>
      </div>

      {/* Pop-down Currency/Backup panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute left-4 right-4 top-18 mt-1 z-50 p-4 rounded-xl bg-slate-950/95 backdrop-blur-md border border-white/[0.08] shadow-2xl max-w-2xl mx-auto"
          >
            <div className="flex justify-between items-center pb-2.5 mb-2.5 border-b border-white/[0.06]">
              <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5" /> Preferred Currency
              </h3>
              <button
                id="closeCurrencyBtn"
                onClick={() => setShowSettings(false)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Done
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-4">
              {SUPPORTED_CURRENCIES.map((curr) => {
                const isSelected = profile.currencySymbol === curr.symbol;
                return (
                  <button
                    key={curr.symbol}
                    id={`currencyBtn-${curr.symbol}`}
                    onClick={() => handleSelectCurrency(curr.symbol)}
                    className={`flex flex-col items-center justify-center p-2 rounded-lg border text-center transition-all duration-150 ${
                      isSelected
                        ? 'bg-teal-500/10 border-teal-500/40 text-teal-400 font-bold'
                        : 'bg-slate-900 border-white/[0.04] text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="text-lg font-bold font-sans">{curr.symbol}</span>
                    <span className="text-[9px] mt-0.5 tracking-wider font-mono opacity-85 truncate w-full">{curr.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>

            {/* Storage Backups */}
            <div className="pt-3 mb-3 border-t border-white/[0.06] flex flex-col gap-2">
              <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider font-mono">Secure Offline Backup</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  id="exportBackupBtn"
                  onClick={handleExportData}
                  className="flex items-center justify-center gap-1.5 py-2 rounded bg-slate-900 hover:bg-slate-850 text-slate-300 border border-white/[0.04] transition cursor-pointer"
                  title="Download Backup file"
                >
                  <Download className="w-3.5 h-3.5 text-teal-400" /> Export JSON
                </button>
                <label
                  id="importBackupLabel"
                  className="flex items-center justify-center gap-1.5 py-2 rounded bg-slate-900 hover:bg-slate-850 text-slate-300 border border-white/[0.04] transition cursor-pointer"
                  title="Upload Backup file"
                >
                  <Upload className="w-3.5 h-3.5 text-indigo-400" /> Import JSON
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {onResetAllData && (
              <div className="pt-2.5 border-t border-white/[0.06] flex justify-between items-center text-xs text-slate-400">
                <span>Database resetting</span>
                <button
                  id="resetDataBtn"
                  onClick={() => {
                    if (confirm('Are you absolutely sure you want to delete all local history, transactions, and notes? This is permanent.')) {
                      onResetAllData();
                      setShowSettings(false);
                    }
                  }}
                  className="flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 font-medium transition cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" /> Clear App Data
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

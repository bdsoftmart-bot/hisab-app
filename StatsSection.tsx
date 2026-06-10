import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  PiggyBank, 
  PieChart, 
  BarChart3, 
  ChevronsRight, 
  Layers, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info
} from 'lucide-react';
import { Transaction, UserProfile } from '../types';

interface StatsSectionProps {
  transactions: Transaction[];
  profile: UserProfile;
}

const CATEGORIES_COLOR_MAP: Record<string, { bg: string; text: string; fill: string }> = {
  'Food': { bg: 'bg-amber-500/10', text: 'text-amber-400', fill: 'bg-amber-500' },
  'Transport': { bg: 'bg-blue-500/10', text: 'text-blue-400', fill: 'bg-blue-500' },
  'Salary': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', fill: 'bg-emerald-500' },
  'Bills': { bg: 'bg-purple-500/10', text: 'text-purple-400', fill: 'bg-purple-500' },
  'Shopping': { bg: 'bg-pink-500/10', text: 'text-pink-400', fill: 'bg-pink-500' },
  'Health': { bg: 'bg-rose-500/10', text: 'text-rose-400', fill: 'bg-rose-500' },
  'Education': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', fill: 'bg-indigo-500' },
  'Entertainment': { bg: 'bg-orange-500/10', text: 'text-orange-400', fill: 'bg-orange-500' },
  'Others': { bg: 'bg-slate-500/10', text: 'text-slate-400', fill: 'bg-slate-500' },
};

export default function StatsSection({ transactions, profile }: StatsSectionProps) {
  // Filters State
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // format "YYYY-MM" or "all"
  const [selectedDate, setSelectedDate] = useState<string>(''); // format "YYYY-MM-DD" or empty
  const [statsViewMode, setStatsViewMode] = useState<'monthly' | 'daily'>('monthly');

  // Today Date parameters
  const todayRaw = useMemo(() => {
    const d = new Date();
    // Adjusted timezone format check
    const tzoffset = d.getTimezoneOffset() * 60000; //offset in milliseconds
    const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
    return localISOTime;
  }, []);

  // 1. Calculate uniquely occurring months for selection dropdown
  const uniqueMonths = useMemo(() => {
    const monthsSet = new Set<string>();
    transactions.forEach(t => {
      if (t.rawDate && t.rawDate.length >= 7) {
        monthsSet.add(t.rawDate.substring(0, 7)); // extracts "YYYY-MM"
      }
    });
    // Sort descending (newest first)
    return Array.from(monthsSet).sort().reverse();
  }, [transactions]);

  // Initial setup: auto select current month if transactions exist
  useState(() => {
    if (uniqueMonths.length > 0) {
      // Find current month or default to latest
      const currentMonthStr = todayRaw.substring(0, 7);
      if (uniqueMonths.includes(currentMonthStr)) {
        setSelectedMonth(currentMonthStr);
      } else {
        setSelectedMonth(uniqueMonths[0]);
      }
    }
  });

  // Calculate Month labels for human readable headers
  const getMonthName = (yearMonth: string) => {
    if (yearMonth === 'all') return 'All Time Logs';
    try {
      const [year, month] = yearMonth.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1, 1);
      return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    } catch {
      return yearMonth;
    }
  };

  // Convert raw date YYYY-MM-DD to human readable BDT style (e.g., "19 May, 2026")
  const formatRawDateHuman = (rawStr: string) => {
    if (!rawStr) return '';
    try {
      const d = new Date(rawStr);
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return rawStr;
    }
  };

  // 2. Filter Transactions based on the selected Month and selected selective Date
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      // Month match
      const monthMatches = selectedMonth === 'all' || (t.rawDate && t.rawDate.startsWith(selectedMonth));
      // Specific Date match
      const dateMatches = !selectedDate || t.rawDate === selectedDate;
      return monthMatches && dateMatches;
    });
  }, [transactions, selectedMonth, selectedDate]);

  // 3. STATS IN A GLANCE (For the filtered subset of files)
  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    });
    const netSavings = income - expense;
    const savingsPercentage = income > 0 ? Math.round((netSavings / income) * 100) : 0;
    return { income, expense, netSavings, savingsPercentage };
  }, [filteredTransactions]);

  // 4. DAILY SAVINGS STREAM - "Show daily savings in one place"
  // Group ALL filtered transactions (or chosen month transactions) day by day
  const dailySavingsTimeline = useMemo(() => {
    const dailyMap: Record<string, { income: number; expense: number; transactionsCount: number }> = {};
    
    // Use either filtered ones or current month subset to construct timeline
    const subsetTransactions = transactions.filter(t => 
      selectedMonth === 'all' || (t.rawDate && t.rawDate.startsWith(selectedMonth))
    );

    subsetTransactions.forEach(t => {
      if (!t.rawDate) return;
      if (!dailyMap[t.rawDate]) {
        dailyMap[t.rawDate] = { income: 0, expense: 0, transactionsCount: 0 };
      }
      if (t.type === 'income') {
        dailyMap[t.rawDate].income += t.amount;
      } else {
        dailyMap[t.rawDate].expense += t.amount;
      }
      dailyMap[t.rawDate].transactionsCount += 1;
    });

    // Format list sorted by date descending (latest day first)
    return Object.keys(dailyMap).map(dateStr => {
      const dayData = dailyMap[dateStr];
      const net = dayData.income - dayData.expense;
      return {
        dateStr,
        ...dayData,
        netSavings: net,
      };
    }).sort((a, b) => b.dateStr.localeCompare(a.dateStr));
  }, [transactions, selectedMonth]);

  // Today's Savings specifically
  const todaysSavingsData = useMemo(() => {
    let dayIncome = 0;
    let dayExpense = 0;
    transactions.forEach(t => {
      if (t.rawDate === todayRaw) {
        if (t.type === 'income') dayIncome += t.amount;
        else dayExpense += t.amount;
      }
    });
    return {
      income: dayIncome,
      expense: dayExpense,
      savings: dayIncome - dayExpense
    };
  }, [transactions, todayRaw]);

  // 5. Spend Category analysis chart data
  const categoryAnalytics = useMemo(() => {
    const expenseOnly = filteredTransactions.filter(t => t.type === 'expense');
    const totalExp = expenseOnly.reduce((sum, t) => sum + t.amount, 0);

    const map: Record<string, number> = {};
    expenseOnly.forEach(t => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });

    return Object.keys(map).map(catName => {
      const total = map[catName];
      const percent = totalExp > 0 ? Math.round((total / totalExp) * 100) : 0;
      return {
        categoryName: catName,
        totalAmount: total,
        percentage: percent
      };
    }).sort((a, b) => b.totalAmount - a.totalAmount);
  }, [filteredTransactions]);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-28">
      
      {/* Header and Filter Controls */}
      <div className="mt-5 flex flex-col gap-3">
        <div className="flex justify-between items-center bg-slate-900/60 p-1 rounded-xl border border-white/[0.04]">
          <button
            onClick={() => {
              setStatsViewMode('monthly');
              setSelectedDate('');
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              statsViewMode === 'monthly' ? 'bg-slate-800 text-teal-400 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> MONTHLY VIEWS
          </button>
          <button
            onClick={() => {
              setStatsViewMode('daily');
              setSelectedDate(todayRaw); // auto jump to today
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
              statsViewMode === 'daily' ? 'bg-slate-800 text-teal-400 shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" /> DAILY DRILL-DOWN
          </button>
        </div>

        {/* Unified Search Filters Card */}
        <div className="bg-slate-900 border border-white/[0.06] rounded-xl p-4 space-y-3.5">
          <div className="flex items-center gap-1.5 pb-2 border-b border-white/[0.04] text-xs font-bold text-teal-400 uppercase tracking-wider">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Filter Parameters
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {/* Month selector dropdown */}
            <div>
              <label htmlFor="monthFilterSel" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">
                Selected Month
              </label>
              <select
                id="monthFilterSel"
                value={selectedMonth}
                onChange={(e) => {
                  setSelectedMonth(e.target.value);
                  setSelectedDate(''); // clear date drill on month shift
                }}
                className="w-full bg-slate-950 font-sans text-xs text-white border border-white/[0.08] rounded-lg px-2.5 py-2 focus:ring-1 focus:ring-teal-500 cursor-pointer outline-none"
              >
                <option value="all">All Months</option>
                {uniqueMonths.map(ym => (
                  <option key={ym} value={ym}>
                    {getMonthName(ym)}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Picker Selector */}
            <div>
              <label htmlFor="dateFilterInp" className="block text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">
                Specific Day Filter
              </label>
              <input
                id="dateFilterInp"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  if (e.target.value) {
                    setStatsViewMode('daily');
                    // auto match selected month if applicable
                    const ym = e.target.value.substring(0, 7);
                    setSelectedMonth(ym);
                  }
                }}
                className="w-full bg-slate-950 font-mono text-xs text-white border border-white/[0.08] rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-teal-500 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* TODAY'S SAVINGS SPOTLIGHT - Requested explicitly */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-5 p-5 rounded-2xl bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-500/15 relative overflow-hidden"
      >
        <div className="absolute right-3 top-3 opacity-[0.06] text-teal-400">
          <PiggyBank className="w-32 h-32" />
        </div>

        <div className="flex items-center gap-2 mb-2 pb-2.5 border-b border-indigo-500/10">
          <Sparkles className="w-4.5 h-4.5 text-teal-400 animate-pulse" />
          <h2 className="text-xs font-bold text-teal-400 uppercase tracking-widest font-sans">
            Daily Savings Spotlight (আজকের সঞ্চয়)
          </h2>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center mt-3">
          <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/[0.02]">
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Today Inflow</p>
            <p id="todayInflowVal" className="font-mono text-xs font-bold text-emerald-400 mt-1">
              +{profile.currencySymbol}{todaysSavingsData.income.toLocaleString()}
            </p>
          </div>
          <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/[0.02]">
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Today Spending</p>
            <p id="todaySpendingVal" className="font-mono text-xs font-bold text-rose-400 mt-1">
              -{profile.currencySymbol}{todaysSavingsData.expense.toLocaleString()}
            </p>
          </div>
          <div className="bg-gradient-to-br from-slate-950 to-teal-950/30 p-2.5 rounded-lg border border-teal-500/10">
            <p className="text-[9px] text-teal-400 font-bold uppercase tracking-wider">Net Savings</p>
            <p id="todaySavingsVal" className={`font-mono text-xs font-black mt-1 ${
              todaysSavingsData.savings >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}>
              {todaysSavingsData.savings >= 0 ? '+' : ''}{profile.currencySymbol}{todaysSavingsData.savings.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2 bg-slate-950/60 p-2 text-[10px] text-slate-400 rounded-lg border border-white/[0.03] leading-relaxed">
          <Info className="w-4 h-4 text-teal-400 shrink-0" />
          <span>
            {todaysSavingsData.savings > 0 
              ? `আজ আপনার ${profile.currencySymbol}${todaysSavingsData.savings.toLocaleString()} টাকা সঞ্চয় হয়েছে! দারুণ অগ্রগতি (Great progress). Stay inside budget.`
              : todaysSavingsData.savings === 0 && todaysSavingsData.expense > 0
              ? 'আজ আপনি কিছুই জমাতে পারেননি! সব টাকা খরচ হয়ে গেছে।'
              : todaysSavingsData.expense === 0 && todaysSavingsData.income === 0
              ? 'আজকের জন্য কোন নতুন লেনদেন বা সঞ্চয় রেকর্ড নেই।'
              : `আজকের সঞ্চয় ঋণাত্মক (-${profile.currencySymbol}${Math.abs(todaysSavingsData.savings).toLocaleString()} টাকা)। খরচ কমানোর পরামর্শ রইলো।`}
          </span>
        </div>
      </motion.div>

      {/* FILTER METRICS BLOCK */}
      <div className="mt-5 grid grid-cols-3 gap-3.5">
        <div className="bg-slate-900 border border-white/[0.04] p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[9px] text-slate-400 uppercase tracking-widest font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Income
          </div>
          <h4 id="statsIncome" className="text-sm font-black font-mono mt-1 text-emerald-400">
            {profile.currencySymbol}{stats.income.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </h4>
        </div>

        <div className="bg-slate-900 border border-white/[0.04] p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center gap-1 text-[9px] text-slate-400 uppercase tracking-widest font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> Expense
          </div>
          <h4 id="statsExpense" className="text-sm font-black font-mono mt-1 text-rose-400">
            {profile.currencySymbol}{stats.expense.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </h4>
        </div>

        <div className="bg-slate-900 border border-teal-500/10 p-3 rounded-xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 text-[9px] text-teal-400 uppercase tracking-widest font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400" /> Net Saved
            </div>
            {stats.income > 0 && (
              <span className="font-mono text-[8.5px] bg-teal-400/10 text-teal-300 px-1 rounded">
                {stats.savingsPercentage}%
              </span>
            )}
          </div>
          <h4 id="statsSavings" className={`text-sm font-black font-mono mt-1 ${stats.netSavings >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {stats.netSavings >= 0 ? '+' : ''}{profile.currencySymbol}{stats.netSavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </h4>
        </div>
      </div>

      {/* RENDER CATEGORY EXPENSE DISTRIBUTION BAR CHARTS */}
      <div className="mt-5 bg-slate-900 border border-white/[0.06] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/[0.04]">
          <h3 className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-2 font-sans">
            <PieChart className="w-4 h-4 text-teal-400" /> Spending Segment Analysis
          </h3>
          <span className="text-[9.5px] font-mono text-slate-400">
            {getMonthName(selectedMonth)}
          </span>
        </div>

        {categoryAnalytics.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            No expense transactions registered for the selected month definition.
          </div>
        ) : (
          <div className="space-y-4">
            {categoryAnalytics.map(cat => {
              const theme = CATEGORIES_COLOR_MAP[cat.categoryName] || CATEGORIES_COLOR_MAP['Others'];
              return (
                <div key={cat.categoryName} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2 font-sans font-medium text-slate-200">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${theme.bg} ${theme.text}`}>
                        {cat.categoryName}
                      </span>
                      <span className="text-slate-400 text-[10px] font-mono">({cat.percentage}%)</span>
                    </div>
                    <span className="font-mono font-bold text-slate-300">
                      {profile.currencySymbol}{cat.totalAmount.toLocaleString()}
                    </span>
                  </div>

                  {/* Double Native Tailwind progress indicator */}
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/[0.01]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${cat.percentage}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className={`h-full rounded-full ${theme.fill}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SEPARATE SCROLLABLE DAILY TIMELINE LEDGER -- "ami seving korlam kto daily ek jaygay dekhabe" */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Daily Savings History Table
          </span>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">
            {getMonthName(selectedMonth)} logs
          </span>
        </div>

        <div className="bg-slate-900 border border-white/[0.05] rounded-2xl overflow-hidden divide-y divide-white/[0.04]">
          {dailySavingsTimeline.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No transactions matching parameters to generate daily timelines.
            </div>
          ) : (
            dailySavingsTimeline.map(day => {
              const isPositive = day.netSavings >= 0;
              return (
                <div 
                  key={day.dateStr} 
                  id={`dailySavings-${day.dateStr}`}
                  className="p-3.5 sm:p-4 hover:bg-slate-850/40 transition-all duration-150 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-slate-950 flex flex-col items-center justify-center border border-white/[0.03] text-center">
                      <span className="text-[10px] font-bold text-teal-400 font-mono">
                        {day.dateStr.split('-')[2]}
                      </span>
                      <span className="text-[8px] uppercase tracking-widest text-slate-500 font-mono">
                        {new Date(day.dateStr).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs font-bold text-white">
                        {formatRawDateHuman(day.dateStr)}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[10px] font-mono text-slate-400">
                        <span className="text-emerald-400">+{profile.currencySymbol}{day.income.toLocaleString()}</span>
                        <span>•</span>
                        <span className="text-rose-400">-{profile.currencySymbol}{day.expense.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-xs font-mono font-black ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {isPositive ? 'Saved +' : 'Negative '}{profile.currencySymbol}{Math.abs(day.netSavings).toLocaleString()}
                    </p>
                    <span className="text-[9px] text-slate-500 font-sans tracking-wide">
                      {day.transactionsCount} transaction{day.transactionsCount > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}

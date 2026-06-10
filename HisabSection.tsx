import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Search, 
  Filter, 
  Calendar, 
  Tag, 
  ArrowUpRight, 
  ArrowDownLeft,
  X 
} from 'lucide-react';
import { Transaction, UserProfile } from '../types';

interface HisabSectionProps {
  transactions: Transaction[];
  profile: UserProfile;
  onAddTransaction: (transaction: { title: string; amount: number; type: 'income' | 'expense'; category: string; rawDate: string }) => void;
  onDeleteTransaction: (id: string) => void;
}

const CATEGORIES = [
  { name: 'Food', icon: '🍔', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  { name: 'Transport', icon: '🚗', color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  { name: 'Salary', icon: '💰', color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  { name: 'Bills', icon: '⚡', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
  { name: 'Shopping', icon: '🛍️', color: 'bg-pink-500/10 text-pink-500 border-pink-500/20' },
  { name: 'Health', icon: '🏥', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  { name: 'Education', icon: '🎓', color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20' },
  { name: 'Entertainment', icon: '🍿', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
  { name: 'Others', icon: '🌀', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
];

export default function HisabSection({
  transactions,
  profile,
  onAddTransaction,
  onDeleteTransaction,
}: HisabSectionProps) {
  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('Others');
  
  // Date Picker State (defaults to current localized YYYY-MM-DD format)
  const [customDate, setCustomDate] = useState(() => {
    const d = new Date();
    const tzoffset = d.getTimezoneOffset() * 60000;
    const localISO = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
    return localISO;
  });
  
  // Filtering & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  
  // Show all form toggling for mobile layout hygiene
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Stats Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBalance = totalIncome - totalExpense;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddTransaction({
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      rawDate: customDate || new Date().toISOString().slice(0, 10),
    });

    // Reset Form
    setTitle('');
    setAmount('');
    // Intelligently auto reset or swap category of choice
    if (type === 'income') {
      setCategory('Salary');
    } else {
      setCategory('Others');
    }
    setIsFormOpen(false);
  };

  const handleTypeSelect = (selectedType: 'income' | 'expense') => {
    setType(selectedType);
    // Suggest standard categories for rapid onboarding
    if (selectedType === 'income') {
      setCategory('Salary');
    } else {
      setCategory('Food');
    }
  };

  // Sort and Filter Transactions Descending (newest rawDate first)
  const filteredTransactions = transactions
    .filter((t) => {
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            t.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchesSearch && matchesType && matchesCategory;
    })
    .sort((a, b) => b.rawDate.localeCompare(a.rawDate));

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-24">
      
      {/* Dynamic Summary Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-6 shadow-xl border border-white/[0.06] mt-5"
      >
        <div className="absolute right-0 top-0 -mr-6 -mt-6 opacity-[0.05] text-teal-400">
          <Wallet className="w-48 h-48" />
        </div>
        
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-slate-400 font-medium tracking-wide uppercase">TOTAL BALANCE</span>
          <span className="font-mono text-[9px] text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/20">LIVE STANDINGS</span>
        </div>

        <div className="flex items-baseline gap-1">
          <span id="balanceCurrency" className="text-xl md:text-2xl font-bold text-teal-400 font-sans">{profile.currencySymbol}</span>
          <h2 id="totalBalanceVal" className={`text-3xl md:text-4xl font-black font-mono tracking-tight transition duration-150 ${totalBalance >= 0 ? 'text-white' : 'text-rose-400'}`}>
            {totalBalance.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
          </h2>
        </div>

        {/* Double Income / Expense Pillars */}
        <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/15">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Total Income</p>
              <p id="totalIncomeVal" className="font-mono text-sm sm:text-base font-bold text-emerald-400 mt-0.5">
                {profile.currencySymbol}{totalIncome.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 border-l border-white/[0.06] pl-4">
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/15">
              <TrendingDown className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Total Expense</p>
              <p id="totalExpenseVal" className="font-mono text-sm sm:text-base font-bold text-rose-400 mt-0.5">
                {profile.currencySymbol}{totalExpense.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating Entry Button or expand zone */}
      <div className="mt-5">
        <AnimatePresence mode="wait">
          {!isFormOpen ? (
            <motion.button
              id="openFormBtn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onClick={() => setIsFormOpen(true)}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:shadow-teal-500/10 transition-all duration-200"
            >
              <Plus className="w-4 h-4 stroke-[3px]" /> ADD DAILY HISAB RECORD
            </motion.button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-slate-900 border border-white/[0.08] rounded-2xl p-5 shadow-2xl relative overflow-hidden"
            >
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/[0.04]">
                <h3 className="text-xs font-bold text-teal-400 tracking-wider uppercase flex items-center gap-1.5 font-sans">
                  <Calendar className="w-4 h-4" /> Adding Transaction Log
                </h3>
                <button 
                  id="closeFormBtn"
                  onClick={() => setIsFormOpen(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form id="hisabForm" onSubmit={handleSubmit} className="space-y-4">
                
                {/* Visual Pill toggle for Income or Expense */}
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-1.5">Record Type</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-white/[0.04]">
                    <button
                      type="button"
                      id="typeExpenseBtn"
                      onClick={() => handleTypeSelect('expense')}
                      className={`py-2 rounded-md font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        type === 'expense'
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                          : 'text-slate-500 hover:text-slate-350'
                      }`}
                    >
                      <ArrowDownLeft className="w-3.5 h-3.5" /> EXPENSE
                    </button>
                    <button
                      type="button"
                      id="typeIncomeBtn"
                      onClick={() => handleTypeSelect('income')}
                      className={`py-2 rounded-md font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        type === 'income'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                          : 'text-slate-500 hover:text-slate-350'
                      }`}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" /> INCOME
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {/* Amount input */}
                  <div>
                    <label htmlFor="amountInput" className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-1">
                      Amount ({profile.currencySymbol})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-2.5 text-slate-500 font-mono text-sm">{profile.currencySymbol}</span>
                      <input
                        id="amountInput"
                        type="number"
                        step="any"
                        required
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-slate-950 text-white pl-8 pr-4 py-2.5 rounded-lg border border-white/[0.06] text-sm focus:outline-none focus:border-teal-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* CUSTOM DATE PICKER */}
                  <div>
                    <label htmlFor="customDateInput" className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-1">
                      Transaction Date
                    </label>
                    <input
                      id="customDateInput"
                      type="date"
                      required
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="w-full bg-slate-950 text-white px-3.5 py-2.5 rounded-lg border border-white/[0.06] text-sm focus:outline-none focus:border-teal-500 font-mono"
                    />
                  </div>
                </div>

                {/* Description input */}
                <div>
                  <label htmlFor="titleInput" className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-1">
                    Description / Title
                  </label>
                  <input
                    id="titleInput"
                    type="text"
                    required
                    placeholder="Rice, transport expense, tuition salary..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={40}
                    className="w-full bg-slate-950 text-white px-3.5 py-2.5 rounded-lg border border-white/[0.06] text-sm focus:outline-none focus:border-teal-500 placeholder:text-slate-600 font-sans"
                  />
                </div>

                {/* Category selectors with visual badges */}
                <div>
                  <label className="block text-[10px] text-slate-400 font-medium uppercase tracking-wider mb-1.5">
                    Category Segment
                  </label>
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1.5 bg-slate-950 rounded-lg border border-white/[0.04]">
                    {CATEGORIES.map((cat) => {
                      const isSelected = category === cat.name;
                      return (
                        <button
                          key={cat.name}
                          type="button"
                          id={`catBtn-${cat.name}`}
                          onClick={() => setCategory(cat.name)}
                          className={`px-2.5 py-1 text-xs rounded-full border transition-all duration-105 flex items-center gap-1 cursor-pointer ${
                            isSelected 
                              ? 'bg-teal-500/20 text-teal-400 border-teal-500/40 font-bold' 
                              : 'bg-slate-900 border-white/[0.04] text-slate-400 hover:text-white'
                          }`}
                        >
                          <span>{cat.icon}</span>
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Submit Panel */}
                <div className="flex gap-2.5 pt-1.5">
                  <button
                    type="button"
                    id="formSecondaryCancelBtn"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 py-2.5 rounded-lg bg-slate-900 border border-white/[0.06] text-slate-300 font-medium text-xs hover:bg-slate-800 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="saveRecordBtn"
                    className="flex-1 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs tracking-wider transition cursor-pointer"
                  >
                    SAVE LEDGER
                  </button>
                </div>

              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Filter and search utilities */}
      <div className="mt-6 bg-slate-900/60 p-3.5 rounded-xl border border-white/[0.04] space-y-3">
        
        {/* Search Input Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            id="searchQuery"
            type="text"
            placeholder="Search descriptions, categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 pl-9 pr-8 py-2 text-xs rounded-lg border border-white/[0.06] focus:outline-none focus:border-teal-500 text-slate-300"
          />
          {searchQuery && (
            <button
              id="clearSearch"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick Filtering tabs */}
        <div className="flex flex-col sm:flex-row gap-2 justify-between items-start sm:items-center">
          
          <div className="flex gap-1.5 w-full sm:w-auto">
            <button
              id="filterAll"
              onClick={() => setTypeFilter('all')}
              className={`flex-1 sm:flex-initial px-2.5 py-1 text-xs rounded transition-all cursor-pointer ${
                typeFilter === 'all' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              id="filterIncome"
              onClick={() => setTypeFilter('income')}
              className={`flex-1 sm:flex-initial px-2.5 py-1 text-xs rounded transition-all flex items-center justify-center gap-1 cursor-pointer ${
                typeFilter === 'income' ? 'bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/25' : 'text-slate-400 hover:text-white'
              }`}
            >
              Inflow
            </button>
            <button
              id="filterExpense"
              onClick={() => setTypeFilter('expense')}
              className={`flex-1 sm:flex-initial px-2.5 py-1 text-xs rounded transition-all flex items-center justify-center gap-1 cursor-pointer ${
                typeFilter === 'expense' ? 'bg-rose-500/10 text-rose-400 font-semibold border border-rose-500/25' : 'text-slate-400 hover:text-white'
              }`}
            >
              Outflow
            </button>
          </div>

          <div className="flex items-center gap-1 w-full sm:w-auto mt-1 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
            <Tag className="w-3 h-3 text-slate-500" />
            <select
              id="categoryFilterSel"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-xs text-slate-400 hover:text-white outline-none cursor-pointer focus:text-teal-400"
            >
              <option value="all" className="bg-slate-950 text-slate-300">All Segments</option>
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name} className="bg-slate-950 text-slate-300 animate-none">
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

        </div>

      </div>

      {/* Scrollable Transaction Ledger */}
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-400">Ledger Log ({filteredTransactions.length})</span>
          {transactions.length > 0 && (
            <span className="text-[10px] text-slate-500 font-mono">
              Showing sorted by date (নতুনগুলো প্রথমে)
            </span>
          )}
        </div>

        <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {filteredTransactions.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-10 text-center rounded-xl bg-slate-900/30 border border-white/[0.04] text-slate-500 text-xs px-4"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-2 border border-white/[0.02]">
                  <Filter className="w-4 h-4" />
                </div>
                {transactions.length === 0 
                  ? "No transactions yet. Click the 'ADD DAILY HISAB RECORD' button above to start your ledger."
                  : "No transaction matches your search or filter requirements."}
              </motion.div>
            ) : (
              filteredTransactions.map((t) => {
                const catObj = CATEGORIES.find((c) => c.name === t.category) || CATEGORIES[8];
                const isIncome = t.type === 'income';

                // Format friendly day output
                let formattedVisualDate = t.date;
                if (t.rawDate) {
                  try {
                    const parsedD = new Date(t.rawDate);
                    formattedVisualDate = parsedD.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
                  } catch {
                    formattedVisualDate = t.date;
                  }
                }

                return (
                  <motion.div
                    key={t.id}
                    id={`transaction-${t.id}`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="p-3 rounded-xl bg-slate-900 border border-white/[0.04] hover:border-white/[0.08] flex items-center justify-between gap-3 transition-all group duration-150 shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar Category Circle */}
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-base border shrink-0 ${catObj.color}`}>
                        {catObj.icon}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{t.title}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1">
                          <span className="font-medium px-1.5 py-0.2 rounded bg-slate-800 border border-white/[0.04] text-[9px] text-slate-300">
                            {t.category}
                          </span>
                          <span className="inline-block w-1 h-1 rounded-full bg-slate-700"></span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-2.5 h-2.5 opacity-60" /> {formattedVisualDate} {t.time && `• ${t.time}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`font-mono font-bold text-sm tracking-tight ${isIncome ? 'text-teal-400' : 'text-slate-200'}`}>
                        {isIncome ? '+' : '-'}{profile.currencySymbol}{t.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                      </span>
                      <button
                        id={`deleteTransactionBtn-${t.id}`}
                        onClick={() => onDeleteTransaction(t.id)}
                        className="p-1.5 rounded bg-slate-800/60 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer transition opacity-5"
                        title="Delete transaction"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

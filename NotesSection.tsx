import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Check, FileText, Activity, AlertCircle, Smile, Sparkles } from 'lucide-react';
import { KajNote } from '../types';

interface NotesSectionProps {
  notes: KajNote[];
  onAddNote: (text: string, priority: 'low' | 'medium' | 'high') => void;
  onToggleNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onClearCompletedNotes?: () => void;
}

export default function NotesSection({
  notes,
  onAddNote,
  onToggleNote,
  onDeleteNote,
  onClearCompletedNotes,
}: NotesSectionProps) {
  const [inputText, setInputText] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text) return;

    onAddNote(text, priority);
    setInputText('');
    setPriority('medium'); // Reset to default
  };

  const totalCount = notes.length;
  const completedCount = notes.filter((n) => n.completed).length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredNotes = notes.filter((n) => {
    if (filter === 'pending') return !n.completed;
    if (filter === 'completed') return n.completed;
    return true;
  });

  // Sort notes so pending high priority are at the top, and completed are at the bottom
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const priorityWeight = { high: 3, medium: 2, low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pb-24">
      {/* Premium Stats/Motivation banner */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 border border-indigo-500/10 shadow-xl"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h2 className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest">Kaj Note Summary</h2>
        </div>

        <div className="flex justify-between items-baseline mt-2">
          <span className="text-2xl font-black text-white font-mono">{completedCount} <span className="text-slate-400 text-sm font-normal">of</span> {totalCount}</span>
          <span className="text-xs font-mono font-bold text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded border border-indigo-500/20">{completionPercentage}% Completed</span>
        </div>

        {/* Custom native micro progress bar */}
        <div className="relative w-full h-2 bg-slate-950 rounded-full mt-3.5 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPercentage}%` }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            className="absolute left-0 top-0 h-full bg-gradient-to-r from-teal-400 to-indigo-400 rounded-full"
          />
        </div>

        <p className="text-[11px] text-slate-400 mt-2.5 font-sans leading-relaxed">
          {completionPercentage === 100 && totalCount > 0
            ? '🎉 Flawless victory! You have smashed everything on your daily list.'
            : completionPercentage > 50
            ? '🚀 Great stride! You are past the halfway mark. Stay focused.'
            : totalCount > 0
            ? '✍️ Capture your agenda. Check off items as they finish!'
            : "🎒 Empty agenda. Use the checklist form below to add a kaj (task) or note."}
        </p>
      </motion.div>

      {/* Note input form */}
      <form id="kajNoteForm" onSubmit={handleSubmit} className="mt-5 p-4 rounded-xl bg-slate-900 border border-white/[0.04] space-y-3.5 shadow-md">
        <div className="flex items-center gap-1.5 pb-2 border-b border-white/[0.04]">
          <FileText className="w-3.5 h-3.5 text-teal-400" />
          <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">Add Daily Task / Kaj</span>
        </div>

        <div className="flex gap-2.5">
          <input
            id="noteTaskInput"
            type="text"
            required
            placeholder="Write note or task definition..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            maxLength={100}
            className="flex-1 bg-slate-950 text-white px-3.5 py-2.5 rounded-lg border border-white/[0.06] text-xs focus:outline-none focus:border-teal-500 placeholder:text-slate-600 font-sans"
          />
          <button
            type="submit"
            id="addNoteBtn"
            className="px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs tracking-wider transition-all flex items-center justify-center gap-1 shrink-0 shadow"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" /> ADD
          </button>
        </div>

        {/* Priority Segment Selectors */}
        <div className="flex items-center justify-between gap-1.5 pt-1.5">
          <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Priority Tag:</span>
          <div className="flex gap-1.5">
            {[
              { level: 'low', label: 'Low', color: 'border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/10' },
              { level: 'medium', label: 'Medium', color: 'border-amber-500/25 text-amber-400 hover:bg-amber-500/10' },
              { level: 'high', label: 'High', color: 'border-rose-500/25 text-rose-400 hover:bg-rose-500/10' },
            ].map((prio) => {
              const isSelected = priority === prio.level;
              return (
                <button
                  key={prio.level}
                  type="button"
                  id={`priorityBtn-${prio.level}`}
                  onClick={() => setPriority(prio.level as 'low' | 'medium' | 'high')}
                  className={`px-3 py-1 rounded text-[10px] font-bold border transition ${
                    isSelected 
                      ? prio.level === 'low' ? 'bg-emerald-500 text-slate-950 border-emerald-500' 
                        : prio.level === 'medium' ? 'bg-amber-500 text-slate-950 border-amber-500' 
                        : 'bg-rose-505 bg-rose-500 text-slate-950 border-rose-500'
                      : `bg-slate-950 ${prio.color}`
                  }`}
                >
                  {prio.label}
                </button>
              );
            })}
          </div>
        </div>
      </form>

      {/* Filter and Clear Panel */}
      <div className="mt-5 flex items-center justify-between bg-slate-900/40 p-2.5 rounded-lg border border-white/[0.04]">
        <div className="flex gap-1">
          {[
            { tag: 'all', label: 'All Tasks' },
            { tag: 'pending', label: 'Pending' },
            { tag: 'completed', label: 'Completed' },
          ].map((item) => (
            <button
              key={item.tag}
              id={`noteFilter-${item.tag}`}
              onClick={() => setFilter(item.tag as 'all' | 'pending' | 'completed')}
              className={`px-2.5 py-1 text-[10px] rounded font-medium transition ${
                filter === item.tag
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {completedCount > 0 && onClearCompletedNotes && (
          <button
            id="clearCompletedBtn"
            onClick={onClearCompletedNotes}
            className="text-[10px] text-rose-400 hover:text-rose-300 font-semibold px-2 py-0.5 rounded hover:bg-rose-500/5 transition"
          >
            Clear Completed
          </button>
        )}
      </div>

      {/* Task List Grid */}
      <div className="mt-4">
        <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {sortedNotes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-10 text-center rounded-xl bg-slate-900/30 border border-white/[0.04] text-slate-500 text-xs px-4"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto mb-2 border border-white/[0.02]">
                  <Activity className="w-4 h-4" />
                </div>
                {notes.length === 0
                  ? "Your checklist is clean. Use the editor to organize notes or kaj list."
                  : `No items available in the '${filter}' filter.`}
              </motion.div>
            ) : (
              sortedNotes.map((note) => {
                const isHigh = note.priority === 'high';
                const isMedium = note.priority === 'medium';
                
                // Color markers based on priority levels
                const priorityTagColor = isHigh 
                  ? 'bg-rose-500' 
                  : isMedium 
                  ? 'bg-amber-500' 
                  : 'bg-emerald-500';

                return (
                  <motion.div
                    key={note.id}
                    id={`note-${note.id}`}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className={`relative overflow-hidden pl-3.5 pr-3 py-3 rounded-xl border flex items-center justify-between gap-3 transition-all duration-200 group ${
                      note.completed 
                        ? 'bg-slate-950/40 border-white/[0.02] opacity-55' 
                        : 'bg-slate-900 border-white/[0.04] hover:border-white/[0.08]'
                    }`}
                  >
                    {/* Color Left Bar for priority representation */}
                    <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${priorityTagColor}`} />

                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        id={`toggleNoteBtn-${note.id}`}
                        onClick={() => onToggleNote(note.id)}
                        className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          note.completed 
                            ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400' 
                            : 'bg-slate-950 border-white/10 hover:border-teal-400 text-transparent hover:text-teal-400/50'
                        }`}
                        title={note.completed ? 'Mark as incomplete' : 'Mark as complete'}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5px]" />
                      </button>

                      <div className="min-w-0">
                        <p className={`text-xs font-medium text-white break-words ${note.completed ? 'line-through text-slate-500 italic decoration-slate-600/60 decoration-1' : ''}`}>
                          {note.text}
                        </p>
                        
                        <div className="flex items-center gap-1.5 text-[8.5px] text-slate-500 mt-1 font-mono">
                          <span className={`px-1 rounded uppercase tracking-wider text-[8px] font-bold ${
                            note.priority === 'high' ? 'bg-rose-500/10 text-rose-400' 
                            : note.priority === 'medium' ? 'bg-amber-500/10 text-amber-400' 
                            : 'bg-emerald-500/10 text-emerald-400'
                          }`}>
                            {note.priority} PRIORITY
                          </span>
                          <span>•</span>
                          <span>Added {note.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      id={`deleteNoteBtn-${note.id}`}
                      onClick={() => onDeleteNote(note.id)}
                      className="p-1.5 rounded bg-slate-850 text-slate-500 hover:text-rose-400 hover:bg-rose-500/15 cursor-pointer opacity-30 group-hover:opacity-100 transition shrink-0"
                      title="Delete task"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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

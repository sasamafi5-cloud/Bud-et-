import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Smartphone, Car, Plane, Home, Laptop, Target, RefreshCw, ChevronRight, Coins, Trash2 } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { SavingsGoal } from '../types';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onContributeGoal: (id: string, amount: number) => void;
  onDeleteGoal: (id: string) => void;
  currencySymbol: string;
  availableBalance: number;
}

const CATEGORY_ICONS: Record<string, any> = {
  Telefon: Smartphone,
  Auto: Car,
  Putovanje: Plane,
  Stan: Home,
  Računar: Laptop,
  Ostalo: Target,
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  Telefon: 'from-blue-500 to-cyan-400',
  Auto: 'from-purple-500 to-pink-500',
  Putovanje: 'from-amber-400 to-orange-500',
  Stan: 'from-emerald-500 to-teal-400',
  Računar: 'from-indigo-600 to-blue-500',
  Ostalo: 'from-gray-500 to-slate-400',
};

export default function SavingsGoals({ goals, onAddGoal, onContributeGoal, onDeleteGoal, currencySymbol, availableBalance }: SavingsGoalsProps) {
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('');
  
  // Custom Add Goal form states
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newTarget, setNewTarget] = useState<string>('');
  const [newCategory, setNewCategory] = useState<SavingsGoal['category']>('Telefon');
  const [newDate, setNewDate] = useState<string>('2026-12-31');

  const handleDepositSubmit = (e: React.FormEvent, goalId: string) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    
    if (isNaN(amount) || amount <= 0) {
      triggerHaptic('error');
      return;
    }
    if (amount > (availableBalance || 0)) {
      triggerHaptic('error');
      alert(`Nemate dovoljno sredstava. Maksimalno možete dodeliti: ${(availableBalance || 0).toLocaleString()} ${currencySymbol}`);
      return;
    }

    triggerHaptic('success');
    onContributeGoal(goalId, amount);
    setDepositAmount('');
    setSelectedGoalId(null);
  };

  const handleAddNewGoalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(newTarget);
    if (!newTitle.trim() || isNaN(target) || target <= 0) {
      triggerHaptic('error');
      return;
    }

    triggerHaptic('success');
    onAddGoal({
      title: newTitle.trim(),
      targetAmount: target,
      currentAmount: 0,
      category: newCategory,
      targetDate: newDate,
    });

    // Reset Form
    setNewTitle('');
    setNewTarget('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
            Ciljevi štednje
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Ostvari svoje snove pametnim odvajanjem</p>
        </div>

        {/* Floating trigger button */}
        <button
          onClick={() => {
            triggerHaptic('light');
            setShowAddForm(!showAddForm);
          }}
          className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#6366f1] to-[#a855f7] text-white flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Slide-out Panel to Add Savings Goal */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-5 rounded-[26px] bg-[#e6ebf4] dark:bg-[#151a30] shadow-inner overflow-hidden border border-white/20 dark:border-white/5 space-y-4"
          >
            <h3 className="text-xs font-black uppercase text-gray-700 dark:text-gray-300 tracking-wider">
              Kreiraj novi štedni cilj
            </h3>

            <form onSubmit={handleAddNewGoalSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400">Naziv</label>
                  <input
                    type="text"
                    required
                    placeholder="npr. Stan u BG"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full h-11 px-3 mt-1 rounded-xl bg-[#eef1f7] dark:bg-[#1d223c] border border-gray-200 dark:border-gray-800 text-xs text-gray-800 dark:text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400">Potreban iznos ({currencySymbol})</label>
                  <input
                    type="number"
                    required
                    placeholder="300000"
                    value={newTarget}
                    onChange={(e) => setNewTarget(e.target.value)}
                    className="w-full h-11 px-3 mt-1 rounded-xl bg-[#eef1f7] dark:bg-[#1d223c] border border-gray-200 dark:border-gray-800 text-xs text-gray-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400">Kategorija ikone</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SavingsGoal['category'])}
                    className="w-full h-11 px-2.5 mt-1 rounded-xl bg-[#eef1f7] dark:bg-[#1d223c] border border-gray-200 dark:border-gray-800 text-xs text-gray-700 dark:text-white focus:outline-none"
                  >
                    <option value="Telefon">Telefon</option>
                    <option value="Auto">Auto</option>
                    <option value="Putovanje">Putovanje</option>
                    <option value="Stan">Stan</option>
                    <option value="Računar">Računar</option>
                    <option value="Ostalo">Drugo</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400">Rok završetka</label>
                  <input
                    type="date"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full h-11 px-3 mt-1 rounded-xl bg-[#eef1f7] dark:bg-[#1d223c] border border-gray-200 dark:border-gray-800 text-xs text-gray-800 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold shadow transition"
              >
                SAČUVAJ CILJ ŠTEDNJE
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 gap-4.5">
        {goals.map((goal) => {
          const ratio = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
          const IconComponent = CATEGORY_ICONS[goal.category] || Target;
          const gradient = CATEGORY_GRADIENTS[goal.category] || 'from-gray-500 to-slate-400';
          const isSelected = selectedGoalId === goal.id;

          // Estimate time left logically
          const daysLeft = Math.ceil(
            (new Date(goal.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
          );
          const monthsLeft = Math.max(1, Math.round(daysLeft / 30.4));

          // Circular geometry calculation
          const radius = 24;
          const circumference = 2 * Math.PI * radius;
          const offset = circumference - (ratio / 100) * circumference;

          return (
            <div
              key={goal.id}
              className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Glowing Icon Sphere */}
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${gradient} text-white flex items-center justify-center shadow-md`}>
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <div>
                    <h3 className="text-sm font-black text-gray-800 dark:text-white tracking-tight leading-snug">
                      {goal.title}
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                      <span>{goal.category}</span>
                      <span>•</span>
                      <span>Još {monthsLeft} meseca</span>
                    </div>
                  </div>
                </div>

                {/* Progress Circle & Percentage inside */}
                <div className="relative w-14 h-14 flex items-center justify-center">
                  <svg className="w-14 h-14 transform -rotate-90">
                    {/* Ring background track */}
                    <circle
                      cx="28"
                      cy="28"
                      r={radius}
                      fill="none"
                      stroke="rgba(0,0,0,0.05)"
                      strokeWidth="4"
                    />
                    {/* Ring active trace */}
                    <motion.circle
                      cx="28"
                      cy="28"
                      r={radius}
                      fill="none"
                      stroke="url(#radialGradientColor)"
                      strokeWidth="4.5"
                      strokeDasharray={circumference}
                      initial={{ strokeDashoffset: circumference }}
                      animate={{ strokeDashoffset: offset }}
                      transition={{ duration: 1.2, ease: 'easeOut' }}
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="radialGradientColor" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {/* Central percentage tag */}
                  <span className="absolute text-[9px] font-mono font-black text-gray-800 dark:text-gray-100">
                    {ratio.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Progress Detail */}
              <div className="space-y-1.5 border-t border-black/5 dark:border-white/5 pt-3">
                <div className="flex justify-between text-xs font-semibold">
                  <div className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5 text-yellow-500" /> Ušteđeno:
                  </div>
                  <div className="text-gray-800 dark:text-white font-mono">
                    {(goal.currentAmount || 0).toLocaleString()} / <span className="text-purple-500">{(goal.targetAmount || 0).toLocaleString()}</span> {currencySymbol}
                  </div>
                </div>

                {/* Quick contribute button action bar */}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-gray-400 font-medium select-none">
                    Preporučeni tempo: <span className="text-gray-750 dark:text-gray-205 font-bold font-mono">{Math.round(((goal.targetAmount || 0) - (goal.currentAmount || 0)) / monthsLeft).toLocaleString()} {currencySymbol}/mesec</span>
                  </span>

                  <div className="flex items-center gap-2">
                    {/* Delete goal button */}
                    <button
                      onClick={() => {
                        triggerHaptic('heavy');
                        onDeleteGoal(goal.id);
                      }}
                      className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition active:scale-95 shadow-sm"
                      title="Obriši cilj"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedGoalId(isSelected ? null : goal.id);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#1a203c] text-[10px] font-extrabold text-[#6366f1] hover:bg-[#e4e9f4] shadow-sm transition active:scale-95 flex items-center gap-1"
                    >
                      <span>Dodeli novac</span> <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Interactive Deposit Slider panel */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="pt-3 border-t border-dashed border-gray-300 dark:border-gray-800 space-y-2 overflow-hidden"
                  >
                    <form onSubmit={(e) => handleDepositSubmit(e, goal.id)} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <div className="h-10 rounded-xl bg-[#e2e8f0] dark:bg-[#0d101e] px-3 flex items-center w-full shadow-inner">
                          <input
                            type="number"
                            placeholder="Iznos za štednju..."
                            value={depositAmount}
                            onChange={(e) => setDepositAmount(e.target.value)}
                            max={availableBalance}
                            className="bg-transparent text-xs text-gray-800 dark:text-white font-mono font-bold w-full focus:outline-none"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          className="h-10 px-4 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow hover:bg-emerald-600 transition active:scale-95 shrink-0"
                        >
                          DODELjUj
                        </button>
                      </div>
                      <span className="text-[10px] text-gray-400 leading-none block">
                        Dostupna sredstva sa bankovnog salda: <span className="text-emerald-500 font-bold font-mono">{(availableBalance || 0).toLocaleString()} {currencySymbol}</span>
                      </span>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          );
        })}
      </div>
    </div>
  );
}

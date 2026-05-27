import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, PiggyBank, Edit3, Save, Sliders, Sparkles, Check, AlertTriangle, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip } from 'recharts';
import { triggerHaptic } from '../utils/haptics';
import { BudgetLimit, Transaction } from '../types';

interface BudgetsSectionProps {
  budgets: BudgetLimit[];
  onUpdateBudget: (category: string, amount: number) => void;
  onDeleteBudget: (category: string) => void;
  transactions: Transaction[];
  currencySymbol: string;
}

export default function BudgetsSection({ budgets, onUpdateBudget, onDeleteBudget, transactions, currencySymbol }: BudgetsSectionProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Group real expense transactions by category
  const expenses = transactions.filter(tx => tx.type === 'expense');
  const categorySpends: { [key: string]: number } = {};

  expenses.forEach((tx) => {
    categorySpends[tx.category] = (categorySpends[tx.category] || 0) + (tx.amount || 0);
  });

  const handleStartEdit = (category: string, currentAmount: number) => {
    triggerHaptic('light');
    setEditingCategory(category);
    setEditValue(currentAmount.toString());
  };

  const handleSave = (category: string) => {
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed) && parsed >= 0) {
      triggerHaptic('success');
      onUpdateBudget(category, parsed);
      setEditingCategory(null);
    } else {
      triggerHaptic('error');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Upper header */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
          Granice budžeta
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Postavi i kontroliši maksimume potrošnje po kategorijama</p>
      </div>

      {/* Main Budget Grid list */}
      <div className="space-y-4">
        {budgets.map((budget) => {
          const spent = categorySpends[budget.category] || 0;
          const limit = budget.limitAmount || 0;
          const ratio = limit > 0 ? (spent / limit) * 100 : 0;
          const isOverLimit = spent > limit;
          const isWarning = spent > limit * 0.8 && spent <= limit;
          const isEditing = editingCategory === budget.category;

          return (
            <div
              key={budget.category}
              className={`p-5 rounded-[24px] bg-[#eef1f7] dark:bg-[#15192e] transition duration-300 ${
                isOverLimit 
                  ? 'shadow-[inset_0px_0px_15px_rgba(239,68,68,0.15),8px_8px_16px_rgba(239,68,68,0.05),-8px_-8px_16px_rgba(255,255,255,0.7)]' 
                  : 'shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.45),-8px_-8px_16px_rgba(255,255,255,0.01)]'
              } border border-white/20 dark:border-white/5 space-y-3`}
            >
              {/* Top row */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black font-sans text-gray-800 dark:text-white uppercase tracking-wider">
                    {budget.category}
                  </span>
                  
                  {isOverLimit && (
                    <motion.span
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className="bg-red-500/15 border border-red-500/20 text-red-500 text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-widest"
                    >
                      <ShieldAlert className="w-2.5 h-2.5" /> Prekoračeno
                    </motion.span>
                  )}

                  {isWarning && (
                    <span className="bg-amber-100 dark:bg-amber-950/40 text-amber-500 text-[9px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-widest">
                      <AlertTriangle className="w-2.5 h-2.5" /> Blizu limita
                    </span>
                  )}
                </div>

                {/* Edit controller toggles */}
                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <div className="flex items-center gap-1 bg-white dark:bg-[#0c0e1a] rounded-lg p-0.5 shadow-inner">
                      <input
                        type="number"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="w-16 bg-transparent text-center text-[10px] font-bold text-indigo-500 font-mono focus:outline-none"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSave(budget.category)}
                        className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          triggerHaptic('heavy');
                          onDeleteBudget(budget.category);
                        }}
                        className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center shadow-sm hover:scale-105 transition active:scale-95"
                        title="Obriši budžet"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleStartEdit(budget.category, limit)}
                        className="w-7 h-7 rounded-lg bg-[#eef1f7] dark:bg-[#1a203c] shadow-md flex items-center justify-center text-gray-500 hover:text-indigo-500 transition hover:scale-105"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Content layout: Left stats, Right visual Pie/donut chart */}
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="flex-1 w-full space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-medium text-gray-500 dark:text-gray-400">
                      <span>
                        Potrošeno: <span className="font-mono font-bold text-gray-700 dark:text-gray-200">{(spent || 0).toLocaleString()}</span> {currencySymbol}
                      </span>
                      <span>
                        Limit: <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{(limit || 0).toLocaleString()}</span> {currencySymbol}
                      </span>
                    </div>

                    {/* Main Progress Bar representing budget health */}
                    <div className="relative h-3 w-full bg-slate-200 dark:bg-black/25 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, ratio)}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className={`h-full rounded-full transition-colors duration-300 ${
                          isOverLimit 
                            ? 'bg-gradient-to-r from-red-600 to-rose-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' 
                            : isWarning 
                            ? 'bg-gradient-to-r from-amber-500 to-amber-400' 
                            : 'bg-gradient-to-r from-emerald-500 to-indigo-500'
                        }`}
                      />
                    </div>

                    {/* Consumption Percentage */}
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
                      <span>Procenat potrošnje:</span>
                      <span className={`font-bold ${isOverLimit ? 'text-red-500' : 'text-gray-500'}`}>
                        {ratio.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Side: Recharts circle progress breakdown */}
                <div className="w-[106px] h-[106px] shrink-0 flex items-center justify-center relative bg-white/40 dark:bg-black/15 p-1 rounded-2xl shadow-inner border border-white/50 dark:border-white/5 select-none">
                  <PieChart width={96} height={96}>
                    <Pie
                      data={[
                        { name: 'Potrošeno', value: spent, color: isOverLimit ? '#ef4444' : isWarning ? '#f59e0b' : '#6366f1' },
                        { name: 'Preostalo', value: Math.max(0, limit - spent), color: document.documentElement.classList.contains('dark') ? '#1e2444' : '#d1d5db' }
                      ]}
                      cx={48}
                      cy={48}
                      innerRadius={24}
                      outerRadius={36}
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={spent > 0 && Math.max(0, limit - spent) > 0 ? 3 : 0}
                      dataKey="value"
                      isAnimationActive={true}
                    >
                      {[
                        { name: 'Potrošeno', value: spent, color: isOverLimit ? '#ef4444' : isWarning ? '#f59e0b' : '#6366f1' },
                        { name: 'Preostalo', value: Math.max(0, limit - spent), color: document.documentElement.classList.contains('dark') ? '#1e2444' : '#d1d5db' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <text 
                      x={48} 
                      y={52} 
                      textAnchor="middle" 
                      className="text-[9px] font-mono font-bold fill-gray-800 dark:fill-white"
                      style={{ fontSize: '9px', fontWeight: 'bold' }}
                    >
                      {isOverLimit ? 'Višak' : `${ratio.toFixed(0)}%`}
                    </text>
                    <Tooltip
                      formatter={(value: any, name: any) => [`${value.toLocaleString()} ${currencySymbol}`, name]}
                      contentStyle={{
                        fontSize: '9px',
                        padding: '4px 6px',
                        background: '#15192e',
                        borderRadius: '6px',
                        border: 'none',
                        color: '#fff'
                      }}
                      itemStyle={{ color: '#fff' }}
                      labelStyle={{ display: 'none' }}
                    />
                  </PieChart>
                </div>
              </div>

              {/* Slider for lightning limits adjust */}
              <div className="pt-1.5 flex items-center gap-2">
                <Sliders className="w-3.5 h-3.5 text-gray-400" />
                <input
                  type="range"
                  min="5000"
                  max="150000"
                  step="5000"
                  value={limit}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    onUpdateBudget(budget.category, val);
                    triggerHaptic('light');
                  }}
                  className="w-full h-1 bg-gray-200 dark:bg-slate-800 rounded-lg accent-[#6366f1]"
                />
              </div>

            </div>
          );
        })}
      </div>

      {/* Advice widget footer */}
      <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 flex items-start gap-2.5 text-xs">
        <PiggyBank className="w-5 h-5 text-indigo-500 shrink-0" />
        <div>
          <span className="font-bold block mb-0.5">Savet za raspodelu</span>
          Pokušaj da držiš komunalne i računarske troškove fiksiranim, a fluktuirajuće kategorije poput zabave ili garderobe smanjiš na srazmerne nivoe.
        </div>
      </div>
    </div>
  );
}

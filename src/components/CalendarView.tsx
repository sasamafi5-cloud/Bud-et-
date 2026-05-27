import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar as LucideCalendar, ChevronLeft, ChevronRight, AlertCircle, ShoppingBag, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction } from '../types';

interface CalendarViewProps {
  transactions: Transaction[];
  currencySymbol: string;
}

export default function CalendarView({ transactions, currencySymbol }: CalendarViewProps) {
  // Use May 2026 as default month
  const [currentYear] = useState<number>(2026);
  const [currentMonthIndex] = useState<number>(4); // May (0-indexed)
  const monthName = 'Maj 2026';

  // State of selected day's transactions
  const [selectedDay, setSelectedDay] = useState<number | null>(24); // Defaults to May 24th

  // Days in May 2026 (starts on a Friday, 31 days)
  const startDayOffset = 4; // Friday in standard JS date offset (Mon=0, Tue=1, Wed=2, Thu=3, Fri=4, Sat=5, Sun=6)
  const daysInMonth = 31;

  // Track daily costs
  const getDailyTotals = (day: number) => {
    const formattedDate = `2026-05-${String(day).padStart(2, '0')}`;
    const dayTransactions = transactions.filter(t => t.date === formattedDate);
    const expenses = dayTransactions.filter(t => t.type === 'expense');
    const total = expenses.reduce((sum, t) => sum + (t.amount || 0), 0);
    return {
      total,
      list: dayTransactions
    };
  };

  // Calendar render helper arrays
  const calendarCells = [];
  // Empty blocks before Friday
  for (let i = 0; i < startDayOffset; i++) {
    calendarCells.push(null);
  }
  // Days of the month
  for (let d = 1; d <= daysInMonth; d++) {
    calendarCells.push(d);
  }

  // Get active selected list
  const selectedDayData = selectedDay ? getDailyTotals(selectedDay) : { total: 0, list: [] };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
            Kalendar troškova
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Mapiran dnevni intenzitet tvoje potrošnje</p>
        </div>

        {/* Small calendar header */}
        <div className="flex items-center gap-1 bg-[#eef1f7] dark:bg-[#15192e] px-3.5 py-1.5 rounded-xl shadow-md border border-white/20 dark:border-white/5">
          <LucideCalendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span className="text-xs font-bold text-gray-800 dark:text-gray-100">{monthName}</span>
        </div>
      </div>

      {/* Main Grid Calendar Card */}
      <div className="p-5 rounded-[30px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        {/* Days of week */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-black text-gray-400 uppercase tracking-widest border-b border-black/5 dark:border-white/5 pb-2">
          <span>Pon</span>
          <span>Uto</span>
          <span>Sre</span>
          <span>Čet</span>
          <span>Pet</span>
          <span>Sub</span>
          <span>Ned</span>
        </div>

        {/* Calendar Grid cells */}
        <div className="grid grid-cols-7 gap-2">
          {calendarCells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="opacity-0 cursor-default" />;
            }

            const { total } = getDailyTotals(day);
            const isSelected = selectedDay === day;

            // Decide styling color: green (0 or low), yellow/orange (low to mid), red (over 5000)
            let colorClass = 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/25 border border-emerald-500/10';
            if (total > 5000) {
              colorClass = 'bg-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-500/35 border border-red-500/25';
            } else if (total > 0) {
              colorClass = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 hover:bg-amber-500/30 border border-amber-500/20';
            }

            return (
              <motion.button
                key={`day-${day}`}
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedDay(day);
                }}
                whileTap={{ scale: 0.92 }}
                className={`aspect-square rounded-[14px] flex flex-col items-center justify-center p-1 relative transition duration-200 ${colorClass} ${
                  isSelected ? 'ring-2 ring-indigo-500 scale-[1.05] border-transparent z-10' : ''
                }`}
              >
                <span className="text-xs font-black font-mono">{day}</span>
                {total > 0 && (
                  <span className="text-[7px] font-extrabold block truncate max-w-full font-mono mt-0.5 scale-90 opacity-80 leading-none">
                    {total >= 1000 ? `${(total / 1000).toFixed(0)}k` : total}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Color Indicators Legend */}
        <div className="flex justify-between border-t border-black/5 dark:border-white/5 pt-3.5 text-[9px] font-extrabold uppercase tracking-wider text-gray-400">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/20" />
            <span>Bez / Mali trošak</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/20" />
            <span>Srednja potrošnja</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/20 animate-pulse" />
            <span>Preko 5k RSD</span>
          </div>
        </div>
      </div>

      {/* Detail panel of selected date */}
      <AnimatePresence mode="wait">
        {selectedDay && (
          <motion.div
            key={`detail-${selectedDay}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-3.5"
          >
            <div className="flex justify-between items-center border-b border-black/5 dark:border-white/5 pb-2">
              <span className="text-xs font-black font-sans text-gray-800 dark:text-gray-100 uppercase tracking-widest">
                Transakcije na dan: {selectedDay}. maj 2026.
              </span>
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 font-mono">
                Ukupan rashod: <span className="text-red-500 font-black">{(selectedDayData.total || 0).toLocaleString()}</span> {currencySymbol}
              </span>
            </div>

            {selectedDayData.list.length === 0 ? (
              <div className="py-6 text-center text-xs text-gray-400 flex flex-col items-center gap-1">
                <AlertCircle className="w-5 h-5 opacity-40" />
                <span>Nema zabeleženih kretanja za ovaj datum.</span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {selectedDayData.list.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3 bg-white dark:bg-[#1a203c] rounded-2xl flex items-center justify-between shadow-sm border border-black/5 dark:border-white/5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-xl text-xs font-bold shrink-0 ${
                        tx.type === 'income' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-gray-800 dark:text-white block">
                          {tx.title}
                        </span>
                        <span className="text-[9px] text-gray-400 font-medium font-sans">
                          {tx.category} • {tx.time} h
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-xs font-black font-mono block ${
                        tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}{(tx.amount || 0).toLocaleString()} {currencySymbol}
                      </span>
                      <span className="text-[9px] text-gray-400 block tracking-tight">
                        {tx.paymentMethod}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, CreditCard, Flame, Calendar, RefreshCw, Check, CheckCircle2, Trash2 } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Reminder } from '../types';
import { formatDate } from '../utils/dateFormatter';

interface RemindersSectionProps {
  reminders: Reminder[];
  onPayReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
  currencySymbol: string;
}

export default function RemindersSection({ reminders, onPayReminder, onDeleteReminder, currencySymbol }: RemindersSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'pending' | 'paid'>('pending');

  const filtered = reminders.filter((r) => r.status === activeFilter);

  const handlePay = (id: string) => {
    triggerHaptic('success');
    onPayReminder(id);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
            Podsetnici plaćanja
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Prati redovne račune, pretplate i rate bez zaboravljanja</p>
        </div>

        {/* Alarm and Ring Info */}
        <div className="relative w-9 h-9 bg-red-400/10 rounded-xl flex items-center justify-center text-red-500 animate-bounce cursor-pointer">
          <Bell className="w-5 h-5" />
          {reminders.filter((r) => r.status === 'pending').length > 0 && (
            <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-red-500 border-2 border-white dark:border-[#1a2035] text-[9px] font-black text-white flex items-center justify-center leading-none">
              {reminders.filter((r) => r.status === 'pending').length}
            </span>
          )}
        </div>
      </div>

      {/* Filter capsule tab */}
      <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-gray-200 dark:bg-[#0c0e1a] shadow-inner">
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveFilter('pending');
          }}
          className={`py-2 px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
            activeFilter === 'pending'
              ? 'bg-gradient-to-tr from-[#6366f1] to-[#4f46e5] text-white shadow-lg'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800'
          }`}
        >
          Predstojeći ({reminders.filter(r => r.status === 'pending').length})
        </button>
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveFilter('paid');
          }}
          className={`py-2 px-4 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
            activeFilter === 'paid'
              ? 'bg-gradient-to-tr from-[#6366f1] to-[#4f46e5] text-white shadow-lg'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800'
          }`}
        >
          Plaćeni ({reminders.filter(r => r.status === 'paid').length})
        </button>
      </div>

      {/* Grid of items */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="py-12 bg-[#eef1f7] dark:bg-[#15192e] rounded-3xl text-center text-xs text-gray-400 border border-dashed border-gray-300 dark:border-gray-800">
            Nema stavki u ovoj kategoriji. Sve je čisto!
          </div>
        ) : (
          filtered.map((reminder) => {
            let typeBadgeColor = 'bg-blue-500/10 text-blue-500';
            if (reminder.type === 'Računi') typeBadgeColor = 'bg-yellow-500/10 text-yellow-500';
            if (reminder.type === 'Rate') typeBadgeColor = 'bg-purple-500/10 text-purple-500';
            if (reminder.type === 'Dugovanja') typeBadgeColor = 'bg-red-500/10 text-red-500';

            return (
              <div
                key={reminder.id}
                className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[6px_6px_12px_rgba(163,177,198,0.45),-6px_-6px_12px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.55),-8px_-8px_16px_rgba(255,255,255,0.015)] border border-white/20 dark:border-white/5 flex items-center justify-between"
              >
                <div className="space-y-1.5 flex-1 pr-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold font-sans text-gray-800 dark:text-white block">
                      {reminder.title}
                    </span>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${typeBadgeColor}`}>
                      {reminder.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Rok: {formatDate(reminder.dueDate)}</span>
                    {reminder.repeat && (
                      <span className="flex items-center gap-0.5 font-sans lowercase">
                        • <RefreshCw className="w-2.5 h-2.5" /> {reminder.repeat}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right flex items-center gap-3.5">
                  <div className="space-y-0.5">
                    <span className="text-xs font-extrabold font-mono text-gray-800 dark:text-gray-100 block">
                      {(reminder.amount || 0).toLocaleString()} {currencySymbol}
                    </span>
                    <span className="text-[9px] text-gray-400 block tracking-tight uppercase">
                      {activeFilter === 'pending' ? 'Čeka na uplatu' : 'Izmireno'}
                    </span>
                  </div>

                  {activeFilter === 'pending' ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          triggerHaptic('heavy');
                          onDeleteReminder(reminder.id);
                        }}
                        className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition active:scale-95 shadow-sm"
                        title="Obriši"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handlePay(reminder.id)}
                        className="px-3.5 h-9 rounded-xl bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider hover:brightness-110 shadow-sm active:scale-95 transition flex items-center justify-center gap-1 shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" /> Plati
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          triggerHaptic('heavy');
                          onDeleteReminder(reminder.id);
                        }}
                        className="w-8 h-8 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition active:scale-95 shadow-sm"
                        title="Obriši"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Info Warning banner block */}
      <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300 flex items-start gap-2.5 text-xs">
        <Flame className="w-5 h-5 text-amber-500 shrink-0" />
        <div>
          <span className="font-bold block mb-0.5">Automatsko knjiženje</span>
          Klikom na dugme "Plati", aplikacija skida novac sa tvog stanja, knjiži rashod u listu transakcija pod odgovarajućim datumom i obeležava podsetnik kao izmiren za tekući ciklus.
        </div>
      </div>
    </div>
  );
}

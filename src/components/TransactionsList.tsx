import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, Trash2, Calendar, Clock, MapPin, Notebook, ArrowUpDown, ChevronDown } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction, TransactionType } from '../types';
import { formatDate } from '../utils/dateFormatter';

interface TransactionsListProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  currencySymbol: string;
}

export default function TransactionsList({
  transactions,
  onDeleteTransaction,
  currencySymbol,
}: TransactionsListProps) {
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('Sve');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Group unique categories for filter headers
  const categories = ['Sve', ...Array.from(new Set(transactions.map((t) => t.category || 'Ostalo')))];

  // Filtering actions
  const filtered = transactions.filter((tx) => {
    const matchesType = filterType === 'all' || tx.type === filterType;
    const matchesCategory = filterCategory === 'Sve' || (tx.category || 'Ostalo') === filterCategory;
    const matchesSearch =
      (tx.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.category || 'Ostalo').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tx.note && tx.note.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesType && matchesCategory && matchesSearch;
  });

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    triggerHaptic('heavy');
    onDeleteTransaction(id);
    if (expandedId === id) setExpandedId(null);
  };

  const handleToggleExpand = (id: string) => {
    triggerHaptic('light');
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
          Arhiva transakcija
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Pregled, pretraga i fino filtriranje svih prihoda i rashoda</p>
      </div>

      {/* Advanced Search Bar (Neumorphic slot) */}
      <div className="h-12 rounded-2xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.45)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] flex items-center px-4">
        <Search className="w-5 h-5 text-gray-400 mr-2 shrink-0" />
        <input
          type="text"
          placeholder="Pretraži transakcije, prodavnice, beleške..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 font-sans font-medium focus:outline-none placeholder-gray-400"
        />
        {searchQuery && (
          <button
            onClick={() => {
              triggerHaptic('light');
              setSearchQuery('');
            }}
            className="text-[10px] font-bold text-gray-400 hover:text-gray-650"
          >
            Poništi
          </button>
        )}
      </div>

      {/* Type Filter Capsules: All, Incomes, Expenses */}
      <div className="flex gap-2.5">
        {[
          { key: 'all', val: 'Sve' },
          { key: 'income', val: 'Prihodi' },
          { key: 'expense', val: 'Rashodi' }
        ].map((item) => {
          const isActive = filterType === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                triggerHaptic('light');
                setFilterType(item.key as any);
              }}
              className={`flex-1 h-10 rounded-xl font-bold uppercase text-[10px] tracking-widest transition duration-250 active:scale-95 ${
                isActive
                  ? 'bg-[#1b203c] text-white shadow-md'
                  : 'bg-[#eef1f7] dark:bg-[#15192e] text-gray-600 dark:text-gray-300 shadow-[4px_4px_8px_rgba(163,177,198,0.35),-4px_-4px_8px_rgba(255,255,255,0.7)] dark:shadow-[4px_4px_8px_rgba(0,0,0,0.4)]'
              }`}
            >
              {item.val}
            </button>
          );
        })}
      </div>

      {/* Category Horizontal Filter Row */}
      <div className="space-y-1.5 pb-1">
        <label className="text-[10px] uppercase font-black text-gray-400 tracking-wider block">Kategorija</label>
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {categories.map((cat) => {
            const isActive = filterCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  triggerHaptic('light');
                  setFilterCategory(cat);
                }}
                className={`px-4 py-2 rounded-xl text-[10px] font-extrabold whitespace-nowrap transition duration-200 shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-tr from-purple-500 to-indigo-600 text-white shadow'
                    : 'bg-[#eef1f7] dark:bg-[#15192e] text-gray-400 dark:text-gray-300 shadow-sm border border-black/5 dark:border-white/5'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main ledger list grid */}
      <div className="space-y-3.5">
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-gray-400 bg-[#eef1f7] dark:bg-[#15192e] rounded-3xl border border-dashed border-gray-300 dark:border-gray-800">
            Nema pronađenih transakcija sa ovim parametrima filtriranja.
          </div>
        ) : (
          filtered.map((tx) => {
            const isIncome = tx.type === 'income';
            const isExpanded = expandedId === tx.id;

            return (
              <div
                key={tx.id}
                onClick={() => handleToggleExpand(tx.id)}
                className="rounded-3xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[6px_6px_12px_rgba(163,177,198,0.45),-6px_-6px_12px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_12px_rgba(255,255,255,0.015)] border border-white/20 dark:border-white/5 overflow-hidden transition cursor-pointer"
              >
                {/* Main Row summary */}
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold leading-none shrink-0 ${
                      isIncome 
                        ? 'bg-emerald-500/10 text-emerald-500' 
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      <span className="text-[10px] font-black">{(tx.category || "Ostalo").substring(0, 2).toUpperCase()}</span>
                    </div>

                    <div>
                      <span className="text-xs font-extrabold text-gray-805 dark:text-white block truncate max-w-[160px]">
                        {tx.title}
                      </span>
                      <span className="text-[9px] text-gray-400 font-sans font-medium">
                        {tx.category} • {formatDate(tx.date)} • {tx.time}h
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <span className={`text-xs font-black font-mono block ${isIncome ? 'text-emerald-500' : 'text-red-500'}`}>
                        {isIncome ? '+' : '-'}{(tx.amount || 0).toLocaleString()} {currencySymbol}
                      </span>
                      <span className="text-[9px] text-gray-400 block tracking-tight">
                        {tx.paymentMethod}
                      </span>
                    </div>

                    <button
                      onClick={(e) => handleDelete(e, tx.id)}
                      className="w-7 h-7 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition active:scale-90 shrink-0"
                      title="Obriši"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    {/* Expand icon indicators */}
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded Details section */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4 border-t border-dashed border-gray-300 dark:border-gray-800 pt-3.5 space-y-3 bg-black/5 dark:bg-black/15 overflow-hidden"
                    >
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider">
                        <span className="flex items-center gap-1.5 font-sans"><Calendar className="w-3.5 h-3.5 text-indigo-500" /> Datum: {formatDate(tx.date)}</span>
                        <span className="flex items-center gap-1.5 font-sans"><Clock className="w-3.5 h-3.5 text-indigo-500" /> Vreme: {tx.time}</span>
                      </div>

                      {tx.location && (
                        <div className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-500" />
                          <span>Mesto: {tx.location.name}</span>
                        </div>
                      )}

                      {tx.note && (
                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#111424] text-[11px] text-gray-655 dark:text-gray-300 font-medium leading-relaxed shadow-inner flex gap-1.5 items-start">
                          <Notebook className="w-4 h-4 text-purple-500 shrink-0" />
                          <span>{tx.note}</span>
                        </div>
                      )}

                      {/* Receipt Image scan thumbnail preview */}
                      {tx.receiptImage && (
                        <div className="relative rounded-2xl overflow-hidden h-32 w-full shadow-md">
                          <img
                            referrerPolicy="no-referrer"
                            src={tx.receiptImage}
                            alt="Receipt slip preview thumbnail"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      {/* Delete action button */}
                      <div className="flex justify-end pt-2 border-t border-black/5 dark:border-white/5">
                        <button
                          onClick={(e) => handleDelete(e, tx.id)}
                          className="px-3.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-bold flex items-center gap-1 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> OBRIŠI TRANSAKCIJU
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

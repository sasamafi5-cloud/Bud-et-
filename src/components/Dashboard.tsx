import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Eye, EyeOff, Bell, ArrowUpRight, ArrowDownRight, TrendingUp, 
  Coins, ChevronRight, Sliders, Smartphone, Car, Plane, Home, 
  Laptop, Target, Sparkles, Navigation, Award, Volume2, Mic,
  Trash2, ShieldAlert, AlertTriangle
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction, BudgetLimit } from '../types';
import { formatDate } from '../utils/dateFormatter';
import CategoryD3Chart from './CategoryD3Chart';

interface DashboardProps {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  currencySymbol: string;
  onSelectTab: (tab: string) => void;
  onOpenAddModal: () => void;
  avatarImage?: string;
  avatarHue?: number;
  userName?: string;
  onDeleteTransaction?: (id: string) => void;
  onAddTransaction?: (tx: Omit<Transaction, 'id'>) => void;
  fontSizeScale?: number;
}

const CATEGORY_ICONS_MAPPING: Record<string, string> = {
  Hrana: 'Utensils',
  Gorivo: 'Fuel',
  Računi: 'Receipt',
  Zabava: 'PartyPopper',
  Kupovina: 'ShoppingBag',
  Zdravlje: 'Activity',
  Putovanja: 'Plane',
  Ostalo: 'HelpCircle'
};

const CATEGORY_COLORS: Record<string, string> = {
  Hrana: 'text-emerald-505 bg-emerald-500/10',
  Gorivo: 'text-amber-500 bg-amber-500/10',
  Računi: 'text-red-500 bg-red-500/10',
  Zabava: 'text-purple-500 bg-purple-500/10',
  Kupovina: 'text-blue-500 bg-blue-500/10',
  Zdravlje: 'text-pink-500 bg-pink-500/10',
  Putovanja: 'text-cyan-500 bg-cyan-500/10',
  Ostalo: 'text-gray-400 bg-gray-500/10'
};

export default function Dashboard({
  transactions,
  budgets,
  currencySymbol,
  onSelectTab,
  onOpenAddModal,
  avatarImage,
  avatarHue = 260,
  userName = 'Boško',
  onDeleteTransaction,
  onAddTransaction,
  fontSizeScale = 1.1,
}: DashboardProps) {
  // Eye balance privacy visibility state
  const [hideBalance, setHideBalance] = useState<boolean>(false);
  const [greetingText, setGreetingText] = useState<string>('Dobar dan');
  const [liveTime, setLiveTime] = useState<string>('12:05:00');

  // Quick direct add states
  const [activeQuickAdd, setActiveQuickAdd] = useState<'income' | 'expense' | null>(null);
  const [quickAmount, setQuickAmount] = useState<string>('');
  const [quickTitle, setQuickTitle] = useState<string>('');
  const [quickCategory, setQuickCategory] = useState<string>('Ostalo');

  // Trigger dynamic responsive greetings
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreetingText('Dobro jutro');
    else if (hr < 18) setGreetingText('Dobar dan');
    else setGreetingText('Dobro veče');

    // Live clock stream
    const clock = setInterval(() => {
      const t = new Date();
      setLiveTime(t.toLocaleTimeString('sr-RS', { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // Calculate stats
  const incomesList = transactions.filter((t) => t.type === 'income');
  const expensesList = transactions.filter((t) => t.type === 'expense');

  const totalIncomes = incomesList.reduce((sum, t) => sum + (t.amount || 0), 0);
  const totalExpenses = expensesList.reduce((sum, t) => sum + (t.amount || 0), 0);
  
  // Starting balance simulation
  const mainBalance = totalIncomes - totalExpenses;

  // Recent 4 transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime())
    .slice(0, 4);

  // Group budgets spent ratio
  const spentMap: Record<string, number> = {};
  expensesList.forEach((t) => {
    spentMap[t.category] = (spentMap[t.category] || 0) + (t.amount || 0);
  });

  const handleTogglePrivacy = () => {
    triggerHaptic('light');
    setHideBalance(!hideBalance);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Profile greeting Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Custom circular photo frame with reactive backlight glow */}
          <div 
            onClick={() => {
              triggerHaptic('light');
              onSelectTab('Profil');
            }}
            className="w-11 h-11 rounded-full p-0.5 shadow-md flex items-center justify-center relative z-10 cursor-pointer hover:scale-105 transition active:scale-95 animate-fade-in"
            style={{
              background: `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
            }}
          >
            {/* Dynamic Halo spot behind layout frame */}
            <div 
              className="absolute inset-0 rounded-full blur-xs opacity-60 pointer-events-none"
              style={{
                background: `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
              }}
            />
            <div className="w-full h-full rounded-full bg-slate-100 dark:bg-[#15192e] flex items-center justify-center text-xs overflow-hidden relative z-10">
              {avatarImage ? (
                <img src={avatarImage} alt="BJ Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="font-mono text-xs font-black animate-pulse" style={{ color: `hsl(${avatarHue}, 85%, 55%)` }}>
                  BJ
                </span>
              )}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1">
              <span 
                className="text-gray-500 dark:text-gray-400 font-medium transition-all"
                style={{ fontSize: `${12 * fontSizeScale}px` }}
              >
                {greetingText}, {userName}
              </span>
              <Sparkles className="w-3 h-3 text-yellow-500 animate-pulse" />
            </div>
            <h1 
              className="font-black text-gray-800 dark:text-gray-100 font-sans tracking-tight transition-all"
              style={{ fontSize: `${14 * fontSizeScale}px` }}
            >
              Moj Budžet sistem
            </h1>
          </div>
        </div>

        {/* System parameters indicator right */}
        <div className="text-right flex items-center gap-3">
          <div className="hidden sm:block">
            <span className="text-[10px] text-gray-400 font-mono block leading-none">24. maj 2026.</span>
            <span className="text-xs font-black font-mono text-gray-800 dark:text-gray-100">{liveTime}h</span>
          </div>

          <button
            onClick={() => {
              triggerHaptic('medium');
              alert('Nema novih sistemskih obaveštenja. Vaš račun je u potpunosti zaštićen.');
            }}
            className="w-9 h-9 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[4px_4px_8px_rgba(163,177,198,0.4),-4px_-4px_8px_rgba(255,255,255,0.8)] dark:shadow-[4px_4px_8px_rgba(0,0,0,0.4),-4px_-4px_8px_rgba(255,255,255,0.03)] flex items-center justify-center text-indigo-600 dark:text-gray-300 relative transition hover:scale-105 active:scale-95"
          >
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Luxury glowing Neumorphic balance card */}
      <div 
        className="p-6 rounded-[32px] shadow-xl relative overflow-hidden transition-all duration-300"
        style={{
          background: `linear-gradient(135deg, var(--color-main-card-from), var(--color-main-card-to))`,
          color: `var(--color-main-card-text)`,
        }}
      >
        {/* Subtle decorative background vector grids */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.2),transparent_55%)] pointer-events-none" />

        <div className="flex justify-between items-start relative z-10">
          <div>
            <span 
              className="font-bold text-indigo-200 uppercase tracking-widest block mb-1 transition-all"
              style={{ fontSize: `${10 * fontSizeScale}px` }}
            >
              Ukupan Saldo
            </span>
            <div className="flex items-center gap-2">
              <h2 
                className="font-black font-mono leading-none tracking-tight transition-all"
                style={{ fontSize: `${24 * fontSizeScale}px` }}
              >
                {hideBalance ? '••••••' : (mainBalance || 0).toLocaleString()}{' '}
                <span 
                  className="font-semibold transition-all"
                  style={{ fontSize: `${14 * fontSizeScale}px` }}
                >
                  {currencySymbol}
                </span>
              </h2>
              
              <button
                onClick={handleTogglePrivacy}
                className="p-1 text-indigo-200 hover:text-white transition rounded-full hover:bg-white/10"
              >
                {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Trend up label badge */}
          <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1 text-[9px] font-extrabold flex items-center gap-1 uppercase tracking-widest text-emerald-300 shadow-sm animate-pulse">
            <TrendingUp className="w-3.5 h-3.5" /> +12% Trend
          </div>
        </div>

        {/* Detailed Income vs Expense distribution within the same card */}
        <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-5 mt-5.5 relative z-10 select-none">
          {/* Income block */}
          <div 
            onClick={() => {
              triggerHaptic('medium');
              if (activeQuickAdd === 'income') {
                setActiveQuickAdd(null);
              } else {
                setActiveQuickAdd('income');
                setQuickAmount('');
                setQuickTitle('');
                setQuickCategory('Ostalo');
              }
            }}
            className={`flex items-center gap-2.5 cursor-pointer p-2 rounded-2xl transition duration-200 active:scale-95 ${
              activeQuickAdd === 'income' 
                ? 'bg-emerald-500/25 border border-emerald-500/40 shadow-sm' 
                : 'hover:bg-white/10 border border-transparent'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-emerald-500/25 flex items-center justify-center text-emerald-350 shrink-0">
              <ArrowDownRight className="w-4.5 h-4.5 text-emerald-300" />
            </div>
            <div>
              <span 
                className="text-indigo-200 block uppercase font-bold tracking-wider leading-none mb-1 transition-all"
                style={{ fontSize: `${10 * fontSizeScale}px` }}
              >
                Prihodi <span className="opacity-75" style={{ fontSize: `${8 * fontSizeScale}px` }}>(dodirni)</span>
              </span>
              <span 
                className="font-black font-mono transition-all"
                style={{ fontSize: `${12 * fontSizeScale}px` }}
              >
                {hideBalance ? '••••' : `+${(totalIncomes || 0).toLocaleString()}`} <span className="font-sans font-normal opacity-80" style={{ fontSize: `${9 * fontSizeScale}px` }}>{currencySymbol}</span>
              </span>
            </div>
          </div>

          {/* Expense block */}
          <div 
            onClick={() => {
              triggerHaptic('medium');
              if (activeQuickAdd === 'expense') {
                setActiveQuickAdd(null);
              } else {
                setActiveQuickAdd('expense');
                setQuickAmount('');
                setQuickTitle('');
                setQuickCategory('Hrana'); // Default category for expenses
              }
            }}
            className={`flex items-center gap-2.5 cursor-pointer p-2 border border-transparent rounded-2xl transition duration-200 active:scale-95 ${
              activeQuickAdd === 'expense' 
                ? 'bg-red-500/25 border-red-500/40 shadow-sm' 
                : 'hover:bg-white/10'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-red-500/25 flex items-center justify-center text-red-350 shrink-0">
              <ArrowUpRight className="w-4.5 h-4.5 text-red-300" />
            </div>
            <div>
              <span 
                className="text-indigo-200 block uppercase font-bold tracking-wider leading-none mb-1 transition-all"
                style={{ fontSize: `${10 * fontSizeScale}px` }}
              >
                Rashodi <span className="opacity-75" style={{ fontSize: `${8 * fontSizeScale}px` }}>(dodirni)</span>
              </span>
              <span 
                className="font-black font-mono transition-all"
                style={{ fontSize: `${12 * fontSizeScale}px` }}
              >
                {hideBalance ? '••••' : `-${(totalExpenses || 0).toLocaleString()}`} <span className="font-sans font-normal opacity-80" style={{ fontSize: `${9 * fontSizeScale}px` }}>{currencySymbol}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Quick Add Form */}
      <AnimatePresence mode="wait">
        {activeQuickAdd && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="p-5 rounded-[28px] bg-white dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-wider flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${activeQuickAdd === 'income' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500 animate-pulse'}`} />
                  {activeQuickAdd === 'income' ? 'Brzi unos prihoda' : 'Brzi unos rashoda'}
                </span>
                <button
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveQuickAdd(null);
                  }}
                  className="text-gray-400 hover:text-gray-650 dark:hover:text-white transition text-[10px] uppercase font-bold"
                >
                  Odustani
                </button>
              </div>

              {/* Form Input fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Amount input */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider">
                    Iznos ({currencySymbol})
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    autoFocus
                    value={quickAmount}
                    onChange={(e) => setQuickAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full py-2 px-3.5 text-xs font-black text-gray-805 dark:text-white bg-[#f3f6fa] dark:bg-[#0e1122] rounded-xl border border-gray-250 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                  />
                </div>

                {/* Title input */}
                <div className="space-y-1">
                  <label className="text-[9px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider">
                    Opis / Naslov
                  </label>
                  <input
                    type="text"
                    value={quickTitle}
                    onChange={(e) => setQuickTitle(e.target.value)}
                    placeholder={activeQuickAdd === 'income' ? 'Zarada, bonus...' : 'Kafa, supermarket...'}
                    className="w-full py-2 px-3.5 text-xs font-medium text-gray-805 dark:text-white bg-[#f3f6fa] dark:bg-[#0e1122] rounded-xl border border-gray-250 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              </div>

              {/* Quick Suggestion Tags based on type */}
              <div>
                <label className="text-[8.5px] uppercase font-black text-gray-400 dark:text-gray-500 tracking-wider block mb-1.5 select-none">
                  Brzi tagovi (Klikni za automatski naslov i kategoriju)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {activeQuickAdd === 'income' ? (
                    [
                      { title: 'Plata', cat: 'Ostalo' },
                      { title: 'Bonus', cat: 'Ostalo' },
                      { title: 'Džeparac', cat: 'Ostalo' },
                      { title: 'Poklon', cat: 'Ostalo' },
                      { title: 'Prodaja', cat: 'Ostalo' }
                    ].map((tag) => (
                      <button
                        key={tag.title}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setQuickTitle(tag.title);
                          setQuickCategory(tag.cat);
                        }}
                        className="py-1 px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-xl transition duration-150"
                      >
                        +{tag.title}
                      </button>
                    ))
                  ) : (
                    [
                      { title: 'Kafa', cat: 'Zabava' },
                      { title: 'Pekara', cat: 'Hrana' },
                      { title: 'Kućna klopa', cat: 'Hrana' },
                      { title: 'Maxi/Idea', cat: 'Hrana' },
                      { title: 'Benzin', cat: 'Gorivo' },
                      { title: 'Račun', cat: 'Računi' },
                      { title: 'Nove patike', cat: 'Kupovina' },
                      { title: 'Apoteka', cat: 'Zdravlje' }
                    ].map((tag) => (
                      <button
                        key={tag.title}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setQuickTitle(tag.title);
                          setQuickCategory(tag.cat);
                        }}
                        className="py-1 px-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[10px] font-bold rounded-xl transition duration-150"
                      >
                        -{tag.title}
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Category selector */}
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider">
                  Kategorija
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                  {Object.keys(CATEGORY_ICONS_MAPPING).map((catName) => {
                    const isSelected = quickCategory === catName;
                    return (
                      <button
                        key={catName}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setQuickCategory(catName);
                        }}
                        className={`py-1.5 px-0.5 rounded-lg text-[8.5px] font-bold transition flex flex-col items-center justify-center gap-1 ${
                          isSelected
                            ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm scale-102 font-black'
                            : 'bg-[#f3f6fa] dark:bg-[#0e1122] text-gray-500 dark:text-gray-400 hover:text-gray-750 hover:bg-gray-150 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate max-w-full px-1">{catName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="button"
                onClick={() => {
                  const parsedAmount = parseFloat(quickAmount);
                  if (isNaN(parsedAmount) || parsedAmount <= 0) {
                    triggerHaptic('warning');
                    alert("Molimo unesite ispravan iznos veći od 0.");
                    return;
                  }
                  
                  const todayStr = new Date().toISOString().split('T')[0];
                  const currTimeStr = new Date().toTimeString().split(' ')[0].slice(0, 5);

                  triggerHaptic('success');
                  if (onAddTransaction) {
                    onAddTransaction({
                      title: quickTitle.trim() || (activeQuickAdd === 'income' ? 'Brzi prihod' : 'Brzi rashod'),
                      type: activeQuickAdd,
                      amount: parsedAmount,
                      category: quickCategory,
                      paymentMethod: activeQuickAdd === 'income' ? 'Online' : 'Kartica',
                      note: 'Uneto preko brze forme na početnoj.',
                      date: todayStr,
                      time: currTimeStr
                    });
                  }
                  
                  // Reset states and exit
                  setQuickAmount('');
                  setQuickTitle('');
                  setActiveQuickAdd(null);
                }}
                className={`w-full py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider transition hover:brightness-105 active:scale-98 shadow-md duration-150 text-white ${
                  activeQuickAdd === 'income' 
                    ? 'bg-emerald-500 shadow-emerald-500/10' 
                    : 'bg-indigo-600 shadow-indigo-600/10'
                }`}
              >
                Upiši {activeQuickAdd === 'income' ? 'Prihod' : 'Rashod'} Odmah
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sparkline Custom Vector Line Chart - Day By Day May overview */}
      <div className="p-5 rounded-[30px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-3.5">
        <div className="flex justify-between items-center text-xs font-bold">
          <span className="text-gray-805 dark:text-gray-300 uppercase tracking-widest text-[10px]">
            Statistika kretanja (Brzi pregled)
          </span>
          <span className="text-[10px] text-gray-400 font-mono">Maj 24.</span>
        </div>

        {/* Beautiful Hand-coded Pure SVG Vector Sparkline chart */}
        <div className="w-full h-24 relative">
          <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartGlowArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(99,102,241,0.25)" />
                <stop offset="100%" stopColor="rgba(99,102,241,0.0)" />
              </linearGradient>
              <linearGradient id="chartStrokeGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#818cf8" />
                <stop offset="50%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>

            {/* Custom high-fidelity spline path representing beautiful transaction ups and downs */}
            {/* points: (0, 80), (50, 60), (100, 75), (150, 30), (200, 50), (250, 20), (300, 45) */}
            <path
              d="M 0 80 Q 25 70 50 60 T 100 75 T 150 30 T 200 50 T 250 20 T 300 45"
              fill="none"
              stroke="url(#chartStrokeGradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Glowing fill pattern area underneath path */}
            <path
              d="M 0 80 Q 25 70 50 60 T 100 75 T 150 30 T 200 50 T 250 20 T 300 45 L 300 100 L 0 100 Z"
              fill="url(#chartGlowArea)"
            />

            {/* Soft grid line indicators */}
            <line x1="0" y1="50" x2="300" y2="50" stroke="rgba(0,0,0,0.03)" strokeWidth="1" strokeDasharray="4" />
          </svg>
          
          {/* Animated pulsing dot on highest peak point of spending curve */}
          <div className="absolute top-[20%] left-[83%] flex h-3 w-3 -translate-x-1/2 -translate-y-1/2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
          </div>
        </div>

        {/* Legend labels */}
        <div className="flex justify-between text-[9px] font-extrabold uppercase tracking-widest text-gray-400">
          <span>01. Maj</span>
          <span>10. Maj</span>
          <span>20. Maj</span>
          <span>31. Maj</span>
        </div>
      </div>

      {/* 3D Dynamic Category Expenses Pie Chart with D3.js */}
      <CategoryD3Chart transactions={transactions} currencySymbol={currencySymbol} />

      {/* Recent Transactions List header */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black uppercase tracking-widest text-gray-800 dark:text-gray-200">
            Nedavne transakcije
          </h3>
          <button
            onClick={() => {
              triggerHaptic('light');
              onSelectTab('Transakcije');
            }}
            className="text-[10px] font-extrabold text-[#6366f1] hover:underline flex items-center"
          >
            Pogledaj sve <ChevronRight className="w-3 h-3" />
          </button>
        </div>

        {/* Trans list container */}
        <div className="space-y-2.5">
          {recentTransactions.map((tx) => {
            const isIncome = tx.type === 'income';
            return (
              <div
                key={tx.id}
                className="p-3.5 bg-[#eef1f7] dark:bg-[#15192e] shadow-[4px_4px_8px_rgba(163,177,198,0.3),-4px_-4px_8px_rgba(255,255,255,0.7)] dark:shadow-[4px_4px_10px_rgba(0,0,0,0.45),-4px_-4px_8px_rgba(255,255,255,0.01)] rounded-2xl flex items-center justify-between border border-white/10 dark:border-white/5"
              >
                <div className="flex items-center gap-3">
                  {/* Category icon container with custom colors mapped */}
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    CATEGORY_COLORS[tx.category || "Ostalo"] || 'bg-gray-200 text-gray-500'
                  }`}>
                    {/* Simplified textual or initial icon fallback representation */}
                    <span className="scale-95 text-[10px] font-extrabold">
                      {(tx.category || "Ostalo").substring(0, 2).toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <span 
                      className="text-xs font-bold text-gray-800 dark:text-gray-150 block truncate max-w-[150px] transition-all"
                      style={{ fontSize: `${12 * fontSizeScale}px` }}
                    >
                      {tx.title}
                    </span>
                    <span 
                      className="text-[9px] text-gray-400 font-medium font-sans transition-all"
                      style={{ fontSize: `${9 * fontSizeScale}px` }}
                    >
                      {tx.category} • {formatDate(tx.date)} • {tx.time}h
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <span 
                      className={`font-black font-mono block transition-all ${
                        isIncome ? 'text-emerald-500' : 'text-red-500'
                      }`}
                      style={{ fontSize: `${12 * fontSizeScale}px` }}
                    >
                      {isIncome ? '+' : '-'}{(tx.amount || 0).toLocaleString()}{' '}
                      <span 
                        className="font-sans font-medium transition-all"
                        style={{ fontSize: `${10 * fontSizeScale}px` }}
                      >
                        {currencySymbol}
                      </span>
                    </span>
                    <span 
                      className="text-gray-450 block font-light transition-all"
                      style={{ fontSize: `${9 * fontSizeScale}px` }}
                    >
                      {tx.paymentMethod}
                    </span>
                  </div>

                  {onDeleteTransaction && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic('heavy');
                        onDeleteTransaction(tx.id);
                      }}
                      className="w-7 h-7 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center justify-center transition active:scale-90 shrink-0"
                      title="Obriši"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Budget Limit warning quick panels */}
      <div className="space-y-3 pt-2">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-800 dark:text-gray-200 px-1 flex items-center gap-1.5">
          <span>Kritični Limiti Budžeta</span>
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {budgets.slice(0, 2).map((b) => {
            const spent = spentMap[b.category] || 0;
            const ratio = Math.min(100, b.limitAmount > 0 ? (spent / b.limitAmount) * 100 : 0);
            const isDanger = spent > b.limitAmount;
            const isWarning = !isDanger && ratio >= 80;

            return (
              <div
                key={b.category}
                className="p-4 bg-[#eef1f7] dark:bg-[#15192e] shadow-sm rounded-2xl border border-white/5 space-y-2 relative overflow-hidden"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {isDanger ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-red-500 shrink-0 ShieldAlert animate-pulse" />
                    ) : isWarning ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 animate-pulse" />
                    ) : null}
                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase truncate">
                      {b.category}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono font-black shrink-0 ${isDanger ? 'text-red-500' : isWarning ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {ratio.toFixed(0)}%
                  </span>
                </div>
                {/* Micro progress bar with smooth transition animating from width 0 */}
                <div className="h-1.5 w-full bg-slate-200 dark:bg-black/20 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${ratio}%` }}
                    transition={{ duration: 1.0, ease: 'easeOut' }}
                    className={`h-full rounded-full ${
                      isDanger 
                        ? 'bg-gradient-to-r from-red-600 to-rose-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]' 
                        : isWarning
                        ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                        : 'bg-gradient-to-r from-emerald-500 to-[#6366f1]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

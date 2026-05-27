import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, ListIcon, PlusCircle, BarChart3, User, Settings, Sparkles 
} from 'lucide-react';

// Custom Sub-components
import Dashboard from './components/Dashboard';
import TransactionsList from './components/TransactionsList';
import Analytics from './components/Analytics';
import BudgetsSection from './components/BudgetsSection';
import SavingsGoals from './components/SavingsGoals';
import CalendarView from './components/CalendarView';
import RemindersSection from './components/RemindersSection';
import ProfileView from './components/ProfileView';
import SettingsView from './components/SettingsView';
import AddTransactionModal from './components/AddTransactionModal';
import AIAssistant from './components/AIAssistant';

// Types & Mock Data
import { Transaction, BudgetLimit, SavingsGoal, Reminder, ThemeMode, CurrencySymbol } from './types';
import { 
  INITIAL_TRANSACTIONS, INITIAL_BUDGET_LIMITS, 
  INITIAL_SAVINGS_GOALS, INITIAL_REMINDERS 
} from './mockData';
import { triggerHaptic } from './utils/haptics';
import { safeStorage } from './utils/safeStorage';

export default function App() {
  // Core states
  const [activeTab, setActiveTab] = useState<string>('Početna');
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);
  
  // Custom preference states (storing offline)
  const [themeMode, setThemeMode] = useState<ThemeMode>('light');
  const [currencySymbol, setCurrencySymbol] = useState<CurrencySymbol>('RSD');

  // Ledger lists states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<BudgetLimit[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Avatar custom upload and backlight hue color regulator states
  const [avatarImage, setAvatarImage] = useState<string>('');
  const [avatarHue, setAvatarHue] = useState<number>(260);
  const [avatarGlowOpacity, setAvatarGlowOpacity] = useState<number>(60);
  const [avatarGlowSize, setAvatarGlowSize] = useState<number>(120);

  const [avatarBorderless, setAvatarBorderless] = useState<boolean>(() => {
    return safeStorage.getItem('avatar_borderless') !== 'false'; // Defaults to TRUE for a premium outline-free experience
  });
  const [disableSpeechBubbles, setDisableSpeechBubbles] = useState<boolean>(() => {
    return safeStorage.getItem('disable_speech_bubbles') === 'true';
  });
  const [avatarScale, setAvatarScale] = useState<number>(() => {
    const val = safeStorage.getItem('avatar_scale');
    return val ? parseFloat(val) : 1.0;
  });
  const [avatarOpacityState, setAvatarOpacityState] = useState<number>(() => {
    const val = safeStorage.getItem('avatar_opacity_state');
    return val ? parseFloat(val) : 0.95;
  });
  const [useRobotFace, setUseRobotFace] = useState<boolean>(() => {
    return safeStorage.getItem('use_robot_face') === 'true';
  });

  // User name customizer state (greetings & profiles)
  const [userName, setUserName] = useState<string>(() => {
    return safeStorage.getItem('moj_budzet_username') || 'Boško';
  });

  // Color customization states (for elements, card background, card texts and numbers)
  const [colorMainCardFrom, setColorMainCardFrom] = useState<string>(() => {
    return safeStorage.getItem('color_main_from') || '#6366f1';
  });
  const [colorMainCardTo, setColorMainCardTo] = useState<string>(() => {
    return safeStorage.getItem('color_main_to') || '#4338ca';
  });
  const [colorMainCardText, setColorMainCardText] = useState<string>(() => {
    return safeStorage.getItem('color_main_text') || '#ffffff';
  });
  const [colorCardBgLight, setColorCardBgLight] = useState<string>(() => {
    return safeStorage.getItem('color_card_bg_light') || '#eef1f7';
  });
  const [colorCardBgDark, setColorCardBgDark] = useState<string>(() => {
    return safeStorage.getItem('color_card_bg_dark') || '#15192e';
  });
  const [colorTextLight, setColorTextLight] = useState<string>(() => {
    return safeStorage.getItem('color_text_light') || '#1f2937';
  });
  const [colorTextDark, setColorTextDark] = useState<string>(() => {
    return safeStorage.getItem('color_text_dark') || '#f3f4f6';
  });
  const [colorNumberLight, setColorNumberLight] = useState<string>(() => {
    return safeStorage.getItem('color_num_light') || '#111827';
  });
  const [colorNumberDark, setColorNumberDark] = useState<string>(() => {
    return safeStorage.getItem('color_num_dark') || '#f9fafb';
  });

  // Interactive global Font Size Scaling
  const [fontSizeScale, setFontSizeScale] = useState<number>(() => {
    return Number(safeStorage.getItem('dashboard_font_scale') || '1.1');
  });

  const saveFontSizeScale = (val: number) => {
    setFontSizeScale(val);
    safeStorage.setItem('dashboard_font_scale', String(val));
  };

  // 3D Neumorphic Customizer states
  const [neuOffset, setNeuOffset] = useState<number>(8);
  const [neuBlur, setNeuBlur] = useState<number>(16);
  const [neuRadius, setNeuRadius] = useState<number>(26);
  const [neuBorder, setNeuBorder] = useState<number>(1);
  const [neuIntensity, setNeuIntensity] = useState<number>(100);

  // 3D Neumorphic Inset Customizer states (Uvreze / Unutrašnje senke)
  const [neuInsetOffset, setNeuInsetOffset] = useState<number>(6);
  const [neuInsetBlur, setNeuInsetBlur] = useState<number>(12);
  const [neuInsetRadius, setNeuInsetRadius] = useState<number>(20);
  const [neuInsetBorder, setNeuInsetBorder] = useState<number>(1);
  const [neuInsetIntensity, setNeuInsetIntensity] = useState<number>(100);

  // 1. Initial State Hydration (Offline LocalStorage persistence)
  useEffect(() => {
    // Theme Preference
    const storedTheme = safeStorage.getItem('theme_mode') as ThemeMode;
    if (storedTheme) setThemeMode(storedTheme);

    // Currency Preference
    const storedCurrency = safeStorage.getItem('currency_symbol') as CurrencySymbol;
    if (storedCurrency) setCurrencySymbol(storedCurrency);

    // Avatar configuration
    const storedAvatar = safeStorage.getItem('moj_budzet_avatar');
    if (storedAvatar) setAvatarImage(storedAvatar);

    const storedHue = safeStorage.getItem('moj_budzet_avatar_hue');
    if (storedHue) setAvatarHue(Number(storedHue));

    const storedOpacity = safeStorage.getItem('moj_budzet_avatar_opacity');
    if (storedOpacity) setAvatarGlowOpacity(Number(storedOpacity));

    const storedSize = safeStorage.getItem('moj_budzet_avatar_size');
    if (storedSize) setAvatarGlowSize(Number(storedSize));

    // Neumorphic parameters offline load
    const storedOffset = safeStorage.getItem('neu_offset');
    if (storedOffset) setNeuOffset(Number(storedOffset));

    const storedBlur = safeStorage.getItem('neu_blur');
    if (storedBlur) setNeuBlur(Number(storedBlur));

    const storedRadius = safeStorage.getItem('neu_radius');
    if (storedRadius) setNeuRadius(Number(storedRadius));

    const storedBorder = safeStorage.getItem('neu_border');
    if (storedBorder) setNeuBorder(Number(storedBorder));

    const storedIntensity = safeStorage.getItem('neu_intensity');
    if (storedIntensity) setNeuIntensity(Number(storedIntensity));

    // Neumorphic Inset parameters offline load
    const storedInsetOffset = safeStorage.getItem('neu_inset_offset');
    if (storedInsetOffset) setNeuInsetOffset(Number(storedInsetOffset));

    const storedInsetBlur = safeStorage.getItem('neu_inset_blur');
    if (storedInsetBlur) setNeuInsetBlur(Number(storedInsetBlur));

    const storedInsetRadius = safeStorage.getItem('neu_inset_radius');
    if (storedInsetRadius) setNeuInsetRadius(Number(storedInsetRadius));

    const storedInsetBorder = safeStorage.getItem('neu_inset_border');
    if (storedInsetBorder) setNeuInsetBorder(Number(storedInsetBorder));

    const storedInsetIntensity = safeStorage.getItem('neu_inset_intensity');
    if (storedInsetIntensity) setNeuInsetIntensity(Number(storedInsetIntensity));

    // Transactions list
    const storedTx = safeStorage.getItem('moj_budzet_tx');
    if (storedTx) {
      setTransactions(JSON.parse(storedTx));
    } else {
      setTransactions(INITIAL_TRANSACTIONS);
      safeStorage.setItem('moj_budzet_tx', JSON.stringify(INITIAL_TRANSACTIONS));
    }

    // Budgets Limit list
    const storedBudgets = safeStorage.getItem('moj_budzet_budgets');
    if (storedBudgets) {
      setBudgets(JSON.parse(storedBudgets));
    } else {
      setBudgets(INITIAL_BUDGET_LIMITS);
      safeStorage.setItem('moj_budzet_budgets', JSON.stringify(INITIAL_BUDGET_LIMITS));
    }

    // Savings Goal list
    const storedGoals = safeStorage.getItem('moj_budzet_goals');
    if (storedGoals) {
      setGoals(JSON.parse(storedGoals));
    } else {
      setGoals(INITIAL_SAVINGS_GOALS);
      safeStorage.setItem('moj_budzet_goals', JSON.stringify(INITIAL_SAVINGS_GOALS));
    }

    // Paid remind lists
    const storedReminders = safeStorage.getItem('moj_budzet_reminders');
    if (storedReminders) {
      setReminders(JSON.parse(storedReminders));
    } else {
      setReminders(INITIAL_REMINDERS);
      safeStorage.setItem('moj_budzet_reminders', JSON.stringify(INITIAL_REMINDERS));
    }
  }, []);

  // Sync state changes to localStorage
  const saveTransactions = (newList: Transaction[]) => {
    setTransactions(newList);
    safeStorage.setItem('moj_budzet_tx', JSON.stringify(newList));
  };

  const saveBudgets = (newList: BudgetLimit[]) => {
    setBudgets(newList);
    safeStorage.setItem('moj_budzet_budgets', JSON.stringify(newList));
  };

  const saveGoals = (newList: SavingsGoal[]) => {
    setGoals(newList);
    safeStorage.setItem('moj_budzet_goals', JSON.stringify(newList));
  };

  const saveReminders = (newList: Reminder[]) => {
    setReminders(newList);
    safeStorage.setItem('moj_budzet_reminders', JSON.stringify(newList));
  };

  const saveAvatarImage = (image: string) => {
    setAvatarImage(image);
    safeStorage.setItem('moj_budzet_avatar', image);
  };

  const saveAvatarHue = (hue: number) => {
    setAvatarHue(hue);
    safeStorage.setItem('moj_budzet_avatar_hue', String(hue));
  };

  const saveAvatarOpacity = (opacity: number) => {
    setAvatarGlowOpacity(opacity);
    safeStorage.setItem('moj_budzet_avatar_opacity', String(opacity));
  };

  const saveAvatarSize = (size: number) => {
    setAvatarGlowSize(size);
    safeStorage.setItem('moj_budzet_avatar_size', String(size));
  };

  const saveAvatarBorderless = (val: boolean) => {
    setAvatarBorderless(val);
    safeStorage.setItem('avatar_borderless', String(val));
    triggerHaptic('light');
  };

  const saveDisableSpeechBubbles = (val: boolean) => {
    setDisableSpeechBubbles(val);
    safeStorage.setItem('disable_speech_bubbles', String(val));
    triggerHaptic('light');
  };

  const saveAvatarScale = (val: number) => {
    setAvatarScale(val);
    safeStorage.setItem('avatar_scale', String(val));
  };

  const saveAvatarOpacityState = (val: number) => {
    setAvatarOpacityState(val);
    safeStorage.setItem('avatar_opacity_state', String(val));
  };

  const saveUseRobotFace = (val: boolean) => {
    setUseRobotFace(val);
    safeStorage.setItem('use_robot_face', String(val));
    triggerHaptic('light');
  };

  const saveNeuOffset = (val: number) => {
    setNeuOffset(val);
    safeStorage.setItem('neu_offset', String(val));
  };

  const saveNeuBlur = (val: number) => {
    setNeuBlur(val);
    safeStorage.setItem('neu_blur', String(val));
  };

  const saveNeuRadius = (val: number) => {
    setNeuRadius(val);
    safeStorage.setItem('neu_radius', String(val));
  };

  const saveNeuBorder = (val: number) => {
    setNeuBorder(val);
    safeStorage.setItem('neu_border', String(val));
  };

  const saveNeuIntensity = (val: number) => {
    setNeuIntensity(val);
    safeStorage.setItem('neu_intensity', String(val));
  };

  const saveNeuInsetOffset = (val: number) => {
    setNeuInsetOffset(val);
    safeStorage.setItem('neu_inset_offset', String(val));
  };

  const saveNeuInsetBlur = (val: number) => {
    setNeuInsetBlur(val);
    safeStorage.setItem('neu_inset_blur', String(val));
  };

  const saveNeuInsetRadius = (val: number) => {
    setNeuInsetRadius(val);
    safeStorage.setItem('neu_inset_radius', String(val));
  };

  const saveNeuInsetBorder = (val: number) => {
    setNeuInsetBorder(val);
    safeStorage.setItem('neu_inset_border', String(val));
  };

  const saveNeuInsetIntensity = (val: number) => {
    setNeuInsetIntensity(val);
    safeStorage.setItem('neu_inset_intensity', String(val));
  };

  const saveUserName = (val: string) => {
    setUserName(val);
    safeStorage.setItem('moj_budzet_username', val);
  };

  const saveColorMainCardFrom = (val: string) => {
    setColorMainCardFrom(val);
    safeStorage.setItem('color_main_from', val);
  };

  const saveColorMainCardTo = (val: string) => {
    setColorMainCardTo(val);
    safeStorage.setItem('color_main_to', val);
  };

  const saveColorMainCardText = (val: string) => {
    setColorMainCardText(val);
    safeStorage.setItem('color_main_text', val);
  };

  const saveColorCardBgLight = (val: string) => {
    setColorCardBgLight(val);
    safeStorage.setItem('color_card_bg_light', val);
  };

  const saveColorCardBgDark = (val: string) => {
    setColorCardBgDark(val);
    safeStorage.setItem('color_card_bg_dark', val);
  };

  const saveColorTextLight = (val: string) => {
    setColorTextLight(val);
    safeStorage.setItem('color_text_light', val);
  };

  const saveColorTextDark = (val: string) => {
    setColorTextDark(val);
    safeStorage.setItem('color_text_dark', val);
  };

  const saveColorNumberLight = (val: string) => {
    setColorNumberLight(val);
    safeStorage.setItem('color_num_light', val);
  };

  const saveColorNumberDark = (val: string) => {
    setColorNumberDark(val);
    safeStorage.setItem('color_num_dark', val);
  };

  // Compile real-time style overrides in :root context
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--neu-offset', `${neuOffset}px`);
    root.style.setProperty('--neu-blur', `${neuBlur}px`);
    root.style.setProperty('--neu-radius', `${neuRadius}px`);
    root.style.setProperty('--neu-border', `${neuBorder}px`);
    
    // Scale shadows color intensity using the custom intensity percentages to make the shadows lighter or deeper!
    const alphaLight = (0.45 * neuIntensity) / 100;
    const alphaDark = (0.50 * neuIntensity) / 100;
    const alphaGlowLight = (0.85 * neuIntensity) / 100;
    const alphaGlowDark = (0.02 * neuIntensity) / 100;
    
    root.style.setProperty('--neu-color-shadow-light', `rgba(163, 177, 198, ${alphaLight})`);
    root.style.setProperty('--neu-color-shadow-dark', `rgba(0, 0, 0, ${alphaDark})`);
    root.style.setProperty('--neu-color-glow-light', `rgba(255, 255, 255, ${alphaGlowLight})`);
    root.style.setProperty('--neu-color-glow-dark', `rgba(255, 255, 255, ${alphaGlowDark})`);

    // Inset 3D Variables (Uvreze)
    root.style.setProperty('--neu-inset-offset', `${neuInsetOffset}px`);
    root.style.setProperty('--neu-inset-blur', `${neuInsetBlur}px`);
    root.style.setProperty('--neu-inset-radius', `${neuInsetRadius}px`);
    root.style.setProperty('--neu-inset-border', `${neuInsetBorder}px`);

    const alphaInsetLight = (0.45 * neuInsetIntensity) / 100;
    const alphaInsetDark = (0.55 * neuInsetIntensity) / 100;
    const alphaInsetGlowLight = (0.80 * neuInsetIntensity) / 100;
    const alphaInsetGlowDark = (0.03 * neuInsetIntensity) / 100;

    root.style.setProperty('--neu-color-inset-shadow-light', `rgba(163, 177, 198, ${alphaInsetLight})`);
    root.style.setProperty('--neu-color-inset-shadow-dark', `rgba(0, 0, 0, ${alphaInsetDark})`);
    root.style.setProperty('--neu-color-inset-glow-light', `rgba(255, 255, 255, ${alphaInsetGlowLight})`);
    root.style.setProperty('--neu-color-inset-glow-dark', `rgba(255, 255, 255, ${alphaInsetGlowDark})`);

    // Dynamic Customizable values
    root.style.setProperty('--color-main-card-from', colorMainCardFrom);
    root.style.setProperty('--color-main-card-to', colorMainCardTo);
    root.style.setProperty('--color-main-card-text', colorMainCardText);
    root.style.setProperty('--neu-card-bg-light', colorCardBgLight);
    root.style.setProperty('--neu-card-bg-dark', colorCardBgDark);
    root.style.setProperty('--color-main-text-light', colorTextLight);
    root.style.setProperty('--color-main-text-dark', colorTextDark);
    root.style.setProperty('--color-main-number-light', colorNumberLight);
    root.style.setProperty('--color-main-number-dark', colorNumberDark);
  }, [
    neuOffset, neuBlur, neuRadius, neuBorder, neuIntensity,
    neuInsetOffset, neuInsetBlur, neuInsetRadius, neuInsetBorder, neuInsetIntensity,
    colorMainCardFrom, colorMainCardTo, colorMainCardText, colorCardBgLight, colorCardBgDark,
    colorTextLight, colorTextDark, colorNumberLight, colorNumberDark
  ]);

  // 2. Automated Dark Theme / System preference watcher
  useEffect(() => {
    const rootEl = window.document.documentElement;
    if (themeMode === 'dark') {
      rootEl.classList.add('dark');
    } else if (themeMode === 'light') {
      rootEl.classList.remove('dark');
    } else {
      // Auto follow systems preference mapping
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      if (mediaQuery.matches) {
        rootEl.classList.add('dark');
      } else {
        rootEl.classList.remove('dark');
      }

      const listener = (e: MediaQueryListEvent) => {
        if (e.matches) rootEl.classList.add('dark');
        else rootEl.classList.remove('dark');
      };

      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [themeMode]);

  // Handle adding transactions
  const handleSaveAddTransaction = (newTxData: Omit<Transaction, 'id'>) => {
    const freshTx: Transaction = {
      ...newTxData,
      id: `tx-user-${Date.now()}`
    };
    const freshList = [freshTx, ...transactions];
    saveTransactions(freshList);
  };

  // Handle deletions of transactions
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    saveTransactions(updated);
  };

  // Handle deletions of savings goals
  const handleDeleteGoal = (id: string) => {
    const updated = goals.filter((g) => g.id !== id);
    saveGoals(updated);
  };

  // Handle deletions of reminders
  const handleDeleteReminder = (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    saveReminders(updated);
  };

  // Handle deletions of budget limits
  const handleDeleteBudget = (category: string) => {
    const updated = budgets.filter((b) => b.category !== category);
    saveBudgets(updated);
  };

  // Handle updating custom budgets limits
  const handleUpdateBudget = (category: string, amount: number) => {
    const updated = budgets.map((b) => {
      if (b.category === category) {
        return { ...b, limitAmount: amount };
      }
      return b;
    });
    saveBudgets(updated);
  };

  // Handle adding custom savings goal
  const handleAddSavingsGoal = (newGoal: Omit<SavingsGoal, 'id'>) => {
    const freshGoal: SavingsGoal = {
      ...newGoal,
      id: `goal-${Date.now()}`
    };
    saveGoals([...goals, freshGoal]);
  };

  // Handle saving goal contributions directly from wallet balance
  const handleContributeSavings = (goalId: string, amount: number) => {
    // Dedicate a mock internal expense representing savings transfer
    const selectedGoal = goals.find((g) => g.id === goalId);
    if (!selectedGoal) return;

    // Create an expense
    const autoExpense: Transaction = {
      id: `tx-alloc-${Date.now()}`,
      title: `Alokacija: ${selectedGoal.title}`,
      amount: amount,
      type: 'expense',
      category: 'Ostalo',
      date: new Date().toISOString().substring(0, 10),
      time: new Date().toTimeString().substring(0, 5),
      note: 'Interni prenos novca u ciljne štednje.',
      paymentMethod: 'Online'
    };

    // Update goals current amount
    const updatedGoals = goals.map((g) => {
      if (g.id === goalId) {
        return { ...g, currentAmount: g.currentAmount + amount };
      }
      return g;
    });

    saveGoals(updatedGoals);
    saveTransactions([autoExpense, ...transactions]);
  };

  // Handle settling Reminder / subscriptions
  const handleSettleReminder = (id: string) => {
    const bill = reminders.find((r) => r.id === id);
    if (!bill) return;

    // Make mock Auto-expense
    const dateFormatted = new Date().toISOString().substring(0, 10);
    const timeFormatted = new Date().toTimeString().substring(0, 5);

    const matchCategory = bill.type === 'Računi' ? 'Računi' : bill.type === 'Rate' ? 'Ostalo' : 'Računi';

    const autoTx: Transaction = {
      id: `tx-bill-${Date.now()}`,
      title: bill.title,
      amount: bill.amount,
      type: 'expense',
      category: matchCategory,
      date: dateFormatted,
      time: timeFormatted,
      note: 'Regulisanje periodičnih računa/pretplata sa podsetnika.',
      paymentMethod: 'Online'
    };

    // Mark as paid
    const updatedBills = reminders.map((r) => {
      if (r.id === id) {
        return { ...r, status: 'paid' as const };
      }
      return r;
    });

    saveReminders(updatedBills);
    saveTransactions([autoTx, ...transactions]);
  };

  // Clear data back to factory setup config
  const handleClearDatabase = () => {
    safeStorage.removeItem('moj_budzet_tx');
    safeStorage.removeItem('moj_budzet_budgets');
    safeStorage.removeItem('moj_budzet_goals');
    safeStorage.removeItem('moj_budzet_reminders');
    
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGET_LIMITS);
    setGoals(INITIAL_SAVINGS_GOALS);
    setReminders(INITIAL_REMINDERS);
    setActiveTab('Početna');
  };

  // Calculate current wallet balance (total inputs minus total outputs)
  const inflow = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const outflow = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const currentTotalWalletCapital = inflow - outflow;

  // Calculate allocated savings sum
  const sumSavingsAmount = goals.reduce((s, g) => s + g.currentAmount, 0);

  return (
    <div className="min-h-screen bg-[#eef1f7] dark:bg-[#0c0e1a] text-gray-800 dark:text-gray-150 transition-colors duration-300 font-sans antialiased overflow-x-hidden relative">
      <div className="max-w-[1240px] mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
        
        {/* Left Desktop Side Drawer (Hidden on mobile bottom navigation) */}
        <aside className="lg:col-span-3 hidden lg:flex flex-col space-y-5 p-6 rounded-[30px] bg-[#eef1f7] dark:bg-[#111426] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 h-[85vh] sticky top-6">
          <div className="flex items-center gap-2 mb-6 border-b border-black/5 dark:border-white/5 pb-4">
            <span className="text-3xl">👛</span>
            <div>
              <h2 className="text-sm font-black text-gray-800 dark:text-white leading-none">Moj budžet</h2>
              <span className="text-[10px] text-purple-600 font-bold uppercase tracking-widest">Premium 2026</span>
            </div>
          </div>

          {/* Desktop Nav Actions */}
          <nav className="flex-1 space-y-3">
            {[
              { id: 'Početna', title: 'Početna', icon: Home },
              { id: 'Transakcije', title: 'Arhiva', icon: ListIcon },
              { id: 'Statistika', title: 'Statistika', icon: BarChart3 },
              { id: 'Budžeti', title: 'Limiti Budžeta', icon: Settings },
              { id: 'Ciljevi', title: 'Štedni Ciljevi', icon: User },
              { id: 'Kalendar', title: 'Kalendar Troškova', icon: ListIcon },
              { id: 'Podsetnici', title: 'Podsetnici', icon: Sparkles },
              { id: 'Profil', title: 'Moj Profil', icon: User },
              { id: 'Podešavanja', title: 'Podešavanja', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    triggerHaptic('light');
                    setActiveTab(tab.id);
                  }}
                  className={`w-full flex items-center gap-3 px-4.5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                    isActive
                      ? 'bg-[#181d33] text-white shadow'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.title}</span>
                </button>
              );
            })}
          </nav>

          {/* Slogan */}
          <div className="p-3.5 bg-purple-600/10 rounded-2xl border border-purple-500/10 text-[10px] text-purple-600 text-center uppercase tracking-widest font-black leading-none animate-pulse">
            Premium Fintech Elite 👑
          </div>
        </aside>

        {/* Main interactive window viewport panel */}
        <main className="lg:col-span-9 col-span-1 min-h-[85vh]">
          {/* Mobile Settings button quick access on Top block */}
          <div className="lg:hidden flex justify-between items-center mb-4">
            <div className="flex items-center gap-1">
              <span className="text-2xl">👛</span>
              <span className="text-md font-black dark:text-white">Moj budžet</span>
            </div>

            <button
              onClick={() => {
                triggerHaptic('light');
                setActiveTab('Podešavanja');
              }}
              className="w-10 h-10 rounded-xl bg-[#eef1f7] dark:bg-[#14182a] shadow-md flex items-center justify-center text-gray-500 hover:text-[#6366f1] transition active:scale-95"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Render Engines */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'Početna' && (
                <Dashboard
                  transactions={transactions}
                  budgets={budgets}
                  currencySymbol={currencySymbol}
                  onSelectTab={setActiveTab}
                  onOpenAddModal={() => setIsAddOpen(true)}
                  avatarImage={avatarImage}
                  avatarHue={avatarHue}
                  userName={userName}
                  onDeleteTransaction={handleDeleteTransaction}
                  onAddTransaction={handleSaveAddTransaction}
                  fontSizeScale={fontSizeScale}
                />
              )}

              {activeTab === 'Transakcije' && (
                <TransactionsList
                  transactions={transactions}
                  onDeleteTransaction={handleDeleteTransaction}
                  currencySymbol={currencySymbol}
                />
              )}

              {activeTab === 'Statistika' && (
                <Analytics
                  transactions={transactions}
                  currencySymbol={currencySymbol}
                />
              )}

              {activeTab === 'Budžeti' && (
                <BudgetsSection
                  budgets={budgets}
                  onUpdateBudget={handleUpdateBudget}
                  onDeleteBudget={handleDeleteBudget}
                  transactions={transactions}
                  currencySymbol={currencySymbol}
                />
              )}

              {activeTab === 'Ciljevi' && (
                <SavingsGoals
                  goals={goals}
                  onAddGoal={handleAddSavingsGoal}
                  onContributeGoal={handleContributeSavings}
                  onDeleteGoal={handleDeleteGoal}
                  currencySymbol={currencySymbol}
                  availableBalance={currentTotalWalletCapital}
                />
              )}

              {activeTab === 'Kalendar' && (
                <CalendarView
                  transactions={transactions}
                  currencySymbol={currencySymbol}
                />
              )}

              {activeTab === 'Podsetnici' && (
                <RemindersSection
                  reminders={reminders}
                  onPayReminder={handleSettleReminder}
                  onDeleteReminder={handleDeleteReminder}
                  currencySymbol={currencySymbol}
                />
              )}

              {activeTab === 'Profil' && (
                <ProfileView
                  transactions={transactions}
                  savingsTotal={sumSavingsAmount}
                  avatarImage={avatarImage}
                  onChangeAvatarImage={saveAvatarImage}
                  avatarHue={avatarHue}
                  onChangeAvatarHue={saveAvatarHue}
                  avatarGlowOpacity={avatarGlowOpacity}
                  onChangeAvatarGlowOpacity={saveAvatarOpacity}
                  avatarGlowSize={avatarGlowSize}
                  onChangeAvatarGlowSize={saveAvatarSize}
                  userName={userName}
                  onChangeUserName={saveUserName}
                />
              )}

              {activeTab === 'Podešavanja' && (
                <SettingsView
                  themeMode={themeMode}
                  onChangeThemeMode={setThemeMode}
                  currencySymbol={currencySymbol}
                  onChangeCurrencySymbol={setCurrencySymbol}
                  onClearData={handleClearDatabase}
                  fontSizeScale={fontSizeScale}
                  onChangeFontSizeScale={saveFontSizeScale}
                  neuOffset={neuOffset}
                  onChangeNeuOffset={saveNeuOffset}
                  neuBlur={neuBlur}
                  onChangeNeuBlur={saveNeuBlur}
                  neuRadius={neuRadius}
                  onChangeNeuRadius={saveNeuRadius}
                  neuBorder={neuBorder}
                  onChangeNeuBorder={saveNeuBorder}
                  neuIntensity={neuIntensity}
                  onChangeNeuIntensity={saveNeuIntensity}
                  neuInsetOffset={neuInsetOffset}
                  onChangeNeuInsetOffset={saveNeuInsetOffset}
                  neuInsetBlur={neuInsetBlur}
                  onChangeNeuInsetBlur={saveNeuInsetBlur}
                  neuInsetRadius={neuInsetRadius}
                  onChangeNeuInsetRadius={saveNeuInsetRadius}
                  neuInsetBorder={neuInsetBorder}
                  onChangeNeuInsetBorder={saveNeuInsetBorder}
                  neuInsetIntensity={neuInsetIntensity}
                  onChangeNeuInsetIntensity={saveNeuInsetIntensity}
                  userName={userName}
                  onChangeUserName={saveUserName}
                  colorMainCardFrom={colorMainCardFrom}
                  onChangeColorMainCardFrom={saveColorMainCardFrom}
                  colorMainCardTo={colorMainCardTo}
                  onChangeColorMainCardTo={saveColorMainCardTo}
                  colorMainCardText={colorMainCardText}
                  onChangeColorMainCardText={saveColorMainCardText}
                  colorCardBgLight={colorCardBgLight}
                  onChangeColorCardBgLight={saveColorCardBgLight}
                  colorCardBgDark={colorCardBgDark}
                  onChangeColorCardBgDark={saveColorCardBgDark}
                  colorTextLight={colorTextLight}
                  onChangeColorTextLight={saveColorTextLight}
                  colorTextDark={colorTextDark}
                  onChangeColorTextDark={saveColorTextDark}
                  colorNumberLight={colorNumberLight}
                  onChangeColorNumberLight={saveColorNumberLight}
                  colorNumberDark={colorNumberDark}
                  onChangeColorNumberDark={saveColorNumberDark}
                  avatarImage={avatarImage}
                  onChangeAvatarImage={saveAvatarImage}
                  avatarHue={avatarHue}
                  onChangeAvatarHue={saveAvatarHue}
                  avatarGlowOpacity={avatarGlowOpacity}
                  onChangeAvatarGlowOpacity={saveAvatarOpacity}
                  avatarGlowSize={avatarGlowSize}
                  onChangeAvatarGlowSize={saveAvatarSize}
                  avatarScale={avatarScale}
                  onChangeAvatarScale={saveAvatarScale}
                  avatarOpacity={avatarOpacityState}
                  onChangeAvatarOpacity={saveAvatarOpacityState}
                  avatarBorderless={avatarBorderless}
                  onChangeAvatarBorderless={saveAvatarBorderless}
                  disableSpeechBubbles={disableSpeechBubbles}
                  onChangeDisableSpeechBubbles={saveDisableSpeechBubbles}
                  useRobotFace={useRobotFace}
                  onChangeUseRobotFace={saveUseRobotFace}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modern Neumorphic Floating Bottom Navbar (Visible only on mobile/tablet) */}
      <footer className="lg:hidden fixed bottom-4 left-4 right-4 h-16 rounded-2.5xl bg-[#eef1f7]/90 dark:bg-[#121526]/90 backdrop-blur-md shadow-[8px_8px_20px_rgba(163,177,198,0.4),-8px_-8px_20px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_20px_rgba(0,0,0,0.6)] z-40 border border-white/30 dark:border-white/5 flex items-center justify-around px-3 pointer-events-auto">
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('Početna');
          }}
          className={`flex flex-col items-center justify-center p-1 font-sans ${
            activeTab === 'Početna' ? 'text-indigo-600 scale-105' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[9px] font-black leading-none mt-1 uppercase tracking-wider">Početna</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('Transakcije');
          }}
          className={`flex flex-col items-center justify-center p-1 font-sans ${
            activeTab === 'Transakcije' ? 'text-indigo-600 scale-105' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <ListIcon className="w-5 h-5" />
          <span className="text-[9px] font-black leading-none mt-1 uppercase tracking-wider">Arhiva</span>
        </button>

        {/* Center floating add "+" button */}
        <button
          onClick={() => {
            triggerHaptic('medium');
            setIsAddOpen(true);
          }}
          className="w-13 h-13 rounded-full bg-gradient-to-tr from-[#6d28d9] via-[#4f46e5] to-[#4338ca] text-white flex items-center justify-center shadow-lg shadow-indigo-600/35 hover:scale-110 active:scale-95 transition -translate-y-4"
        >
          <PlusCircle className="w-7 h-7" />
        </button>

        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('Statistika');
          }}
          className={`flex flex-col items-center justify-center p-1 font-sans ${
            activeTab === 'Statistika' ? 'text-indigo-600 scale-105' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[9px] font-black leading-none mt-1 uppercase tracking-wider">Analitika</span>
        </button>

        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('Profil');
          }}
          className={`flex flex-col items-center justify-center p-1 font-sans ${
            activeTab === 'Profil' ? 'text-indigo-600 scale-105' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[9px] font-black leading-none mt-1 uppercase tracking-wider">Profil</span>
        </button>
      </footer>

      {/* Global Customizable AI Avatar Assistant Projector */}
      <AIAssistant
        transactions={transactions}
        budgets={budgets}
        currencySymbol={currencySymbol}
        avatarImage={avatarImage}
        onChangeAvatarImage={saveAvatarImage}
        avatarHue={avatarHue}
        onChangeAvatarHue={saveAvatarHue}
        avatarGlowOpacity={avatarGlowOpacity}
        onChangeAvatarGlowOpacity={saveAvatarOpacity}
        avatarGlowSize={avatarGlowSize}
        onChangeAvatarGlowSize={saveAvatarSize}
        avatarScale={avatarScale}
        onChangeAvatarScale={saveAvatarScale}
        avatarOpacity={avatarOpacityState}
        onChangeAvatarOpacity={saveAvatarOpacityState}
        avatarBorderless={avatarBorderless}
        onChangeAvatarBorderless={saveAvatarBorderless}
        disableSpeechBubbles={disableSpeechBubbles}
        onChangeDisableSpeechBubbles={saveDisableSpeechBubbles}
        useRobotFace={useRobotFace}
        onChangeUseRobotFace={saveUseRobotFace}
        userName={userName}
        onAddTransaction={handleSaveAddTransaction}
        onUpdateBudget={handleUpdateBudget}
      />

      {/* Quick Add modal sheet drawer slider */}
      <AddTransactionModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onSave={handleSaveAddTransaction}
        currencySymbol={currencySymbol}
      />
    </div>
  );
}

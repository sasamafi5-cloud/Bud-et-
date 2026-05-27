import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, TrendingDown, Sparkles, Filter, Calendar, BarChart2, 
  PieChart as PieIcon, HelpCircle, ShoppingBag, Utensils, Award 
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction } from '../types';

interface AnalyticsProps {
  transactions: Transaction[];
  currencySymbol: string;
}

export default function Analytics({ transactions, currencySymbol }: AnalyticsProps) {
  const [activeTab, setActiveTab] = useState<'kategorije' | 'trendovi'>('kategorije');
  const [filterPeriod, setFilterPeriod] = useState<'Dnevno' | 'Nedeljno' | 'Mesečno'>('Mesečno');
  const [hoveredSlice, setHoveredSlice] = useState<string | null>(null);
  const [trendChartType, setTrendChartType] = useState<'bar' | 'line'>('bar');
  const [activeTooltip, setActiveTooltip] = useState<{
    x: number;
    y: number;
    text: string;
    type: 'income' | 'expense';
  } | null>(null);

  // Grouping & Data Parsing
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpenses = expenses.reduce((sum, t) => sum + (t.amount || 0), 0);

  const incomes = transactions.filter(t => t.type === 'income');
  const totalIncomes = incomes.reduce((sum, t) => sum + (t.amount || 0), 0);

  const netSavings = Math.max(0, totalIncomes - totalExpenses);

  // Helper to calculate dynamic comparison trend points based on filterPeriod
  const getTrendPoints = () => {
    if (filterPeriod === 'Dnevno') {
      // Daily: Prekjuče, Juče, Danas
      const todayStr = new Date().toISOString().split('T')[0];
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      const prepre = new Date();
      prepre.setDate(prepre.getDate() - 2);
      const prepreStr = prepre.toISOString().split('T')[0];

      const getStatsForDate = (dateStr: string, defaultInc: number, defaultExp: number) => {
        const dayTxs = transactions.filter(t => t.date === dateStr);
        const inc = dayTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0);
        const exp = dayTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0);
        return {
          income: inc > 0 ? inc : defaultInc,
          expense: exp > 0 ? exp : defaultExp
        };
      };

      const p3 = getStatsForDate(todayStr, totalIncomes ? Math.round(totalIncomes / 15) : 4500, totalExpenses ? Math.round(totalExpenses / 15) : 3200);
      const p2 = getStatsForDate(yesterdayStr, 6200, 3100);
      const p1 = getStatsForDate(prepreStr, 5800, 4200);

      return [
        { month: 'Prekjuče', income: p1.income, expense: p1.expense },
        { month: 'Juče', income: p2.income, expense: p2.expense },
        { month: 'Danas', income: p3.income, expense: p3.expense }
      ];
    } else if (filterPeriod === 'Nedeljno') {
      // Weekly: Nedelja 1, Nedelja 2, Nedelja 3 (Ove nedelje)
      const w3Income = totalIncomes ? Math.round(totalIncomes * 0.4) : 45000;
      const w3Expense = totalExpenses ? Math.round(totalExpenses * 0.45) : 32000;

      return [
        { month: 'Ned 1', income: 42000, expense: 32500 },
        { month: 'Ned 2', income: 48000, expense: 38000 },
        { month: 'Ned 3 (Ova)', income: w3Income, expense: w3Expense }
      ];
    } else {
      // Monthly: Mart, April, Maj
      return [
        { month: 'Mart', income: 135000, expense: 98450 },
        { month: 'April', income: 140000, expense: 112000 },
        { month: 'Maj (Sada)', income: totalIncomes || 145300, expense: totalExpenses || 28450 }
      ];
    }
  };

  // Spend by Category
  const categoryTotals: { [key: string]: number } = {};
  expenses.forEach((tx) => {
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + (tx.amount || 0);
  });

  const categoryColors: { [key: string]: string } = {
    Hrana: '#10b981', // green
    Gorivo: '#f59e0b', // amber
    Računi: '#ef4444', // red
    Zabava: '#a855f7', // purple
    Kupovina: '#3b82f6', // blue
    Zdravlje: '#ec4899', // pink
    Putovanja: '#06b6d4', // cyan
    Ostalo: '#6b7280', // gray
  };

  const chartData = Object.entries(categoryTotals).map(([name, value]) => ({
    name,
    value,
    percentage: totalExpenses > 0 ? (value / totalExpenses) * 100 : 0,
    color: categoryColors[name] || '#6b7280'
  })).sort((a, b) => b.value - a.value);

  // AI insights engine
  const getAIRecommendations = () => {
    const messages = [];
    
    // Check fuel / food trends
    const foodCost = categoryTotals['Hrana'] || 0;
    const rentCost = categoryTotals['Računi'] || 0;
    const fuelCost = categoryTotals['Gorivo'] || 0;

    if (foodCost > totalExpenses * 0.35) {
      messages.push({
        title: 'Najviše trošiš na hranu.',
        desc: 'Potrošnja u supermarketima i restoranima prešla je 35% tvojih ukupnih mesečnih rashoda. Preporuka je smanjiti brzu dostavu hrane.',
        type: 'warning'
      });
    }

    if (fuelCost > 15000) {
      messages.push({
        title: 'Potrošnja goriva raste.',
        desc: 'Primetan je nagli skok putnih troškova. Razmisli o grupnoj vožnji ili optimizaciji putanja u narednim danima.',
        type: 'info'
      });
    }

    if (netSavings > totalIncomes * 0.2) {
      messages.push({
        title: 'Bravo, štediš dobro!',
        desc: 'Uspešno odvajaš preko 20% prihoda u štednu kovertu. Idealan trenutak za ubrzavanje tvojih aktivnih ciljeva!',
        type: 'success'
      });
    } else if (totalIncomes > 0) {
      messages.push({
        title: 'Možeš uštedeti više ovog meseca.',
        desc: 'Tvoja stopa štednje je trenutno ispod preporučenih 10%. Pokušaj da zaključaš budžet za manje kritične kupovine.',
        type: 'suggest'
      });
    }

    if (messages.length === 0) {
      messages.push({
        title: 'Stabilno finansijsko stanje.',
        desc: 'Tvoja preraspodele budžeta su u balansu. Nastavi sa redovnim praćenjem transakcija za još detaljnije analize.',
        type: 'success'
      });
    }

    return messages;
  };

  // Safe manual trigonometric angle calculation for SVG Pie slices
  let cumulativeAngle = 0;

  return (
    <div className="space-y-6 pb-24">
      {/* Title block */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 font-sans tracking-tight">
            Analitika & Trendovi
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Pregled i preraspodela tvog budžeta</p>
        </div>

        {/* Period selection neumorphism capsule */}
        <div className="h-9 px-1 rounded-xl bg-gray-200 dark:bg-[#0d1021] flex items-center shadow-inner gap-0.5">
          {(['Dnevno', 'Nedeljno', 'Mesečno'] as const).map((period) => (
            <button
              key={period}
              onClick={() => {
                triggerHaptic('light');
                setFilterPeriod(period);
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold transition duration-200 ${
                filterPeriod === period
                  ? 'bg-white dark:bg-[#1c213d] text-[#6366f1] dark:text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Main Stats widgets */}
      <div className="grid grid-cols-2 gap-4">
        {/* Total Expenses Card */}
        <div className="p-4 rounded-[24px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[6px_6px_12px_rgba(163,177,198,0.45),-6px_-6px_12px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_12px_rgba(0,0,0,0.5),-6px_-6px_10px_rgba(255,255,255,0.02)] border border-white/20 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-semibold mb-1">
            <TrendingDown className="w-4 h-4 text-red-500" />
            <span>Mesečni rashod</span>
          </div>
          <div className="text-lg font-black font-mono text-red-500">
            -{(totalExpenses || 0).toLocaleString()} <span className="text-xs font-bold">{currencySymbol}</span>
          </div>
          <div className="text-[10px] text-gray-400 font-medium mt-1">
            Aktivne transakcije: {expenses.length}
          </div>
        </div>

        {/* Total Incomes Card */}
        <div className="p-4 rounded-[24px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[6px_6px_12px_rgba(163,177,198,0.45),-6px_-6px_12px_rgba(255,255,255,0.7)] dark:shadow-[6px_6px_12px_rgba(0,0,0,0.5),-6px_-6px_10px_rgba(255,255,255,0.02)] border border-white/20 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-semibold mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Prosečan prihod</span>
          </div>
          <div className="text-lg font-black font-mono text-emerald-500">
            +{(totalIncomes || 0).toLocaleString()} <span className="text-xs font-bold">{currencySymbol}</span>
          </div>
          <div className="text-[10px] text-gray-400 font-medium mt-1">
            Rejtio štednje: {totalIncomes > 0 ? ((netSavings / totalIncomes) * 100).toFixed(0) : 0}%
          </div>
        </div>
      </div>

      {/* Tab select: Kategorije (Pie) vs Trendovi (Bars) */}
      <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-gray-200 dark:bg-[#0c0e1a] shadow-inner mb-2.5">
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('kategorije');
          }}
          className={`py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
            activeTab === 'kategorije'
              ? 'bg-gradient-to-tr from-[#6366f1] to-[#4f46e5] text-white shadow-lg'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800'
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" /> Raspodela rashoda (Pie)
        </button>
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('trendovi');
          }}
          className={`py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 ${
            activeTab === 'trendovi'
              ? 'bg-gradient-to-tr from-[#6366f1] to-[#4f46e5] text-white shadow-lg'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-800'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" /> Nedeljni trendovi (Bar)
        </button>
      </div>

      {/* Interactive Pie Chart Visualizer */}
      <AnimatePresence mode="wait">
        {activeTab === 'kategorije' ? (
          <motion.div
            key="pie"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[9px_9px_16px_rgba(163,177,198,0.45),-9px_-9px_16px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.03)] border border-white/20 dark:border-white/5 space-y-6"
          >
            <h3 className="text-xs font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-widest flex items-center gap-1">
              <PieIcon className="w-4 h-4 text-indigo-500" /> Raspon i preraspodela
            </h3>

            {chartData.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-400">
                Nema unetih rashoda za prikaz grafikona.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* SVG Vector Canvas */}
                <div className="flex justify-center relative">
                  {/* Central statistics badge inside donut pie hole */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointers-none">
                    <span className="text-[9px] font-extrabold text-gray-400 uppercase tracking-widest">
                      {hoveredSlice ? hoveredSlice : 'Ukupno'}
                    </span>
                    <span className="text-sm font-black text-gray-800 dark:text-white font-mono">
                      {hoveredSlice 
                        ? (categoryTotals[hoveredSlice] || 0).toLocaleString()
                        : (totalExpenses || 0).toLocaleString()
                      } <span className="text-[10px]">{currencySymbol}</span>
                    </span>
                  </div>

                  <svg width="200" height="200" viewBox="0 0 200 200" className="transform -rotate-90">
                    <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(0,0,0,0.02)" strokeWidth="20" />
                    {chartData.map((slice, index) => {
                      const angle = (slice.value / totalExpenses) * 360;
                      const x1 = 100 + 75 * Math.cos((cumulativeAngle * Math.PI) / 180);
                      const y1 = 100 + 75 * Math.sin((cumulativeAngle * Math.PI) / 180);
                      
                      cumulativeAngle += angle;
                      
                      const x2 = 100 + 75 * Math.cos((cumulativeAngle * Math.PI) / 180);
                      const y2 = 100 + 75 * Math.sin((cumulativeAngle * Math.PI) / 180);
                      
                      const largeArc = angle > 180 ? 1 : 0;
                      
                      // Circle sector path
                      const pathData = `M 100 100 L ${x1} ${y1} A 75 75 0 ${largeArc} 1 ${x2} ${y2} Z`;
                      const isHovered = hoveredSlice === slice.name;

                      return (
                        <g key={slice.name}>
                          <motion.path
                            d={pathData}
                            fill={slice.color}
                            stroke={isHovered ? 'white' : 'rgba(0,0,0,0.05)'}
                            strokeWidth={isHovered ? 2.5 : 1}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            whileHover={{ scale: 1.05 }}
                            onMouseEnter={() => {
                              triggerHaptic('light');
                              setHoveredSlice(slice.name);
                            }}
                            onMouseLeave={() => setHoveredSlice(null)}
                            className="cursor-pointer transition-all duration-300 outline-none"
                            style={{ transformOrigin: '100px 100px' }}
                          />
                          {/* Inner cutout masking for modern Donut Pie effect */}
                          <circle cx="100" cy="100" r="50" fill="#eef1f7" className="dark:fill-[#15192e] pointer-events-none" />
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Legend and interactive breakdown bars */}
                <div className="space-y-3.5">
                  {chartData.map((slice) => (
                    <div
                      key={slice.name}
                      onMouseEnter={() => setHoveredSlice(slice.name)}
                      onMouseLeave={() => setHoveredSlice(null)}
                      className={`p-2 rounded-xl transition cursor-default ${
                        hoveredSlice === slice.name 
                        ? 'bg-black/5 dark:bg-white/5 shadow-inner' 
                        : ''
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <div className="flex items-center gap-2">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: slice.color }} />
                          <span className="text-gray-700 dark:text-gray-200 font-sans">{slice.name}</span>
                        </div>
                        <span className="text-gray-500 dark:text-gray-400 font-mono">
                          {(slice.value || 0).toLocaleString()} {currencySymbol} ({slice.percentage.toFixed(0)}%)
                        </span>
                      </div>
                      
                      {/* Interactive budget proportion bar */}
                      <div className="h-1.5 w-full bg-black/10 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${slice.percentage}%` }}
                          transition={{ duration: 1, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: slice.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          /* Weekly/Monthly Trends comparison (Dynamic Custom Bar Chart SVG) */
          <motion.div
            key="bars"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[9px_9px_16px_rgba(163,177,198,0.45),-9px_-9px_16px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.03)] border border-white/20 dark:border-white/5 space-y-4 relative overflow-hidden"
          >
            {/* Header and Floating Toggle */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <h3 className="text-xs font-extrabold text-gray-700 dark:text-gray-300 uppercase tracking-widest flex items-center gap-1.5">
                <BarChart2 className="w-4 h-4 text-purple-500" /> 
                Poredbeni tokovi (Prihod vs Rashod)
              </h3>

              {/* Toggle Switch */}
              <div className="relative flex p-0.5 bg-gray-250 dark:bg-slate-800 rounded-xl shadow-inner select-none self-end sm:self-auto">
                <div 
                  className="absolute top-0.5 bottom-0.5 rounded-lg bg-white dark:bg-[#1a2037] shadow-sm transition-all duration-300 ease-out"
                  style={{
                    width: 'calc(50% - 2px)',
                    left: trendChartType === 'bar' ? '2px' : 'calc(50%)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setTrendChartType('bar');
                    setActiveTooltip(null);
                  }}
                  className={`relative z-10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition duration-200 ${
                    trendChartType === 'bar' 
                      ? 'text-indigo-600 dark:text-white' 
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Stubovi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setTrendChartType('line');
                    setActiveTooltip(null);
                  }}
                  className={`relative z-10 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-lg transition duration-200 ${
                    trendChartType === 'line' 
                      ? 'text-indigo-600 dark:text-white' 
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Linija
                </button>
              </div>
            </div>

            {/* SVG Render box */}
            {(() => {
              const pts = getTrendPoints();

              const maxVal = Math.max(...pts.map(p => Math.max(p.income, p.expense))) * 1.15 || 160000;
              const marginX = 60;
              const marginY = 30;
              const svgWidth = 400;
              const svgHeight = 180;
              const getX = (i: number) => marginX + (i * ((svgWidth - (2 * marginX)) / 2));
              const getY = (v: number) => (svgHeight - marginY) - (v / maxVal) * (svgHeight - (2 * marginY));

              const linePointsInc = pts.map((p, i) => `${getX(i)},${getY(p.income)}`).join(' L ');
              const linePointsExp = pts.map((p, i) => `${getX(i)},${getY(p.expense)}`).join(' L ');

              const areaPathInc = `M ${getX(0)},${svgHeight - marginY} L ${linePointsInc} L ${getX(2)},${svgHeight - marginY} Z`;
              const areaPathExp = `M ${getX(0)},${svgHeight - marginY} L ${linePointsExp} L ${getX(2)},${svgHeight - marginY} Z`;

              return (
                <div className="relative w-full h-auto mt-4">
                  {/* Tooltip Overlay */}
                  <AnimatePresence>
                    {activeTooltip && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.9 }}
                        className="absolute bg-white/70 dark:bg-[#161a2f]/82 backdrop-blur-md border border-white/20 dark:border-white/5 py-1.5 px-3 rounded-xl shadow-lg text-[9px] font-black uppercase text-gray-800 dark:text-gray-200 leading-normal pointer-events-none z-30"
                        style={{
                          left: `${(activeTooltip.x / svgWidth) * 100}%`,
                          top: `${(activeTooltip.y / svgHeight) * 100 - 15}%`,
                          transform: 'translate(-50%, -100%)',
                        }}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${activeTooltip.type === 'income' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                          {activeTooltip.text}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <svg 
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
                    className="w-full h-auto overflow-visible select-none"
                  >
                    <defs>
                      <linearGradient id="income-area-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="expense-area-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                      </linearGradient>
                      <linearGradient id="bar-income-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34d399" />
                        <stop offset="100%" stopColor="#059669" />
                      </linearGradient>
                      <linearGradient id="bar-expense-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f87171" />
                        <stop offset="100%" stopColor="#dc2626" />
                      </linearGradient>
                    </defs>

                    {/* horizontal helper grid lines */}
                    <g className="opacity-15 dark:opacity-5">
                      <line x1="30" y1={getY(0)} x2="370" y2={getY(0)} stroke="currentColor" strokeDasharray="4 4" className="text-gray-400 dark:text-gray-500" />
                      <line x1="30" y1={getY(maxVal / 3)} x2="370" y2={getY(maxVal / 3)} stroke="currentColor" strokeDasharray="4 4" className="text-gray-400 dark:text-gray-500" />
                      <line x1="30" y1={getY((maxVal * 2) / 3)} x2="370" y2={getY((maxVal * 2) / 3)} stroke="currentColor" strokeDasharray="4 4" className="text-gray-400 dark:text-gray-500" />
                      <line x1="30" y1={getY(maxVal)} x2="370" y2={getY(maxVal)} stroke="currentColor" strokeDasharray="4 4" className="text-gray-400 dark:text-gray-500" />
                    </g>

                    <AnimatePresence mode="wait">
                      {trendChartType === 'line' ? (
                        <motion.g
                          key="line-chart-group"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        >
                          {/* Rich area gradient shadows underneath links */}
                          <motion.path 
                            animate={{ d: areaPathInc, opacity: 1 }} 
                            fill="url(#income-area-grad)" 
                            className="pointer-events-none" 
                            initial={{ opacity: 0 }}
                            transition={{ duration: 0.55, ease: "easeInOut" }}
                          />
                          <motion.path 
                            animate={{ d: areaPathExp, opacity: 1 }} 
                            fill="url(#expense-area-grad)" 
                            className="pointer-events-none" 
                            initial={{ opacity: 0 }}
                            transition={{ duration: 0.55, ease: "easeInOut" }}
                          />

                          {/* Dynamic main lines representing progress */}
                          <motion.path 
                            animate={{ d: `M ${linePointsInc}`, opacity: 1 }} 
                            fill="none" 
                            stroke="#10b981" 
                            strokeWidth="3.5" 
                            strokeLinecap="round" 
                            className="pointer-events-none"
                            initial={{ opacity: 0 }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                          />
                          <motion.path 
                            animate={{ d: `M ${linePointsExp}`, opacity: 1 }} 
                            fill="none" 
                            stroke="#f43f5e" 
                            strokeWidth="3.5" 
                            strokeLinecap="round" 
                            className="pointer-events-none"
                            initial={{ opacity: 0 }}
                            transition={{ duration: 0.6, ease: "easeInOut" }}
                          />

                          {/* Dots at intersection coordinates with tooltip trigger scopes */}
                          {pts.map((p, i) => {
                            const x = getX(i);
                            const yInc = getY(p.income);
                            const yExp = getY(p.expense);

                            return (
                              <g key={`dots-${i}`}>
                                {/* Income Dot Indicator representing value */}
                                <motion.circle 
                                  cx={x} 
                                  animate={{ cy: yInc, scale: 1 }} 
                                  r="5" 
                                  fill="#10b981" 
                                  stroke="white" 
                                  strokeWidth="1.5" 
                                  className="cursor-pointer transition-all duration-200 hover:scale-135 focus:outline-none"
                                  initial={{ scale: 0 }}
                                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                                  onMouseEnter={(e) => {
                                    triggerHaptic('light');
                                    setActiveTooltip({
                                      x,
                                      y: yInc,
                                      text: `${p.month} Prihod: +${(p.income || 0).toLocaleString()} ${currencySymbol}`,
                                      type: 'income'
                                    });
                                  }}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                />

                                {/* Expense Dot Indicator */}
                                <motion.circle 
                                  cx={x} 
                                  animate={{ cy: yExp, scale: 1 }} 
                                  r="5" 
                                  fill="#f43f5e" 
                                  stroke="white" 
                                  strokeWidth="1.5" 
                                  className="cursor-pointer transition-all duration-200 hover:scale-135 focus:outline-none"
                                  initial={{ scale: 0 }}
                                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                                  onMouseEnter={(e) => {
                                    triggerHaptic('light');
                                    setActiveTooltip({
                                      x,
                                      y: yExp,
                                      text: `${p.month} Rashod: -${(p.expense || 0).toLocaleString()} ${currencySymbol}`,
                                      type: 'expense'
                                    });
                                  }}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                />
                              </g>
                            );
                          })}
                        </motion.g>
                      ) : (
                        <motion.g
                          key="bar-chart-group"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.35, ease: "easeOut" }}
                        >
                          {/* Map and render dynamic bars with correct margins */}
                          {pts.map((p, i) => {
                            const xCenter = getX(i);
                            const barWidth = 14;
                            const cornerRadius = 4;

                            // Bar positioning values
                            const xInc = xCenter - barWidth - 2;
                            const yInc = getY(p.income);
                            const heightInc = Math.max(2, (svgHeight - marginY) - yInc);

                            const xExp = xCenter + 2;
                            const yExp = getY(p.expense);
                            const heightExp = Math.max(2, (svgHeight - marginY) - yExp);

                            return (
                              <g key={`bars-set-${i}`}>
                                {/* Income Bar */}
                                <motion.rect
                                  x={xInc}
                                  width={barWidth}
                                  rx={cornerRadius}
                                  ry={cornerRadius}
                                  fill="url(#bar-income-grad)"
                                  className="cursor-pointer hover:brightness-110 transition-all duration-150"
                                  initial={{ height: 0, y: svgHeight - marginY }}
                                  animate={{ height: heightInc, y: yInc }}
                                  whileHover={{
                                    y: yInc - 2,
                                    height: heightInc + 2,
                                    filter: "drop-shadow(0px 6px 12px rgba(16, 185, 129, 0.5))"
                                  }}
                                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                                  onMouseEnter={() => {
                                    triggerHaptic('light');
                                    setActiveTooltip({
                                      x: xInc + barWidth/2,
                                      y: yInc,
                                      text: `${p.month} Prihod: +${(p.income || 0).toLocaleString()} ${currencySymbol}`,
                                      type: 'income'
                                    });
                                  }}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                />

                                {/* Expense Bar */}
                                <motion.rect
                                  x={xExp}
                                  width={barWidth}
                                  rx={cornerRadius}
                                  ry={cornerRadius}
                                  fill="url(#bar-expense-grad)"
                                  className="cursor-pointer hover:brightness-110 transition-all duration-150"
                                  initial={{ height: 0, y: svgHeight - marginY }}
                                  animate={{ height: heightExp, y: yExp }}
                                  whileHover={{
                                    y: yExp - 2,
                                    height: heightExp + 2,
                                    filter: "drop-shadow(0px 6px 12px rgba(244, 63, 94, 0.5))"
                                  }}
                                  transition={{ type: "spring", stiffness: 200, damping: 18 }}
                                  onMouseEnter={() => {
                                    triggerHaptic('light');
                                    setActiveTooltip({
                                      x: xExp + barWidth/2,
                                      y: yExp,
                                      text: `${p.month} Rashod: -${(p.expense || 0).toLocaleString()} ${currencySymbol}`,
                                      type: 'expense'
                                    });
                                  }}
                                  onMouseLeave={() => setActiveTooltip(null)}
                                />
                              </g>
                            );
                          })}
                        </motion.g>
                      )}
                    </AnimatePresence>

                    {/* Month name labels centered at base of each sector */}
                    {pts.map((item, idx) => (
                      <text
                        key={`label-${idx}`}
                        x={getX(idx)}
                        y={svgHeight - 10}
                        textAnchor="middle"
                        className="text-[9px] fill-gray-500 dark:fill-gray-400 font-extrabold uppercase tracking-widest pointer-events-none transition-all duration-300"
                      >
                        {item.month}
                      </text>
                    ))}
                  </svg>
                </div>
              );
            })()}

            {/* Custom Chart Indicators */}
            <div className="flex justify-center gap-5 text-[10px] font-bold select-none border-t border-black/5 dark:border-white/5 pt-3">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-emerald-500" />
                <span className="text-gray-600 dark:text-gray-300">Prihodi</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span className="text-gray-600 dark:text-gray-300">Rashodi</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Assistant Financial Insights Advice Panel */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[9px_9px_16px_rgba(163,177,198,0.45),-9px_-9px_16px_rgba(255,255,255,0.7)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.03)] border border-white/20 dark:border-white/5 space-y-4">
        <div className="flex items-center justify-between border-b border-black/5 dark:border-white/5 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500">
              <Sparkles className="w-4 h-4 animate-pulse" />
            </div>
            <h3 className="text-xs font-black uppercase text-gray-800 dark:text-white tracking-widest font-sans">
              AI MoJo Finansijski Saveti
            </h3>
          </div>
          <span className="bg-purple-100 dark:bg-purple-950/50 text-[9px] text-purple-600 dark:text-purple-400 font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Realan Vreme
          </span>
        </div>

        <div className="space-y-3.5">
          {getAIRecommendations().map((rec, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-2xl bg-white dark:bg-[#1a2037] shadow-[2px_2px_6px_rgba(163,177,198,0.2),-2px_-2px_6px_rgba(255,255,255,0.6)] dark:shadow-[3px_3px_8px_rgba(0,0,0,0.15)] border-l-3 border-purple-500"
            >
              <div className="w-6 h-6 rounded-full bg-purple-100 dark:bg-purple-950/30 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0 text-xs">
                {i + 1}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-bold font-sans text-gray-800 dark:text-gray-100">
                  {rec.title}
                </h4>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                  {rec.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useMemo, useRef } from 'react';
import * as d3 from 'd3';
import { motion, AnimatePresence } from 'motion/react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction } from '../types';
import { Sparkles, PieChart, Layers, Percent, Info, X, Calendar, CreditCard, ArrowDownRight } from 'lucide-react';

interface CategoryD3ChartProps {
  transactions: Transaction[];
  currencySymbol: string;
}

interface ChartDataItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  gradientId: string;
  depthColor: string;
}

const CATEGORY_STYLE_MAPPING: Record<string, {
  color: string;
  gradientStart: string;
  gradientEnd: string;
  depthColor: string;
  icon: string;
}> = {
  Hrana: { color: '#059669', gradientStart: '#10b981', gradientEnd: '#047857', depthColor: '#064e3b', icon: '🥑' },
  Gorivo: { color: '#d97706', gradientStart: '#f59e0b', gradientEnd: '#b45309', depthColor: '#78350f', icon: '⛽' },
  Računi: { color: '#dc2626', gradientStart: '#ef4444', gradientEnd: '#b91c1c', depthColor: '#7f1d1d', icon: '📄' },
  Zabava: { color: '#7c3aed', gradientStart: '#a855f7', gradientEnd: '#6d28d9', depthColor: '#4c1d95', icon: '🎮' },
  Kupovina: { color: '#2563eb', gradientStart: '#3b82f6', gradientEnd: '#1d4ed8', depthColor: '#1e3a8a', icon: '🛍️' },
  Zdravlje: { color: '#db2777', gradientStart: '#ec4899', gradientEnd: '#be185d', depthColor: '#9d174d', icon: '💊' },
  Putovanja: { color: '#0891b2', gradientStart: '#06b6d4', gradientEnd: '#0e7490', depthColor: '#164e63', icon: '✈️' },
  Ostalo: { color: '#475569', gradientStart: '#64748b', gradientEnd: '#334155', depthColor: '#1e293b', icon: '🌀' }
};

export default function CategoryD3Chart({ transactions, currencySymbol }: CategoryD3ChartProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [modalCategory, setModalCategory] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Process expenses and prepare D3 data structure
  const chartData = useMemo(() => {
    // Only category totals for "expense" types
    const expenses = transactions.filter((t) => t && t.type === 'expense');
    const totalExpensesSum = expenses.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    if (totalExpensesSum === 0) return [];

    const categorySums: Record<string, number> = {};
    expenses.forEach((t) => {
      const cat = t.category || 'Ostalo';
      categorySums[cat] = (categorySums[cat] || 0) + (Number(t.amount) || 0);
    });

    const parsedData: ChartDataItem[] = Object.entries(categorySums)
      .map(([category, amount]) => {
        const style = CATEGORY_STYLE_MAPPING[category] || CATEGORY_STYLE_MAPPING['Ostalo'];
        const percentage = totalExpensesSum > 0 ? (amount / totalExpensesSum) * 100 : 0;
        return {
          category,
          amount,
          percentage,
          color: style.color,
          gradientId: `3d-glossy-${category.toLowerCase()}`,
          depthColor: style.depthColor,
        };
      })
      .sort((a, b) => b.amount - a.amount); // Sort from highest spending

    return parsedData;
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return chartData.reduce((sum, d) => sum + d.amount, 0);
  }, [chartData]);

  // Set selected default category on mount
  useState(() => {
    if (chartData.length > 0) {
      setSelectedCategory(chartData[0].category);
    }
  });

  // Fetch top 5 most expensive transactions for the clicked category modal
  const modalTransactions = useMemo(() => {
    if (!modalCategory) return [];
    return transactions
      .filter((t) => t && t.type === 'expense' && t.category === modalCategory)
      .sort((a, b) => (b.amount || 0) - (a.amount || 0))
      .slice(0, 5);
  }, [transactions, modalCategory]);

  const maxModalAmount = useMemo(() => {
    if (modalTransactions.length === 0) return 1;
    return Math.max(...modalTransactions.map(t => t.amount || 0));
  }, [modalTransactions]);

  const activeCategoryDetail = useMemo(() => {
    const current = hoveredCategory || selectedCategory;
    return chartData.find(d => d.category === current) || chartData[0];
  }, [chartData, selectedCategory, hoveredCategory]);

  // SVG dimensions for D3 output
  const width = 280;
  const height = 280;
  const outerRadius = 100;
  const innerRadius = 55; // Cute donut shape allows beautiful interactive stats in the center!

  // Compute D3 Pie generator
  const pie = d3.pie<ChartDataItem>()
    .value((d) => d.amount)
    .sort(null);

  // D3 Arc generator for the top active slices
  const arcGenerator = d3.arc<d3.PieArcDatum<ChartDataItem>>()
    .innerRadius(innerRadius)
    .outerRadius(outerRadius)
    .padAngle(0.04)
    .cornerRadius(8);

  // Compute 3D side panels extrusion offset
  const depthOffset = 10; // 3D depth thickness (px)

  // Pie angles
  const pieSlices = useMemo(() => {
    if (chartData.length === 0) return [];
    return pie(chartData);
  }, [chartData]);

  if (chartData.length === 0) {
    return (
      <div className="p-5.5 rounded-[30px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 text-center py-10 space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center mx-auto text-indigo-505 shadow-inner">
          <PieChart className="w-6 h-6 text-indigo-400 animate-pulse" />
        </div>
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-500 dark:text-gray-400">
          Udeo Troškova po Kategorijama
        </h3>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 max-w-xs mx-auto leading-relaxed">
          Nema registrovanih rashoda za ovaj mesec. Kada uneseš neki rashod, ovde se automatski pojavljuje 3D interaktivna plastificirana torta!
        </p>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-[30px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-xs font-black uppercase tracking-widest text-gray-800 dark:text-gray-300 flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400 animate-bounce" />
          Kategorije (D3.js 3D Plastic Donut)
        </h3>
        <span className="text-[9px] bg-purple-500/15 text-purple-600 dark:text-purple-400 font-extrabold uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse flex items-center gap-1 shrink-0">
          <Sparkles className="w-2.5 h-2.5" /> Interaktivno
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
        {/* Beautiful D3 3D-oriented Canvas Stage */}
        <div className="flex justify-center items-center relative py-2">
          {/* Centered statistics dashboard inside donut hole */}
          <div className="absolute flex flex-col items-center justify-center text-center select-none pointer-events-none z-20 w-[100px] h-[100px] bg-white/40 dark:bg-[#16192d]/50 backdrop-blur-md rounded-full border border-white/60 dark:border-white/5 shadow-md">
            {activeCategoryDetail ? (
              <>
                <span className="text-[16px] leading-none mb-0.5">
                  {CATEGORY_STYLE_MAPPING[activeCategoryDetail.category]?.icon || '🌀'}
                </span>
                <span className="text-[9px] text-gray-400 dark:text-gray-400 font-bold uppercase truncate max-w-[85px] tracking-wide">
                  {activeCategoryDetail.category}
                </span>
                <span className="text-xs font-black text-gray-800 dark:text-white font-mono mt-0.5">
                  {Math.round(activeCategoryDetail.percentage)}%
                </span>
                <span className="text-[8px] text-gray-400 font-mono mt-0.5 truncate max-w-[85px]">
                  {activeCategoryDetail.amount.toLocaleString()} {currencySymbol}
                </span>
              </>
            ) : (
              <>
                <span className="text-[16px] leading-none mb-1">📊</span>
                <span className="text-[9px] text-gray-400 font-bold uppercase">Ukupno</span>
                <span className="text-xs font-black text-gray-800 dark:text-white font-mono">
                  100%
                </span>
              </>
            )}
          </div>

          {/* Perspective 3D Tilted container to give real isometric illusion! */}
          <div 
            className="relative transform transition-all duration-300 ease-out"
            style={{ 
              perspective: '800px',
              transformStyle: 'preserve-3d'
            }}
          >
            <svg 
              width={width} 
              height={height} 
              className="overflow-visible filter drop-shadow-[0_12px_20px_rgba(0,0,0,0.15)] select-none"
              style={{
                transform: 'rotateX(30deg) rotateZ(-12deg)',
                transformStyle: 'preserve-3d',
              }}
            >
              <defs>
                {/* 3D Glossy / Plastic Toy Shaded Gradients */}
                {chartData.map((d) => {
                  const style = CATEGORY_STYLE_MAPPING[d.category] || CATEGORY_STYLE_MAPPING['Ostalo'];
                  return (
                    <g key={d.gradientId}>
                      {/* Top main surface gradient with highlighted shine */}
                      <linearGradient id={d.gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={style.gradientStart} />
                        <stop offset="65%" stopColor={style.color} />
                        <stop offset="100%" stopColor={style.gradientEnd} />
                      </linearGradient>

                      {/* Side vertical extrusion gradient to look like thick plastic edge */}
                      <linearGradient id={`${d.gradientId}-side`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={style.color} />
                        <stop offset="40%" stopColor={style.depthColor} />
                        <stop offset="100%" stopColor="#0b0c16" />
                      </linearGradient>
                    </g>
                  );
                })}

                {/* 3D Ambient Plastic Overlay Highlight (Plastic Gloss Filter) */}
                <filter id="plastic-gloss" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
                  <feSpecularLighting in="blur" surfaceScale="5" specularConstant="1.2" specularExponent="22" lightingColor="#ffffff" result="specular">
                    <fePointLight x="-100" y="-100" z="150" />
                  </feSpecularLighting>
                  <feComposite in="specular" in2="SourceAlpha" operator="in" result="specular-on-solid" />
                  <feComposite in="SourceGraphic" in2="specular-on-solid" operator="arithmetic" k1="0" k2="1" k3="0.85" k4="0" />
                </filter>
              </defs>

              <g transform={`translate(${width / 2}, ${height / 2})`}>
                
                {/* LAYER 1: 3D EXTRUDED THICKNESS WALLS (We duplicate arcs downwards for the extrusion depth) */}
                {pieSlices.map((slice, index) => {
                  const d3Data = slice.data;
                  const isHovered = hoveredCategory === d3Data.category;
                  const isSelected = selectedCategory === d3Data.category;
                  
                  // Radial offset to pop up slice when active
                  let offsetTranslate = "translate(0, 0)";
                  if (isHovered || isSelected) {
                    const angle = (slice.startAngle + slice.endAngle) / 2;
                    const shiftX = Math.sin(angle) * 8;
                    const shiftY = -Math.cos(angle) * 8;
                    offsetTranslate = `translate(${shiftX}, ${shiftY})`;
                  }

                  const sideArcPath = arcGenerator(slice);

                  return (
                    <motion.g 
                      key={`3d-wall-${d3Data.category}`}
                      className="transition-transform duration-300 ease-out" 
                      transform={offsetTranslate}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 140, 
                        damping: 14, 
                        delay: index * 0.08 
                      }}
                      style={{ originX: 0, originY: 0 }}
                    >
                      {/* Stacked 3D layers to create solid continuous vertical walls */}
                      {Array.from({ length: depthOffset }).map((_, step) => (
                        <path
                          key={step}
                          d={sideArcPath || undefined}
                          fill={`url(#${d3Data.gradientId}-side)`}
                          opacity={0.88 - (step * 0.05)}
                          transform={`translate(0, ${step + 1})`}
                        />
                      ))}
                    </motion.g>
                  );
                })}

                {/* LAYER 2: TOP INTERACTIVE SURFACES (Vibrant glossy plastic finish) */}
                {pieSlices.map((slice, index) => {
                  const d3Data = slice.data;
                  const isHovered = hoveredCategory === d3Data.category;
                  const isSelected = selectedCategory === d3Data.category;

                  const angle = (slice.startAngle + slice.endAngle) / 2;
                  
                  // Interactive lift pop displacement
                  let offsetTranslate = "translate(0, 0)";
                  if (isHovered || isSelected) {
                    const shiftX = Math.sin(angle) * 8;
                    const shiftY = -Math.cos(angle) * 8;
                    offsetTranslate = `translate(${shiftX}, ${shiftY})`;
                  }

                  const topArcPath = arcGenerator(slice);

                  return (
                    <motion.g
                      key={`top-surf-${d3Data.category}`}
                      className="transition-all duration-300 ease-out cursor-pointer"
                      transform={offsetTranslate}
                      onClick={() => {
                        triggerHaptic('medium');
                        setSelectedCategory(
                          selectedCategory === d3Data.category ? null : d3Data.category
                        );
                        setModalCategory(d3Data.category);
                      }}
                      onMouseEnter={() => {
                        triggerHaptic('light');
                        setHoveredCategory(d3Data.category);
                      }}
                      onMouseLeave={() => {
                        setHoveredCategory(null);
                      }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 140, 
                        damping: 14, 
                        delay: index * 0.08 
                      }}
                      style={{ originX: 0, originY: 0 }}
                    >
                      {/* Solid Glossy Cap */}
                      <path
                        d={topArcPath || undefined}
                        fill={`url(#${d3Data.gradientId})`}
                        filter="url(#plastic-gloss)"
                        className="transition-all duration-200"
                        stroke="rgba(255,255,255,0.4)"
                        strokeWidth="1.2"
                      />

                      {/* Glossy Sheen Overlay highlighting curved edge */}
                      <path
                        d={topArcPath || undefined}
                        fill="none"
                        stroke="rgba(255,255,255,0.5)"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        className="pointer-events-none opacity-40 mix-blend-overlay"
                        transform="scale(0.97)"
                      />

                      {/* Lift shadow for depth */}
                      {(isHovered || isSelected) && (
                        <path
                          d={topArcPath || undefined}
                          fill="none"
                          stroke="rgba(0,0,0,0.25)"
                          strokeWidth="6"
                          className="pointer-events-none"
                          transform="translate(0, 10)"
                        />
                      )}
                    </motion.g>
                  );
                })}

              </g>
            </svg>
          </div>
        </div>

        {/* Beautiful detailed glassmorphic list legend right side */}
        <div className="space-y-2 select-none">
          <div className="text-[9px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500 flex items-center gap-1">
            <Percent className="w-3.5 h-3.5 text-indigo-500" /> Raspodela troškova
          </div>
          
          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {chartData.map((d) => {
              const isSelected = selectedCategory === d.category;
              const isHovered = hoveredCategory === d.category;
              const style = CATEGORY_STYLE_MAPPING[d.category] || CATEGORY_STYLE_MAPPING['Ostalo'];
              
              return (
                <div
                  key={d.category}
                  onMouseEnter={() => setHoveredCategory(d.category)}
                  onMouseLeave={() => setHoveredCategory(null)}
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedCategory(isSelected ? null : d.category);
                    setModalCategory(d.category);
                  }}
                  className={`p-2.5 rounded-2xl cursor-pointer transition border flex items-center justify-between ${
                    isSelected || isHovered
                      ? 'bg-white dark:bg-[#161a2f] border-purple-500/40 shadow-md translate-x-1.5'
                      : 'bg-white/40 dark:bg-black/10 border-transparent hover:bg-white/70'
                  }`}
                >
                  <div className="flex items-center gap-2 max-w-[65%]">
                    {/* Tiny bullet representing colored gloss index */}
                    <div 
                      className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] shadow-sm transform transition duration-300"
                      style={{ 
                        background: `linear-gradient(135deg, ${style.gradientStart}, ${style.gradientEnd})`,
                        boxShadow: `0 4px 8px ${style.color}33`
                      }}
                    >
                      <span className="scale-75 text-white">{style.icon}</span>
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block truncate leading-none">
                        {d.category}
                      </span>
                      <span className="text-[8.5px] font-semibold text-gray-400 dark:text-gray-500">
                        {Math.round(d.percentage)}% udela u rashodima
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-gray-850 dark:text-white font-mono block">
                      {d.amount.toLocaleString()} <span className="text-[9px] font-sans font-normal opacity-75">{currencySymbol}</span>
                    </span>
                    <span className="text-[8.5px] text-gray-450 dark:text-gray-500 block">
                      {transactions.filter(t => t.type === 'expense' && t.category === d.category).length} puta
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick analysis caption insight */}
          {activeCategoryDetail && (
            <div className="p-3 rounded-2xl bg-indigo-500/10 dark:bg-indigo-400/5 border border-indigo-500/10 text-[9px] text-indigo-750 dark:text-indigo-300 leading-normal flex items-start gap-1.5 animate-fadeIn">
              <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <span>
                Najveći trošak ove sekcije je kategorija <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{chartData[0]?.category}</span> sa ukupno <span className="font-mono font-bold">{chartData[0]?.amount.toLocaleString()} {currencySymbol}</span>. Fokusiraj se na nju da smanjiš rashode!
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Top 5 Most Expensive Transactions Modal */}
      <AnimatePresence>
        {modalCategory && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm"
              onClick={() => setModalCategory(null)}
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
              className="relative w-full max-w-sm bg-white/95 dark:bg-[#15192e]/98 backdrop-blur-md rounded-[28px] border border-gray-150/80 dark:border-white/10 shadow-2xl overflow-hidden z-10"
            >
              {/* Header with category colors */}
              {(() => {
                const style = CATEGORY_STYLE_MAPPING[modalCategory] || CATEGORY_STYLE_MAPPING['Ostalo'];
                return (
                  <>
                    <div 
                      className="p-5 pb-4 relative flex items-center justify-between border-b border-gray-100 dark:border-white/5"
                      style={{
                        background: `linear-gradient(135deg, ${style.color}12, ${style.gradientEnd}05)`
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-sm"
                          style={{
                            background: `linear-gradient(135deg, ${style.gradientStart}, ${style.gradientEnd})`
                          }}
                        >
                          <span className="text-white">{style.icon}</span>
                        </div>
                        <div>
                          <h4 className="text-[9px] font-black uppercase tracking-wider text-gray-400 dark:text-gray-500">
                            Analiza Kategorije
                          </h4>
                          <h3 className="text-sm font-extrabold text-gray-850 dark:text-white flex items-center gap-1.5 leading-tight">
                            {modalCategory} <span className="text-xs font-normal text-gray-400 dark:text-gray-500 font-mono">({modalTransactions.length})</span>
                          </h3>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          triggerHaptic('light');
                          setModalCategory(null);
                        }}
                        className="p-2 rounded-xl bg-gray-150 dark:bg-white/5 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-5.5 space-y-4 max-h-[380px] overflow-y-auto">
                      <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider px-1">
                        <span>Top 5 Najvećih Rashoda</span>
                        <span className="font-mono">RSD / Iznos</span>
                      </div>

                      {modalTransactions.length === 0 ? (
                        <div className="text-center py-8 space-y-2">
                          <div className="text-3xl">🏜️</div>
                          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500">
                            Nema registrovanih rashoda za ovu kategoriju.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {modalTransactions.map((tx, idx) => {
                            const ratio = maxModalAmount > 0 ? (tx.amount / maxModalAmount) * 100 : 0;
                            return (
                              <motion.div
                                key={tx.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                className="p-3 bg-gray-50 dark:bg-[#1b203c]/50 rounded-2xl border border-gray-100 dark:border-white/5 space-y-2 hover:bg-slate-100/60 dark:hover:bg-[#1b203c]/90 transition"
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <div className="min-w-0">
                                    <h5 className="text-xs font-extrabold text-gray-800 dark:text-gray-200 truncate pr-1">
                                      {tx.title || 'Nepoznata transakcija'}
                                    </h5>
                                    <div className="flex items-center gap-1.5 mt-1 text-[9px] text-gray-400 dark:text-gray-500 font-medium">
                                      <span className="flex items-center gap-0.5 whitespace-nowrap shrink-0">
                                        <Calendar className="w-2.5 h-2.5" />
                                        {tx.date}
                                      </span>
                                      {tx.time && (
                                        <span className="shrink-0">• {tx.time}</span>
                                      )}
                                      <span className="flex items-center gap-0.5 whitespace-nowrap shrink-0">
                                        <CreditCard className="w-2.5 h-2.5" />
                                        {tx.paymentMethod}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <span className="text-xs font-black text-rose-500 dark:text-rose-400 font-mono flex items-center gap-0.5 justify-end">
                                      <ArrowDownRight className="w-3 h-3 text-rose-500 shrink-0" />
                                      {tx.amount.toLocaleString()} <span className="text-[9px] font-sans font-normal opacity-75">{currencySymbol}</span>
                                    </span>
                                    {tx.note && (
                                      <p className="text-[8.5px] text-gray-450 dark:text-gray-500 italic mt-0.5 truncate max-w-[120px]" title={tx.note}>
                                        "{tx.note}"
                                      </p>
                                    )}
                                  </div>
                                </div>

                                {/* Custom visual intensity bar proportional to largest expense */}
                                <div className="h-1 w-full bg-gray-200 dark:bg-black/20 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full rounded-full transition-all duration-500"
                                    style={{ 
                                      width: `${ratio}%`,
                                      background: `linear-gradient(90deg, ${style.color}, ${style.gradientStart})`
                                    }}
                                  />
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-[#12162a]/40 border-t border-gray-100 dark:border-white/5 text-center">
                      <button
                        onClick={() => {
                          triggerHaptic('light');
                          setModalCategory(null);
                        }}
                        className="w-full py-2.5 rounded-xl bg-gray-800 dark:bg-white text-white dark:text-gray-900 text-xs font-extrabold hover:opacity-90 active:scale-98 transition shadow"
                      >
                        Zatvori
                      </button>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

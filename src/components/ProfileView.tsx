import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Award, ShieldAlert, Sparkles, TrendingUp, CheckCircle2, User, Camera, Trash2 } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction } from '../types';

interface ProfileViewProps {
  transactions: Transaction[];
  savingsTotal: number;
  avatarImage: string;
  onChangeAvatarImage: (image: string) => void;
  avatarHue: number;
  onChangeAvatarHue: (hue: number) => void;
  avatarGlowOpacity: number;
  onChangeAvatarGlowOpacity: (opacity: number) => void;
  avatarGlowSize: number;
  onChangeAvatarGlowSize: (size: number) => void;
  userName?: string;
  onChangeUserName?: (name: string) => void;
}

export default function ProfileView({
  transactions,
  savingsTotal,
  avatarImage,
  onChangeAvatarImage,
  avatarHue,
  onChangeAvatarHue,
  avatarGlowOpacity,
  onChangeAvatarGlowOpacity,
  avatarGlowSize,
  onChangeAvatarGlowSize,
  userName = 'Boško',
  onChangeUserName,
}: ProfileViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Score calculations
  const totalCount = transactions.length;
  const incomes = transactions.filter(t => t.type === 'income');
  const expenses = transactions.filter(t => t.type === 'expense');
  
  const totalInflow = incomes.reduce((sum, t) => sum + t.amount, 0);
  const totalOutflow = expenses.reduce((sum, t) => sum + t.amount, 0);

  // Elite Rank calculation
  let financialScore = 65; // Base score
  if (totalInflow > 0) {
    const saveFactor = ((totalInflow - totalOutflow) / totalInflow) * 100;
    if (saveFactor > 25) financialScore += 25;
    else if (saveFactor > 10) financialScore += 15;
  }
  if (totalCount > 10) financialScore += 10;
  
  financialScore = Math.min(100, Math.max(20, financialScore));

  let rankName = 'Kadet Štednje';
  let badgeGradient = 'from-blue-500 to-cyan-400';
  
  if (financialScore >= 90) {
    rankName = 'Platinum Elite Guru';
    badgeGradient = 'from-indigo-600 via-purple-600 to-pink-500 shadow-purple-500/20';
  } else if (financialScore >= 75) {
    rankName = 'Zlatni Investitor';
    badgeGradient = 'from-amber-400 to-orange-500 shadow-amber-500/15';
  } else if (financialScore >= 60) {
    rankName = 'Srebrni Analitičar';
    badgeGradient = 'from-gray-400 to-slate-500';
  }

  const triggerEpicHaptic = () => {
    triggerHaptic('heavy');
  };

  const handleAvatarClick = () => {
    triggerHaptic('medium');
    fileInputRef.current?.click();
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic('medium');
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // High-fidelity downscaling canvas to prevent localStorage quota exhaustion
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 192;
        let width = img.width;
        let height = img.height;
        
        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, width, height); // Clear bounds to establish active transparency support
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/png'); // Strictly PNG to preserve alpha layers and transparency
          onChangeAvatarImage(compressedDataUrl);
          triggerHaptic('success');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering file upload click
    triggerHaptic('heavy');
    onChangeAvatarImage('');
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight text-left">
          Moj Profil
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Tvoja lična karta finansijske pismenosti i izgled profila</p>
      </div>

      {/* Main Avatar Card header */}
      <div 
        onClick={triggerEpicHaptic}
        className="p-6 rounded-[30px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 relative overflow-hidden"
      >
        {/* Dynamic Glowing Halo Backlight Background Light */}
        <div 
          className="absolute -right-2 -top-2 w-36 h-36 rounded-full blur-3xl transition-all duration-300 pointer-events-none" 
          style={{ 
            backgroundColor: `hsl(${avatarHue}, 85%, 60%)`,
            opacity: avatarGlowOpacity / 100,
            transform: `scale(${avatarGlowSize / 100})`
          }}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
          <div className="flex items-center gap-4">
            {/* Avatar Picture frame with custom backlight glow border also */}
            <div 
              onClick={handleAvatarClick}
              className="w-18 h-18 rounded-full p-1 relative group cursor-pointer transition-transform active:scale-95 shadow-lg flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
              }}
            >
              {/* Backlight secondary layer inside frame */}
              <div 
                className="absolute inset-0 rounded-full blur-sm opacity-60 pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
                }}
              />

              <div className="w-full h-full rounded-full bg-slate-100 dark:bg-[#13172e] flex items-center justify-center text-gray-500 dark:text-gray-300 overflow-hidden relative z-10">
                {avatarImage ? (
                  <img src={avatarImage} alt="User Profil" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-9 h-9" />
                )}

                {/* Camera upload Overlay trigger */}
                <div className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <Camera className="w-5 h-5" />
                </div>
              </div>

              {/* Upload badge on right-bottom corner */}
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white dark:bg-[#181d33] shadow flex items-center justify-center border border-gray-100 dark:border-gray-800 z-25 text-indigo-505">
                <Camera className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Hidden Input field for choosing image file */}
            <input 
              ref={fileInputRef} 
              type="file" 
              accept="image/*" 
              onChange={handleImageFileChange} 
              className="hidden" 
            />

            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-base font-black text-gray-800 dark:text-gray-100 font-sans leading-none">
                  {userName}
                </h3>
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 animate-spin" />
              </div>
              <p className="text-[10px] text-gray-400 font-semibold mb-2">sasamafi5@gmail.com</p>

              {/* Shield elite tag badge */}
              <span className={`px-3 py-1 bg-gradient-to-r ${badgeGradient} text-white font-extrabold text-[9px] uppercase tracking-widest rounded-full shadow-md`}>
                {rankName}
              </span>
            </div>
          </div>

          {/* Delete Avatar button shown only if custom picture exists */}
          {avatarImage && (
            <button
              onClick={handleDeletePhoto}
              className="self-start sm:self-center px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 hover:text-red-650 text-[10px] font-bold rounded-xl flex items-center gap-1.5 transition active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" /> OBRIŠI SLIKU
            </button>
          )}
        </div>

        {/* Dynamic Backlight Slider Controller (Regleri) */}
        <div className="mt-6 border-t border-black/5 dark:border-white/5 pt-4 space-y-4">
          {/* Slider 1: Boja / Hue */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Boja (Hue)</span>
              <span className="font-mono text-indigo-505 font-bold" style={{ color: `hsl(${avatarHue}, 80%, 55%)` }}>
                Kanal {avatarHue}°
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input 
                type="range"
                min="0"
                max="360"
                value={avatarHue}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeAvatarHue(Number(e.target.value));
                }}
                className="w-full h-1.5 rounded-full accent-[#6366f1] cursor-pointer"
                style={{
                  background: `linear-gradient(to right, 
                    hsl(0, 90%, 55%), hsl(60, 90%, 55%), hsl(120, 90%, 55%), 
                    hsl(180, 90%, 55%), hsl(240, 90%, 55%), hsl(300, 90%, 55%), hsl(360, 90%, 55%))`
                }}
              />
            </div>
          </div>

          {/* Slider 2: Jačina / Brightness (Opacity) */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Jačina (Sjaj)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold">
                {avatarGlowOpacity}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input 
                type="range"
                min="10"
                max="100"
                value={avatarGlowOpacity}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeAvatarGlowOpacity(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-300 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>
          </div>

          {/* Slider 3: Veličina / Glow scale radius size */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Veličina (Radijus)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold">
                {avatarGlowSize}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input 
                type="range"
                min="50"
                max="200"
                value={avatarGlowSize}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeAvatarGlowSize(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-300 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics dashboard circles */}
      <div className="grid grid-cols-3 gap-3">
        {/* Count */}
        <div className="p-3.5 rounded-[22px] bg-[#eef1f7] dark:bg-[#15192e] shadow-md flex flex-col items-center justify-center text-center">
          <span className="text-[9px] font-bold text-gray-400 block tracking-widest uppercase mb-1">
            Transakcije
          </span>
          <span className="text-base font-black font-mono text-gray-800 dark:text-white leading-none">
            {totalCount}
          </span>
          <span className="text-[8px] text-gray-400 mt-0.5 leading-none">
            Upisanih stavki
          </span>
        </div>

        {/* Wealth Rate score */}
        <div className="p-3.5 rounded-[22px] bg-[#eef1f7] dark:bg-[#15192e] shadow-md flex flex-col items-center justify-center text-center">
          <span className="text-[9px] font-bold text-gray-400 block tracking-widest uppercase mb-1">
            Mesečni Score
          </span>
          <span className="text-base font-black font-mono text-indigo-600 dark:text-indigo-400 leading-none">
            {financialScore}%
          </span>
          <span className="text-[8px] text-gray-400 mt-0.5 leading-none">
            Ocena zdravlja
          </span>
        </div>

        {/* Savings Total */}
        <div className="p-3.5 rounded-[22px] bg-[#eef1f7] dark:bg-[#15192e] shadow-md flex flex-col items-center justify-center text-center">
          <span className="text-[9px] font-bold text-gray-400 block tracking-widest uppercase mb-1">
            Ciljna štednja
          </span>
          <span className="text-base font-black font-mono text-emerald-500 leading-none">
            {savingsTotal > 1000 ? `${(savingsTotal / 1000).toFixed(0)}k` : savingsTotal}
          </span>
          <span className="text-[8px] text-gray-400 mt-0.5 leading-none font-sans">
            Alocirano
          </span>
        </div>
      </div>

      {/* Financial health metric card with detailed progress bar */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase tracking-widest text-[#6366f1] flex items-center gap-1.5">
          <Award className="w-4 h-4" /> Detaljna ocena budžeta
        </h3>

        <div className="space-y-2">
          <div className="relative h-4 w-full bg-slate-200 dark:bg-black/25 rounded-full overflow-hidden shadow-inner flex items-center">
            {/* Glowing fill and score text */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${financialScore}%` }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className={`h-full rounded-full bg-gradient-to-r ${badgeGradient}`}
            />
          </div>

          <div className="flex justify-between items-center text-[11px] font-medium text-gray-500">
            <span>Početni status</span>
            <span className="font-bold text-gray-800 dark:text-gray-150 uppercase tracking-widest text-[9px]">
              {financialScore > 85 ? 'ODLIČNO STANJE ⭐' : 'POTREBNA ŠTEDNJA ⚠️'}
            </span>
            <span>Ušteda 100%</span>
          </div>
        </div>

        <div className="border-t border-black/5 dark:border-white/5 pt-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-200 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Uspešno evidentirano preko 5 transakcija prošle nedelje.</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-700 dark:text-gray-200 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Nema kritično zakasnelih računa niti rate plaćanja.</span>
          </div>
          {financialScore < 90 && (
            <div className="flex items-center gap-2 text-xs text-gray-650 dark:text-gray-300 font-semibold">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0" />
              <span>Savet: Povećaj ušteđevinu za bar 5.000 RSD da pređeš u Platinum status!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

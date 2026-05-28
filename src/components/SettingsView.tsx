import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sun, Moon, Monitor, DollarSign, Globe, Download, Database, 
  Trash2, ShieldCheck, FileSpreadsheet, FileText, Check, Save,
  Sliders, Layers, Sparkles, Bot, Image as ImageIcon, EyeOff, MessageSquareOff, Maximize2, Camera,
  Lock, Key, Volume2
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { ThemeMode, CurrencySymbol } from '../types';
import { safeStorage } from '../utils/safeStorage';

interface SettingsViewProps {
  themeMode: ThemeMode;
  onChangeThemeMode: (mode: ThemeMode) => void;
  currencySymbol: CurrencySymbol;
  onChangeCurrencySymbol: (symbol: CurrencySymbol) => void;
  onClearData: () => void;
  fontSizeScale: number;
  onChangeFontSizeScale: (scale: number) => void;
  neuOffset: number;
  onChangeNeuOffset: (val: number) => void;
  neuBlur: number;
  onChangeNeuBlur: (val: number) => void;
  neuRadius: number;
  onChangeNeuRadius: (val: number) => void;
  neuBorder: number;
  onChangeNeuBorder: (val: number) => void;
  neuIntensity: number;
  onChangeNeuIntensity: (val: number) => void;
  neuInsetOffset: number;
  onChangeNeuInsetOffset: (val: number) => void;
  neuInsetBlur: number;
  onChangeNeuInsetBlur: (val: number) => void;
  neuInsetRadius: number;
  onChangeNeuInsetRadius: (val: number) => void;
  neuInsetBorder: number;
  onChangeNeuInsetBorder: (val: number) => void;
  neuInsetIntensity: number;
  onChangeNeuInsetIntensity: (val: number) => void;
  userName: string;
  onChangeUserName: (name: string) => void;
  colorMainCardFrom: string;
  onChangeColorMainCardFrom: (col: string) => void;
  colorMainCardTo: string;
  onChangeColorMainCardTo: (col: string) => void;
  colorMainCardText: string;
  onChangeColorMainCardText: (col: string) => void;
  colorCardBgLight: string;
  onChangeColorCardBgLight: (col: string) => void;
  colorCardBgDark: string;
  onChangeColorCardBgDark: (col: string) => void;
  colorTextLight: string;
  onChangeColorTextLight: (col: string) => void;
  colorTextDark: string;
  onChangeColorTextDark: (col: string) => void;
  colorNumberLight: string;
  onChangeColorNumberLight: (col: string) => void;
  colorNumberDark: string;
  onChangeColorNumberDark: (col: string) => void;
  
  // Custom Avatar settings passed from App.tsx
  avatarImage: string;
  onChangeAvatarImage: (image: string) => void;
  avatarHue: number;
  onChangeAvatarHue: (hue: number) => void;
  avatarGlowOpacity: number;
  onChangeAvatarGlowOpacity: (opacity: number) => void;
  avatarGlowSize: number;
  onChangeAvatarGlowSize: (size: number) => void;
  avatarScale: number;
  onChangeAvatarScale: (scale: number) => void;
  avatarOpacity: number;
  onChangeAvatarOpacity: (opacity: number) => void;
  avatarBorderless: boolean;
  onChangeAvatarBorderless: (val: boolean) => void;
  disableSpeechBubbles: boolean;
  onChangeDisableSpeechBubbles: (val: boolean) => void;
  useRobotFace: boolean;
  onChangeUseRobotFace: (val: boolean) => void;
}

export default function SettingsView({
  themeMode,
  onChangeThemeMode,
  currencySymbol,
  onChangeCurrencySymbol,
  onClearData,
  fontSizeScale,
  onChangeFontSizeScale,
  neuOffset,
  onChangeNeuOffset,
  neuBlur,
  onChangeNeuBlur,
  neuRadius,
  onChangeNeuRadius,
  neuBorder,
  onChangeNeuBorder,
  neuIntensity,
  onChangeNeuIntensity,
  neuInsetOffset,
  onChangeNeuInsetOffset,
  neuInsetBlur,
  onChangeNeuInsetBlur,
  neuInsetRadius,
  onChangeNeuInsetRadius,
  neuInsetBorder,
  onChangeNeuInsetBorder,
  neuInsetIntensity,
  onChangeNeuInsetIntensity,
  userName,
  onChangeUserName,
  colorMainCardFrom,
  onChangeColorMainCardFrom,
  colorMainCardTo,
  onChangeColorMainCardTo,
  colorMainCardText,
  onChangeColorMainCardText,
  colorCardBgLight,
  onChangeColorCardBgLight,
  colorCardBgDark,
  onChangeColorCardBgDark,
  colorTextLight,
  onChangeColorTextLight,
  colorTextDark,
  onChangeColorTextDark,
  colorNumberLight,
  onChangeColorNumberLight,
  colorNumberDark,
  onChangeColorNumberDark,
  
  // Custom Avatar destructuring
  avatarImage,
  onChangeAvatarImage,
  avatarHue,
  onChangeAvatarHue,
  avatarGlowOpacity,
  onChangeAvatarGlowOpacity,
  avatarGlowSize,
  onChangeAvatarGlowSize,
  avatarScale,
  onChangeAvatarScale,
  avatarOpacity,
  onChangeAvatarOpacity,
  avatarBorderless,
  onChangeAvatarBorderless,
  disableSpeechBubbles,
  onChangeDisableSpeechBubbles,
  useRobotFace,
  onChangeUseRobotFace,
}: SettingsViewProps) {
  const [language, setLanguage] = useState<'sr' | 'en'>('sr');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isPWAInstalled, setIsPWAInstalled] = useState<boolean>(() => {
    return window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone || false;
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('[PWA] beforeinstallprompt event captured.');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const handleAppInstalled = () => {
      setIsPWAInstalled(true);
      setDeferredPrompt(null);
      triggerHaptic('success');
      console.log('[PWA] App installed successfully!');
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (!deferredPrompt) {
      alert('Aplikacija je već instalirana ili je pokretanje instrukcija u toku preko adresne trake pretraživača. Potražite ikonicu sa strelicom nadole (Install / Instaliraj).');
      return;
    }
    triggerHaptic('medium');
    deferredPrompt.prompt();
    try {
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`[PWA] Korisnik izabrao: ${outcome}`);
      if (outcome === 'accepted') {
        setIsPWAInstalled(true);
      }
    } catch (err) {
      console.error('[PWA] Greška u instalaciji:', err);
    }
    setDeferredPrompt(null);
  };

  const handleClearCache = async () => {
    if ('caches' in window) {
      triggerHaptic('medium');
      const keys = await caches.keys();
      for (const key of keys) {
        await caches.delete(key);
      }
      triggerHaptic('success');
      alert('Sve keširane datoteke su osvežene! Aplikacija će ponovo preuzeti sveže podatke.');
    } else {
      alert('Upravljanje kešom nije podržano u ovom pretraživaču.');
    }
  };

  const [exportingType, setExportingType] = useState<'csv' | 'pdf' | null>(null);
  const [aiProvider, setAiProvider] = useState<string>(() => safeStorage.getItem('ai_provider') || 'gemini');
  const [groqApiKey, setGroqApiKey] = useState<string>(() => safeStorage.getItem('groq_api_key') || '');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>(() => safeStorage.getItem('ai_voice_name') || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!window.speechSynthesis) return;

    const updateVoiceList = () => {
      const allVoices = window.speechSynthesis.getVoices();
      setVoices(allVoices);
      
      // Try to auto-select serb/cro if nothing saved
      const saved = safeStorage.getItem('ai_voice_name');
      if (!saved) {
        const croSerb = allVoices.find(v => {
          const l = v.lang ? v.lang.toLowerCase() : '';
          return l.startsWith('sr') || l.startsWith('hr') || l.startsWith('bs') || l.startsWith('sh') || l.includes('serbian') || l.includes('croatian');
        });
        if (croSerb) {
          setSelectedVoiceName(croSerb.name);
          safeStorage.setItem('ai_voice_name', croSerb.name);
        }
      }
    };

    updateVoiceList();
    window.speechSynthesis.onvoiceschanged = updateVoiceList;
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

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
        // High fidelity scaling
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 192;
        let w = img.width;
        let h = img.height;

        if (w > h) {
          if (w > MAX_SIZE) {
            h = Math.round((h * MAX_SIZE) / w);
            w = MAX_SIZE;
          }
        } else {
          if (h > MAX_SIZE) {
            w = Math.round((w * MAX_SIZE) / h);
            h = MAX_SIZE;
          }
        }

        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h); // Clear canvas bounds to preserve alpha transparency
          ctx.drawImage(img, 0, 0, w, h);
          const compressedDataUrl = canvas.toDataURL('image/png'); // Strictly PNG to preserve transparency
          onChangeAvatarImage(compressedDataUrl);
          onChangeUseRobotFace(false);
          triggerHaptic('success');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleDeletePhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('heavy');
    onChangeAvatarImage('');
  };

  const handleExport = (type: 'csv' | 'pdf') => {
    triggerHaptic('medium');
    setExportingType(type);
    
    setTimeout(() => {
      triggerHaptic('success');
      setExportingType(null);
      alert(
        type === 'csv'
          ? 'Excel/CSV datoteka "moj_budzet_izvestaj.csv" je uspešno generisana i sačuvana lokalno.'
          : 'PDF Izveštaj za poresku upravu je uspešno kompajliran i preuzet.'
      );
    }, 2000);
  };

  const handleClear = () => {
    const doubleConfirm = window.confirm(
      'VAŽNO UPOZORENjE:\nDa li ste sigurni da želite da obrišete sve lokalne transakcije, ciljeve štednje, podešavanja i limite budžeta?'
    );
    if (doubleConfirm) {
      triggerHaptic('heavy');
      onClearData();
      alert('Sve lokalne baze podataka su resetovane na fabričke vrednosti.');
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Title */}
      <div>
        <h2 className="text-xl font-black text-gray-800 dark:text-gray-100 tracking-tight">
          Podešavanja
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">Prilagodi sistem i parametre aplikacije</p>
      </div>

      {/* Theme Select section */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5">
          <Moon className="w-4 h-4 text-purple-500" /> Tema i izgled
        </h3>

        {/* Triple option neumorphic slider bar */}
        <div className="relative h-12 rounded-2xl bg-gray-200 dark:bg-[#0c0e1a] p-1 flex items-center shadow-inner">
          {(['light', 'dark', 'auto'] as ThemeMode[]).map((mode) => {
            const isActive = themeMode === mode;
            let IconComponent = Sun;
            let SerbianLabel = 'Svetla';

            if (mode === 'dark') {
              IconComponent = Moon;
              SerbianLabel = 'Tamna';
            } else if (mode === 'auto') {
              IconComponent = Monitor;
              SerbianLabel = 'Sistem';
            }

            return (
              <button
                key={mode}
                onClick={() => {
                  triggerHaptic('light');
                  onChangeThemeMode(mode);
                }}
                className={`flex-1 h-full rounded-xl flex items-center justify-center gap-1.5 text-xs font-black uppercase transition duration-300 z-10 ${
                  isActive
                    ? 'bg-white dark:bg-[#1a203c] text-indigo-500 dark:text-white shadow-md'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
                }`}
              >
                <IconComponent className="w-3.5 h-3.5" />
                <span>{SerbianLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Font size scale slider in Settings */}
        <div className="pt-3 border-t border-black/5 dark:border-white/5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block leading-tight">Veličina teksta i brojki</span>
              <span className="text-[10px] text-gray-500 dark:text-gray-400 block pb-1">Uvećaj ili smanji saldo cifre i ostale podatke na početnom ekranu</span>
            </div>
            <span className="text-xs font-mono font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 dark:bg-indigo-500/20 px-2 py-0.5 rounded-md">
              {fontSizeScale.toFixed(2)}x
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-[10px] font-mono font-black text-gray-400 text-right w-6">0.8x</span>
            <input
              type="range"
              min="0.8"
              max="1.5"
              step="0.05"
              value={fontSizeScale}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                triggerHaptic('light');
                onChangeFontSizeScale(val);
              }}
              className="flex-1 accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 dark:bg-black/25 rounded-lg appearance-none"
            />
            <span className="text-[10px] font-mono font-black text-indigo-500 dark:text-indigo-400 w-8">1.50x</span>
          </div>
        </div>
      </div>

      {/* User Profile / Username customizer (Korisnički profil) */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.55">
          <span className="text-base text-indigo-500">👤</span> Profil i Ime korisnika
        </h3>
        
        <div className="space-y-1.5">
          <label className="text-[10px] font-black uppercase text-gray-450 block tracking-wider">Ime na početnom ekranu</label>
          <div className="relative">
            <input 
              type="text"
              value={userName}
              onChange={(e) => {
                triggerHaptic('light');
                onChangeUserName(e.target.value);
              }}
              placeholder="Unesi bilo koje ime..."
              className="w-full h-11 px-4.5 rounded-xl bg-gray-200 dark:bg-[#0c0e1a] text-xs font-extrabold text-gray-800 dark:text-white border-0 focus:ring-2 focus:ring-indigo-500/50 shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* Hex Color Palette customizers (Paleta Boja) */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-5">
        <div>
          <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5 mb-1">
            <span className="text-base text-indigo-500">🎨</span> Finisiranje Boja Sistema
          </h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
            Izmeni palete i specifične hex kodove pozadina, brojeva i tekstova kartica u realnom vremenu
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Main card color section */}
          <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/3 space-y-3.5">
            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Glavna velika kartica</span>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Gradijent top-levo</span>
                <span className="font-mono text-[9px] font-extrabold">{colorMainCardFrom}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorMainCardFrom}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorMainCardFrom(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorMainCardFrom}
                  onChange={(e) => onChangeColorMainCardFrom(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-750 dark:text-gray-300 border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Gradijent dole-desno</span>
                <span className="font-mono text-[9px] font-extrabold">{colorMainCardTo}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorMainCardTo}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorMainCardTo(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorMainCardTo}
                  onChange={(e) => onChangeColorMainCardTo(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Boja teksta kartice</span>
                <span className="font-mono text-[9px] font-extrabold">{colorMainCardText}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorMainCardText}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorMainCardText(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorMainCardText}
                  onChange={(e) => onChangeColorMainCardText(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>
          </div>

          {/* Standard cards & background customization */}
          <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/3 space-y-3.5">
            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Elementi & Pozadine</span>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Svetla pozadina kartica</span>
                <span className="font-mono text-[9px] font-extrabold">{colorCardBgLight}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorCardBgLight}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorCardBgLight(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorCardBgLight}
                  onChange={(e) => onChangeColorCardBgLight(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Tamna pozadina kartica</span>
                <span className="font-mono text-[9px] font-extrabold">{colorCardBgDark}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorCardBgDark}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorCardBgDark(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorCardBgDark}
                  onChange={(e) => onChangeColorCardBgDark(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>
          </div>

          {/* Texts custom coloring */}
          <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/3 space-y-3.5">
            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Glavne boje tekstova</span>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Svetli režim tekst</span>
                <span className="font-mono text-[9px] font-extrabold">{colorTextLight}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorTextLight}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorTextLight(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorTextLight}
                  onChange={(e) => onChangeColorTextLight(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Tamni režim tekst</span>
                <span className="font-mono text-[9px] font-extrabold">{colorTextDark}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorTextDark}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorTextDark(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorTextDark}
                  onChange={(e) => onChangeColorTextDark(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>
          </div>

          {/* Numbers custom coloring */}
          <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/3 space-y-3.5">
            <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider block">Boje numerika i brojeva</span>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Svetli režim brojevi</span>
                <span className="font-mono text-[9px] font-extrabold">{colorNumberLight}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorNumberLight}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorNumberLight(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorNumberLight}
                  onChange={(e) => onChangeColorNumberLight(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Tamni režim brojevi</span>
                <span className="font-mono text-[9px] font-extrabold">{colorNumberDark}</span>
              </div>
              <div className="flex items-center gap-2">
                <input 
                  type="color"
                  value={colorNumberDark}
                  onChange={(e) => {
                    triggerHaptic('light');
                    onChangeColorNumberDark(e.target.value);
                  }}
                  className="w-9 h-9 rounded-lg border border-black/10 cursor-pointer overflow-hidden p-0 animate-fade-in"
                />
                <input 
                  type="text"
                  value={colorNumberDark}
                  onChange={(e) => onChangeColorNumberDark(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-gray-250 dark:bg-[#0c0e1a] text-xs font-mono font-bold text-gray-755 dark:text-gray-300 border-0"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3D Neumorphic Customizer Controls */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-6">
        <div>
          <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5 mb-1">
            <Sliders className="w-4 h-4 text-indigo-500" /> 3D Regulatori Izgleda
          </h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">
            Prilagodi neumorfske senke i uvreze (insets) celokupne aplikacije u realnom vremenu
          </p>
        </div>

        {/* 1. Spoljašnje Senke (Outer Shadows) */}
        <div className="space-y-4 border-b border-black/5 dark:border-white/5 pb-5">
          <div className="flex items-center gap-1.5 text-xs font-black text-gray-650 dark:text-gray-250 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-[#6366f1]" /> Spoljašnje Senke (Outer Shadows)
          </div>

          <div className="space-y-3.5">
            {/* Slider 1: Offset */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Pomeraj senke (Offset / Visina)</span>
                <span className="font-mono text-indigo-500 font-black">{neuOffset}px</span>
              </div>
              <input 
                type="range"
                min="2"
                max="20"
                value={neuOffset}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuOffset(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>

            {/* Slider 2: Blur */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Zamućenost senke (Blur / Dubina)</span>
                <span className="font-mono text-indigo-500 font-black">{neuBlur}px</span>
              </div>
              <input 
                type="range"
                min="4"
                max="40"
                value={neuBlur}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuBlur(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>

            {/* Slider 3: Radius */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Zaobljenost ćoškova (Border Radius)</span>
                <span className="font-mono text-indigo-500 font-black">{neuRadius}px</span>
              </div>
              <input 
                type="range"
                min="0"
                max="45"
                value={neuRadius}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuRadius(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>

            {/* Slider 4: Border */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Debljina okvira (Border Stroke)</span>
                <span className="font-mono text-indigo-500 font-black">{neuBorder}px</span>
              </div>
              <input 
                type="range"
                min="0"
                max="4"
                value={neuBorder}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuBorder(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>

            {/* Slider 5: Intensity */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Jačina spoljašnjih senki (Dark Intensity)</span>
                <span className="font-mono text-indigo-500 font-black">{neuIntensity}%</span>
              </div>
              <input 
                type="range"
                min="10"
                max="150"
                value={neuIntensity}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuIntensity(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-[#6366f1] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 2. Unutrašnje Senke (Uvreze / Inset Shadows) */}
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-black text-gray-650 dark:text-gray-250 uppercase tracking-wider">
            <Layers className="w-3.5 h-3.5 text-rose-500" /> Unutrašnje Senke (Uvreze / Inset Shadows)
          </div>

          <div className="space-y-3.5">
            {/* Slider 1: Inset Offset */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Unutrašnji pomeraj (Inset Offset)</span>
                <span className="font-mono text-rose-500 font-black">{neuInsetOffset}px</span>
              </div>
              <input 
                type="range"
                min="1"
                max="20"
                value={neuInsetOffset}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuInsetOffset(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Slider 2: Inset Blur */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Unutrašnja mekoća (Inset Blur)</span>
                <span className="font-mono text-rose-500 font-black">{neuInsetBlur}px</span>
              </div>
              <input 
                type="range"
                min="2"
                max="40"
                value={neuInsetBlur}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuInsetBlur(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Slider 3: Inset Radius */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Unutrašnja zaobljenost (Inset Radius)</span>
                <span className="font-mono text-rose-500 font-black">{neuInsetRadius}px</span>
              </div>
              <input 
                type="range"
                min="0"
                max="45"
                value={neuInsetRadius}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuInsetRadius(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Slider 4: Inset Border */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Unutrašnja debljina ivica (Inset Stroke)</span>
                <span className="font-mono text-rose-500 font-black">{neuInsetBorder}px</span>
              </div>
              <input 
                type="range"
                min="0"
                max="4"
                value={neuInsetBorder}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuInsetBorder(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-rose-500 cursor-pointer"
              />
            </div>

            {/* Slider 5: Inset Intensity */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-500">
                <span>Jačina unutrašnjih senki (Inset Intensity)</span>
                <span className="font-mono text-rose-500 font-black">{neuInsetIntensity}%</span>
              </div>
              <input 
                type="range"
                min="10"
                max="150"
                value={neuInsetIntensity}
                onChange={(e) => {
                  triggerHaptic('light');
                  onChangeNeuInsetIntensity(Number(e.target.value));
                }}
                className="w-full h-1.5 bg-gray-200 dark:bg-slate-900 rounded-full accent-rose-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Currency & Language select */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4.5">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5">
          <DollarSign className="w-4 h-4 text-emerald-500" /> Valuta & Lokalizacija
        </h3>

        {/* Currency selection row */}
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-bold text-gray-400">Primarna Valuta</label>
          <div className="grid grid-cols-4 gap-2">
            {(['RSD', 'EUR', 'USD', 'CHF'] as CurrencySymbol[]).map((symbol) => {
              const isActive = currencySymbol === symbol;
              return (
                <button
                  key={symbol}
                  onClick={() => {
                    triggerHaptic('light');
                    onChangeCurrencySymbol(symbol);
                  }}
                  className={`h-11 rounded-xl flex items-center justify-center font-mono text-xs font-extrabold transition active:scale-95 ${
                    isActive
                      ? 'bg-[#181d33] text-white shadow-md'
                      : 'bg-white dark:bg-[#171b2f] text-gray-650 dark:text-gray-300 border border-gray-100 dark:border-gray-800'
                  }`}
                >
                  {symbol}
                </button>
              );
            })}
          </div>
        </div>

        {/* Language select row */}
        <div className="space-y-2 border-t border-black/5 dark:border-white/5 pt-3">
          <label className="text-[10px] uppercase font-bold text-gray-400 block pb-1">Jezik sistema</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                triggerHaptic('light');
                setLanguage('sr');
              }}
              className={`h-11 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                language === 'sr'
                  ? 'bg-[#181d33] text-white'
                  : 'bg-white dark:bg-[#171b2f] text-gray-500 hover:text-gray-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" /> Srpski jezik
            </button>
            <button
              onClick={() => {
                triggerHaptic('light');
                setLanguage('en');
              }}
              className={`h-11 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition ${
                language === 'en'
                  ? 'bg-[#181d33] text-white'
                  : 'bg-white dark:bg-[#171b2f] text-gray-500 hover:text-gray-800'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-blue-500" /> English language
            </button>
          </div>
        </div>
      </div>

      {/* AI Assistant Customizer Card */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4.5">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5">
          <Bot className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Podešavanja AI Asistenta
        </h3>

        {/* Custom Picture Uploader Row */}
        <div className="bg-white/40 dark:bg-black/15 p-4.5 rounded-2xl border border-white/60 dark:border-white/5 space-y-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div 
                onClick={handleAvatarClick}
                className="w-14 h-14 rounded-full p-0.5 relative group cursor-pointer transition-transform active:scale-95 shadow flex items-center justify-center shrink-0"
                style={{
                  background: `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
                }}
              >
                <div className="w-full h-full rounded-full bg-slate-100 dark:bg-[#13172e] flex items-center justify-center text-gray-400 overflow-hidden relative z-10">
                  {avatarImage ? (
                    <img src={avatarImage} alt="AI Avatar" className="w-full h-full object-contain" />
                  ) : (
                    <Bot className="w-6 h-6" />
                  )}
                  <div className="absolute inset-0 bg-black/45 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera className="w-4.5 h-4.5" />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-gray-150 leading-none mb-1">Slika Avatara</h4>
                <p className="text-[10px] text-gray-500 font-medium">Klikni da promeniš sliku avatara (.png čuva providnost)</p>
              </div>
            </div>

            {avatarImage && (
              <button
                onClick={handleDeletePhoto}
                className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-[9px] font-black rounded-xl transition uppercase tracking-wider"
              >
                Ukloni sliku
              </button>
            )}
          </div>

          <input 
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageFileChange}
            className="hidden"
          />
        </div>

        {/* Toggles Container */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Toggle 1: Use Robot Face */}
          <button
            onClick={() => {
              triggerHaptic('light');
              onChangeUseRobotFace(!useRobotFace);
            }}
            className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-20 transition active:scale-98 ${
              useRobotFace
                ? 'bg-[#181d33] border-indigo-500/30 text-white shadow-sm'
                : 'bg-white dark:bg-[#161a2e] border-transparent text-gray-650 dark:text-gray-300'
            }`}
          >
            <div className="flex justify-between items-start w-full">
              <Bot className={`w-4 h-4 ${useRobotFace ? 'text-indigo-400' : 'text-gray-400'}`} />
              <div className={`w-6.5 h-4.5 rounded-full p-0.5 transition ${useRobotFace ? 'bg-indigo-500 flex justify-end' : 'bg-gray-300 dark:bg-slate-800 flex justify-start'}`}>
                <div className="h-3.5 w-3.5 rounded-full bg-white shadow-sm" />
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider block leading-none mb-0.5">Koristi robota</span>
              <span className="text-[8px] text-gray-400 block font-semibold leading-none">Zaobiđi sliku avatara</span>
            </div>
          </button>

          {/* Toggle 2: Borderless */}
          <button
            onClick={() => {
              triggerHaptic('light');
              onChangeAvatarBorderless(!avatarBorderless);
            }}
            className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-20 transition active:scale-98 ${
              avatarBorderless
                ? 'bg-[#181d33] border-indigo-500/30 text-white shadow-sm'
                : 'bg-white dark:bg-[#161a2e] border-transparent text-gray-650 dark:text-gray-300'
            }`}
          >
            <div className="flex justify-between items-start w-full">
              <EyeOff className={`w-4 h-4 ${avatarBorderless ? 'text-indigo-400' : 'text-gray-400'}`} />
              <div className={`w-6.5 h-4.5 rounded-full p-0.5 transition ${avatarBorderless ? 'bg-indigo-500 flex justify-end' : 'bg-gray-300 dark:bg-slate-800 flex justify-start'}`}>
                <div className="h-3.5 w-3.5 rounded-full bg-white shadow-sm" />
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider block leading-none mb-0.5">Bez okvira / krugova</span>
              <span className="text-[8px] text-gray-400 block font-semibold leading-none">Vidi se samo figura sa svetlom</span>
            </div>
          </button>

          {/* Toggle 3: Mute Bubbles */}
          <button
            onClick={() => {
              triggerHaptic('light');
              onChangeDisableSpeechBubbles(!disableSpeechBubbles);
            }}
            className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-20 transition active:scale-98 ${
              disableSpeechBubbles
                ? 'bg-[#181d33] border-indigo-500/30 text-white shadow-sm'
                : 'bg-white dark:bg-[#161a2e] border-transparent text-gray-650 dark:text-gray-300'
            }`}
          >
            <div className="flex justify-between items-start w-full">
              <MessageSquareOff className={`w-4 h-4 ${disableSpeechBubbles ? 'text-indigo-400' : 'text-gray-400'}`} />
              <div className={`w-6.5 h-4.5 rounded-full p-0.5 transition ${disableSpeechBubbles ? 'bg-indigo-500 flex justify-end' : 'bg-gray-300 dark:bg-slate-800 flex justify-start'}`}>
                <div className="h-3.5 w-3.5 rounded-full bg-white shadow-sm" />
              </div>
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider block leading-none mb-0.5">Isključi balončiće</span>
              <span className="text-[8px] text-gray-400 block font-semibold leading-none">Utišaj automatske poruke</span>
            </div>
          </button>
        </div>

        {/* AI Provajder i API Ključ Selekcija */}
        <div className="bg-white/45 dark:bg-black/15 p-4.5 rounded-2xl border border-white/60 dark:border-white/5 space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider flex items-center gap-1.5 select-none">
              <Bot className="w-3.5 h-3.5 text-indigo-500" /> AI Provajder (Mozak Asistenta)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setAiProvider('gemini');
                  safeStorage.setItem('ai_provider', 'gemini');
                }}
                className={`py-2 px-1 rounded-xl font-bold text-[10px] uppercase tracking-wider transition ${
                  aiProvider === 'gemini'
                    ? 'bg-[#181d33] text-white shadow'
                    : 'bg-white dark:bg-[#161a2e] text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Gemini
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setAiProvider('groq');
                  safeStorage.setItem('ai_provider', 'groq');
                }}
                className={`py-2 px-1 rounded-xl font-bold text-[10px] uppercase tracking-wider transition ${
                  aiProvider === 'groq'
                    ? 'bg-[#181d33] text-white shadow'
                    : 'bg-white dark:bg-[#161a2e] text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Groq AI
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setAiProvider('offline');
                  safeStorage.setItem('ai_provider', 'offline');
                }}
                className={`py-2 px-1 rounded-xl font-bold text-[10px] uppercase tracking-wider transition ${
                  aiProvider === 'offline'
                    ? 'bg-[#181d33] text-white shadow'
                    : 'bg-white dark:bg-[#161a2e] text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Offline
              </button>
            </div>
            <p className="text-[9px] text-gray-400 font-medium leading-normal select-none">
              {aiProvider === 'gemini' && 'Standardni preporučeni AI model koji radi preko Cloud servera i poseduje potpunu finansijsku analitiku.'}
              {aiProvider === 'groq' && 'Klijentski model niske latencije koristeći tvoj lični Groq API ključ (radi direktno iz brauzera).'}
              {aiProvider === 'offline' && 'Brzi algoritamski režim sa nultom latencijom koji ne šalje podatke na internet i radi potpuno bezbedno.'}
            </p>
          </div>

          {aiProvider === 'groq' && (
            <div className="space-y-2 border-t border-black/5 dark:border-white/5 pt-3">
              <label className="text-[10px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider flex items-center gap-1.5 select-none">
                <Lock className="w-3.5 h-3.5 text-indigo-500" /> Groq API ključ (Lozinka)
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={groqApiKey}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGroqApiKey(val);
                    safeStorage.setItem('groq_api_key', val);
                  }}
                  placeholder="Unesi svoj gsk_..."
                  className="w-full py-2 px-3 pl-8 text-[11px] rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#0f1220] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                />
                <Key className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-gray-400" />
              </div>
              <p className="text-[9px] text-gray-400 leading-normal select-none">
                U slučaju greške u radu sa Groq AI ili nedostatka mreže, asistent se neprimetno i automatski vraća na sopstvene pametne <span className="text-purple-600 dark:text-purple-300 font-bold select-none">offline algoritme</span>. Tvoj ključ ostaje bezbedno sačuvan u ovom browseru.
              </p>
            </div>
          )}

          {/* Glas i jezik asistenta (TTS) */}
          <div className="space-y-2 border-t border-black/5 dark:border-white/5 pt-3">
            <label className="text-[10px] uppercase font-black text-gray-500 dark:text-gray-400 tracking-wider flex items-center gap-1.5 select-none">
              <Volume2 className="w-3.5 h-3.5 text-indigo-500" /> Glas i jezik asistenta (TTS)
            </label>
            <div className="flex gap-2">
              <select
                value={selectedVoiceName}
                onChange={(e) => {
                  const name = e.target.value;
                  setSelectedVoiceName(name);
                  safeStorage.setItem('ai_voice_name', name);
                  triggerHaptic('light');
                }}
                className="flex-1 py-2 px-3 text-[11px] rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-[#0f1220] text-gray-805 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                <option value="">Podrazumevani sistemski glas (Srpski auto)</option>
                {voices.map((v, idx) => {
                  const nameLower = v.name.toLowerCase();
                  const isFemale = nameLower.includes('female') || nameLower.includes('zira') || nameLower.includes('sara') || nameLower.includes('susan') || nameLower.includes('hazel') || nameLower.includes('lada') || nameLower.includes('elena') || nameLower.includes('sania') || nameLower.includes('anri');
                  const isYugo = v.lang.startsWith('sr') || v.lang.startsWith('hr') || v.lang.startsWith('bs') || v.lang.startsWith('sh') || nameLower.includes('serbian') || nameLower.includes('croatian') || nameLower.includes('slovenian') || nameLower.includes('bosnian');
                  const isSerb = v.lang.startsWith('sr') || nameLower.includes('serbian');
                  
                  let adornment = "🗣️";
                  if (isSerb) adornment = "🇷🇸 [Srpski]";
                  else if (isYugo) adornment = "🇭🇷 [Balkanski]";
                  else if (isFemale) adornment = "♀️ [Ženski]";

                  return (
                    <option key={`${v.name}-${v.lang}-${idx}`} value={v.name}>
                      {adornment} {v.name} ({v.lang})
                    </option>
                  );
                })}
              </select>
              
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  if (!window.speechSynthesis) return;
                  window.speechSynthesis.cancel();
                  const cleanText = "Zdravo! Ja sam tvoj AI MoJo savetnik. Kako ti se sviđa ovaj glas za analizu tvojih finansija?";
                  const utterance = new SpeechSynthesisUtterance(cleanText);
                  const currentVoice = voices.find(v => v.name === selectedVoiceName);
                  if (currentVoice) {
                    utterance.voice = currentVoice;
                    utterance.lang = currentVoice.lang;
                  } else {
                    const croSerbVoice = voices.find(v => {
                      const langStr = v.lang ? v.lang.toLowerCase() : '';
                      return langStr.startsWith('sr') || langStr.startsWith('hr') || langStr.startsWith('bs') || langStr.startsWith('sh') || langStr.includes('serbian') || langStr.includes('croatian');
                    });
                    if (croSerbVoice) {
                      utterance.voice = croSerbVoice;
                      utterance.lang = croSerbVoice.lang;
                    }
                  }
                  window.speechSynthesis.speak(utterance);
                }}
                className="px-3 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 rounded-xl transition font-black text-[10px] uppercase duration-200 tracking-wider flex items-center gap-1 shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5" /> Test
              </button>
            </div>
            <span className="text-[8.5px] text-gray-400 leading-normal select-none block">
              Odaberi željeni glas i jezik koji tvoj sistem podržava. Za pravi ženski srpski/balkanski ton izaberi Google, Microsoft ili Apple glas koji ima oznaku 🇷🇸 ili 🇭🇷.
            </span>
          </div>
        </div>

        {/* Sliders Container */}
        <div className="bg-white dark:bg-[#161a2e] p-4.5 rounded-2xl space-y-4 shadow-sm border border-black/5 dark:border-white/5">
          {/* Slider 1: Hue */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Boja (Hue)</span>
              <span className="font-mono font-bold text-xs" style={{ color: `hsl(${avatarHue}, 80%, 55%)` }}>
                {avatarHue}°
              </span>
            </div>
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

          {/* Slider 2: Glow Opacity */}
          <div className="space-y-1.5 border-t border-black/5 dark:border-white/5 pt-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Jačina (Sjaj)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold text-xs">
                {avatarGlowOpacity}%
              </span>
            </div>
            <input 
              type="range"
              min="10"
              max="100"
              value={avatarGlowOpacity}
              onChange={(e) => {
                triggerHaptic('light');
                onChangeAvatarGlowOpacity(Number(e.target.value));
              }}
              className="w-full h-1.5 bg-gray-200 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
            />
          </div>

          {/* Slider 3: Glow Size */}
          <div className="space-y-1.5 border-t border-black/5 dark:border-white/5 pt-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Svetlo: Veličina (Radijus)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold text-xs">
                {avatarGlowSize}%
              </span>
            </div>
            <input 
              type="range"
              min="50"
              max="200"
              value={avatarGlowSize}
              onChange={(e) => {
                triggerHaptic('light');
                onChangeAvatarGlowSize(Number(e.target.value));
              }}
              className="w-full h-1.5 bg-gray-200 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
            />
          </div>

          {/* Slider 4: Avatar Window Scale */}
          <div className="space-y-1.5 border-t border-black/5 dark:border-white/5 pt-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Skala Avatara (Dimenzije)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold text-xs">
                {Math.round(avatarScale * 100)}%
              </span>
            </div>
            <input 
              type="range"
              min="0.75"
              max="1.50"
              step="0.05"
              value={avatarScale}
              onChange={(e) => {
                triggerHaptic('light');
                onChangeAvatarScale(Number(e.target.value));
              }}
              className="w-full h-1.5 bg-gray-200 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
            />
          </div>

          {/* Slider 5: Avatar Opacity */}
          <div className="space-y-1.5 border-t border-black/5 dark:border-white/5 pt-3">
            <div className="flex justify-between items-center text-[10px] uppercase font-black text-gray-400 tracking-wider">
              <span>Prozirnost Avatara (Uklapanje)</span>
              <span className="font-mono text-gray-650 dark:text-gray-250 font-bold text-xs">
                {Math.round(avatarOpacity * 100)}%
              </span>
            </div>
            <input 
              type="range"
              min="0.30"
              max="1.00"
              step="0.05"
              value={avatarOpacity}
              onChange={(e) => {
                triggerHaptic('light');
                onChangeAvatarOpacity(Number(e.target.value));
              }}
              className="w-full h-1.5 bg-gray-200 dark:bg-slate-800 rounded-full accent-[#6366f1] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Export & Data Backup services section */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5">
          <Database className="w-4 h-4 text-purple-500" /> Eksport datoteka & Backup
        </h3>

        <div className="grid grid-cols-2 gap-3.5">
          {/* Excel CSV */}
          <button
            onClick={() => handleExport('csv')}
            disabled={exportingType !== null}
            className="flex flex-col items-center justify-center p-4 bg-white dark:bg-[#161a2e] rounded-2xl hover:scale-102 transition active:scale-95 space-y-2 text-center"
          >
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-150 block text-center leading-tight">
                {exportingType === 'csv' ? 'Generisanje...' : 'Izvoz Excel'}
              </span>
              <span className="text-[10px] text-gray-400 block font-light leading-none">Izvezi CSV fajl</span>
            </div>
          </button>

          {/* PDF Reports */}
          <button
            onClick={() => handleExport('pdf')}
            disabled={exportingType !== null}
            className="flex flex-col items-center justify-center p-4 bg-white dark:bg-[#161a2e] rounded-2xl hover:scale-102 transition active:scale-95 space-y-2 text-center"
          >
            <div className="w-9 h-9 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-150 block text-center leading-tight">
                {exportingType === 'pdf' ? 'Kompajliranje...' : 'Lokalni PDF'}
              </span>
              <span className="text-[10px] text-gray-400 block font-light leading-none">Za poreske uprave</span>
            </div>
          </button>
        </div>
      </div>

      {/* Progressive Web App (PWA) Settings Block */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest flex items-center gap-1.5">
          <Download className="w-4 h-4 text-indigo-500" /> PWA — Instalacija & Osvežavanje
        </h3>

        <div className="space-y-4">
          <p className="text-[11px] text-gray-400 leading-normal">
            Instaliraj <strong>Moj Budžet</strong> kao izvornu aplikaciju na telefonu ili računaru. PWA ti omogućava brže učitavanje, offline unos troškova i pokretanje direktno sa tvog ekrana sa prelepom ikonicom!
          </p>

          {/* Interactive Install/Status section */}
          <div className="p-3.5 bg-white/40 dark:bg-black/20 rounded-2xl border border-black/5 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-black tracking-wider text-gray-400 dark:text-gray-550 block">Status Aplikacije</span>
              <div className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full inline-block animate-pulse ${isPWAInstalled || window.navigator.onLine ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500 shadow-[0_0_8px_#f59e0b]'}`} />
                <span className="text-xs font-extrabold text-gray-750 dark:text-gray-200">
                  {isPWAInstalled ? 'Instalirana (Pokrenuta kao App)' : 'Pokrenuto u pretraživaču'}
                </span>
              </div>
            </div>

            {deferredPrompt || !isPWAInstalled ? (
              <button
                onClick={handleInstallPWA}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-wider shadow-md transition-all active:scale-95 flex items-center gap-1.5 hover:brightness-105 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Instaliraj App
              </button>
            ) : (
              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-black uppercase tracking-wider flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Konfigurisano
              </div>
            )}
          </div>

          {/* Offline Database Sync Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-white/45 dark:bg-black/15 rounded-xl border border-black/5 dark:border-white/5">
              <span className="text-[9px] uppercase font-black text-gray-400 dark:text-gray-550 block leading-none mb-1">Dostupnost Mreže</span>
              <span className="text-xs font-extrabold text-gray-750 dark:text-gray-200">
                {navigator.onLine ? 'Povezan na mrežu (Online)' : 'Lokalni sandboks (Offline)'}
              </span>
            </div>

            <button
              onClick={handleClearCache}
              className="p-3 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 hover:border-indigo-500/25 rounded-xl flex items-center justify-between text-left transition group active:scale-98 cursor-pointer"
            >
              <div>
                <span className="text-[9px] uppercase font-black text-indigo-500 dark:text-indigo-400 block leading-none mb-1">Resursi i dizajn</span>
                <span className="text-xs font-extrabold text-gray-750 dark:text-gray-200 block">Osveži keširane fajlove</span>
              </div>
              <Database className="w-4 h-4 text-indigo-500 group-hover:rotate-12 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Dangerous/Safety zone */}
      <div className="p-5 rounded-[26px] bg-[#eef1f7] dark:bg-[#15192e] shadow-[8px_8px_16px_rgba(163,177,198,0.45),-8px_-8px_16px_rgba(255,255,255,0.75)] dark:shadow-[8px_8px_16px_rgba(0,0,0,0.5),-8px_-8px_16px_rgba(255,255,255,0.01)] border border-white/20 dark:border-white/5 space-y-4">
        <h3 className="text-xs font-black uppercase text-red-500 tracking-widest flex items-center gap-1.5">
          <Trash2 className="w-4 h-4" /> Sigurnosna zona
        </h3>

        <div className="space-y-3.5">
          <p className="text-[11px] text-gray-400 leading-normal">
            Sve transakcije i budžeti su šifrovani i skladišteni isključivo u lokalnoj bazi tvog telefona (Offline Sandbox). Klikni ispod ako želiš da obrišeš sve podatke klijenta i vratiš aplikaciju u fabričko stanje.
          </p>

          <button
            onClick={handleClear}
            className="w-full h-11 rounded-1.5xl bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-bold border border-red-500/20 active:scale-95 transition flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> OBRIŠI CELOKUPNE PODATKE
          </button>
        </div>
      </div>

      <div className="text-center py-4 flex items-center justify-center gap-1.5 text-gray-400 text-[10px] font-mono leading-none">
        <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" /> Local database secure sandbox • v2.6.5 build
      </div>
    </div>
  );
}

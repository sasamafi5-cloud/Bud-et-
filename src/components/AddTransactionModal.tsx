import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, HelpCircle, Calendar, Clock, Edit3, CreditCard, Wallet, Globe, 
  MapPin, Camera, Mic, CheckCircle2, AlertCircle, ShoppingBag, 
  Trash2, Sparkles, Navigation 
} from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { Transaction, PaymentMethod } from '../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: Omit<Transaction, 'id'>) => void;
  currencySymbol: string;
}

const CATEGORIES = [
  { name: 'Hrana', icon: 'Utensils', color: 'bg-emerald-500/10 text-emerald-500' },
  { name: 'Gorivo', icon: 'Fuel', color: 'bg-amber-500/10 text-amber-500' },
  { name: 'Računi', icon: 'Receipt', color: 'bg-red-500/10 text-red-500' },
  { name: 'Zabava', icon: 'PartyPopper', color: 'bg-purple-500/10 text-purple-500' },
  { name: 'Kupovina', icon: 'ShoppingBag', color: 'bg-blue-500/10 text-blue-500' },
  { name: 'Zdravlje', icon: 'Activity', color: 'bg-pink-500/10 text-pink-500' },
  { name: 'Putovanja', icon: 'Plane', color: 'bg-cyan-500/10 text-cyan-500' },
  { name: 'Ostalo', icon: 'HelpCircle', color: 'bg-gray-500/10 text-gray-400' }
];

const PRESET_MOCK_LOCATIONS = [
  'Maxi Delhaize, Beograd',
  'Idea Super, Novi Sad',
  'NIS Petrol gas stanica',
  'Ušće Shopping Center, Beograd',
  'Kafić Time, Niš',
  'Apoteka Benu',
  'Dostava hrane'
];

export default function AddTransactionModal({ isOpen, onClose, onSave, currencySymbol }: AddTransactionModalProps) {
  // Input fields state
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [amount, setAmount] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('Hrana');
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Kartica');
  const [locationName, setLocationName] = useState<string>('');
  
  // Custom smart features
  const [receiptImageSimulated, setReceiptImageSimulated] = useState<string | null>(null);
  const [isVoiceRecording, setIsVoiceRecording] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [isScanningReceipt, setIsScanningReceipt] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string>('');

  // Set default current Date & Time on open
  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      // Adjust to Belgrade timeline
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      setDate(`${yyyy}-${mm}-${dd}`);
      
      const hh = String(now.getHours()).padStart(2, '0');
      const min = String(now.getMinutes()).padStart(2, '0');
      setTime(`${hh}:${min}`);

      // Reset mock integrations
      setReceiptImageSimulated(null);
      setVoiceTranscript('');
      setIsVoiceRecording(false);
      setIsScanningReceipt(false);
      setErrorText('');
    }
  }, [isOpen]);

  // Voice Simulation logic - pre-populates realistic Serbo-Croatian expense
  const handleVoiceInputSimulate = () => {
    if (isVoiceRecording) return;
    
    triggerHaptic('medium');
    setIsVoiceRecording(true);
    setVoiceTranscript('Slušam tvoj glas...');
    
    setTimeout(() => {
      setVoiceTranscript('"Kupio sam gorivo na NIS-u za 2200 dinara"');
    }, 1500);

    setTimeout(() => {
      triggerHaptic('success');
      setTitle('Gorivo NIS');
      setAmount('2200');
      setCategory('Gorivo');
      setPaymentMethod('Kartica');
      setNote('Automatski uneto glasovnim asistentom.');
      setLocationName('NIS Petrol gas stanica');
      setIsVoiceRecording(false);
    }, 3200);
  };

  // Receipt Scanner Simulation
  const handleReceiptAttachmentSimulate = () => {
    triggerHaptic('medium');
    setIsScanningReceipt(true);
    
    setTimeout(() => {
      triggerHaptic('success');
      setReceiptImageSimulated('https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=300&auto=format&fit=crop');
      setIsScanningReceipt(false);
      // Auto fill mock data from scanned slip
      setTitle('Prodavnica Maxi');
      setAmount('1250');
      setCategory('Hrana');
      setPaymentMethod('Kartica');
      setNote('Skeniran fiskalni račun - Maxi.');
      setLocationName('Maxi Delhaize, Beograd');
    }, 2000);
  };

  // Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    if (!amount || parseFloat(amount) <= 0) {
      triggerHaptic('error');
      setErrorText('Molimo unesite ispravan iznos veći od nule.');
      return;
    }
    if (!title.trim()) {
      triggerHaptic('error');
      setErrorText('Molimo unesite naziv transakcije.');
      return;
    }

    triggerHaptic('success');
    
    onSave({
      title: title.trim(),
      amount: parseFloat(amount),
      type,
      category,
      date,
      time,
      note: note.trim() || undefined,
      paymentMethod,
      location: locationName ? { name: locationName } : undefined,
      receiptImage: receiptImageSimulated || undefined,
      voiceText: voiceTranscript || undefined
    });

    onClose();
  };

  // Get category icon component dynamically
  const CategoryIconComponent = ({ icon }: { icon: string }) => {
    switch (icon) {
      case 'Utensils': return <HelpCircle className="w-5 h-5 text-emerald-500" />; // Fallbacks safe under react
      case 'Fuel': return <HelpCircle className="w-5 h-5 text-amber-500" />;
      default: return <HelpCircle className="w-5 h-5 text-purple-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Glass Blurry Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              triggerHaptic('light');
              onClose();
            }}
            className="absolute inset-0 bg-[#0f111a]/40 dark:bg-black/60 backdrop-blur-md"
          />

          {/* Neumorphic Rounded Bottom Sheet / Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 65 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.82, y: 65 }}
            transition={{ type: 'spring', damping: 14, stiffness: 180, mass: 0.85 }}
            className="relative w-full max-w-lg bg-[#eef1f7] dark:bg-[#121626] rounded-[30px] shadow-[15px_15px_30px_rgba(163,177,198,0.45),-15px_-15px_30px_rgba(255,255,255,0.75)] dark:shadow-[12px_12px_24px_rgba(0,0,0,0.5),-12px_-12px_24px_rgba(255,255,255,0.02)] p-6 md:p-8 max-h-[90vh] overflow-y-auto pointer-events-auto border border-white/40 dark:border-white/5"
            style={{ scrollbars: 'none' }}
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 font-sans tracking-tight">
                    Premium Unos
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Kreiraj novu transakciju</p>
                </div>
              </div>
              
              <button
                onClick={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                className="w-9 h-9 rounded-full bg-[#eef1f7] dark:bg-[#161a2f] shadow-[4px_4px_8px_rgba(163,177,198,0.4),-4px_-4px_8px_rgba(255,255,255,0.8)] dark:shadow-[4px_4px_8px_rgba(0,0,0,0.4),-4px_-4px_8px_rgba(255,255,255,0.03)] flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition active:scale-95"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Assistant Mic/Photo Fast Pill */}
            <div className="mb-6 grid grid-cols-2 gap-3.5">
              {/* Mic Input */}
              <button
                type="button"
                onClick={handleVoiceInputSimulate}
                className={`relative flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[4px_4px_10px_rgba(163,177,198,0.4),-4px_-4px_10px_rgba(255,255,255,0.85)] dark:shadow-[4px_4px_10px_rgba(0,0,0,0.35),-4px_-4px_10px_rgba(255,255,255,0.02)] border border-white/20 dark:border-white/5 active:scale-95 transition ${
                  isVoiceRecording ? 'ring-2 ring-red-500 border-none' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-red-400/10 flex items-center justify-center text-red-500">
                  <Mic className={`w-4 h-4 ${isVoiceRecording ? 'animate-pulse' : ''}`} />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-200 block">Glasovni unos</span>
                  <span className="text-[10px] text-gray-400 block truncate max-w-[120px]">
                    {isVoiceRecording ? 'Slušam...' : 'Klikni za pričanje'}
                  </span>
                </div>
              </button>

              {/* Receipt Camera scanner */}
              <button
                type="button"
                onClick={handleReceiptAttachmentSimulate}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[4px_4px_10px_rgba(163,177,198,0.4),-4px_-4px_10px_rgba(255,255,255,0.85)] dark:shadow-[4px_4px_10px_rgba(0,0,0,0.35),-4px_-4px_10px_rgba(255,255,255,0.02)] border border-white/20 dark:border-white/5 active:scale-95 transition ${
                  isScanningReceipt ? 'ring-2 ring-purple-500 border-none' : ''
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <Camera className={`w-4 h-4 ${isScanningReceipt ? 'animate-spin' : ''}`} />
                </div>
                <div className="text-left">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-200 block">Skeniraj račun</span>
                  <span className="text-[10px] text-gray-400 block">Auto-generiši</span>
                </div>
              </button>
            </div>

            {/* Voice Transcribe Bubble */}
            {voiceTranscript && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3 rounded-xl bg-purple-600/10 text-purple-700 dark:text-purple-300 text-xs font-mono border border-purple-500/20 text-center"
              >
                {voiceTranscript}
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Type toggle: Prihod / Rashod (Neumorphic tactile toggle tab) */}
              <div>
                <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2.5">
                  Tip transakcije
                </label>
                <div className="relative w-full h-12 rounded-2xl bg-[#e2e8f0] dark:bg-[#0c0e1a] p-1 flex items-center shadow-inner">
                  {/* Slider Indicator */}
                  <motion.div
                    className={`absolute top-1 bottom-1 w-[49%] rounded-xl shadow-md ${
                      type === 'expense' 
                      ? 'bg-gradient-to-r from-red-500 to-rose-600' 
                      : 'bg-gradient-to-r from-emerald-500 to-green-600'
                    }`}
                    layoutId="toggleHighlight"
                    animate={{
                      left: type === 'expense' ? '4px' : '50%',
                    }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                  
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setType('expense');
                    }}
                    className={`relative w-1/2 h-full flex items-center justify-center text-xs font-extrabold transition duration-300 z-10 ${
                      type === 'expense' ? 'text-white' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    RASHOD
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setType('income');
                    }}
                    className={`relative w-1/2 h-full flex items-center justify-center text-xs font-extrabold transition duration-300 z-10 ${
                      type === 'income' ? 'text-white' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    PRIHOD
                  </button>
                </div>
              </div>

              {/* Amount Field (Tactile indentation card) */}
              <div>
                <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                  Iznos ({currencySymbol})
                </label>
                <div className="h-16 rounded-2xl bg-[#e6ebf4] dark:bg-[#0e111d] shadow-[inset_4px_4px_8px_rgba(163,177,198,0.5),inset_-4px_-4px_8px_rgba(255,255,255,0.35)] dark:shadow-[inset_4px_4px_12px_rgba(0,0,0,0.65),inset_-4px_-4px_12px_rgba(255,255,255,0.01)] flex items-center px-4">
                  <input
                    type="number"
                    step="any"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full h-full bg-transparent text-gray-800 dark:text-gray-100 font-mono text-2xl font-extrabold focus:outline-none placeholder-gray-400/80"
                    required
                  />
                  <span className="font-mono text-lg font-bold text-[#6366f1] select-none">
                    {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Title / Opis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                    Naziv
                  </label>
                  <div className="h-12 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.4)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] flex items-center px-3.5">
                    <Edit3 className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="npr. Prodavnica Maxi"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 font-sans font-medium focus:outline-none placeholder-gray-400/80"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                    Lokacija kupovine
                  </label>
                  <div className="h-12 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.4)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] flex items-center px-3.5">
                    <MapPin className="w-4 h-4 text-blue-500 mr-2 shrink-0 animate-bounce" />
                    <input
                      type="text"
                      placeholder="npr. Beograd, Srbija"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 font-sans font-medium focus:outline-none placeholder-gray-400/80"
                    />
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                    Datum
                  </label>
                  <div className="h-12 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.4)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] flex items-center px-3">
                    <Calendar className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                    Vreme
                  </label>
                  <div className="h-12 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.4)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] flex items-center px-3">
                    <Clock className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full bg-transparent text-xs text-gray-800 dark:text-gray-100 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Category selector grid */}
              <div>
                <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2.5">
                  Kategorija
                </label>
                <div className="grid grid-cols-4 gap-2.5">
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat.name;
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setCategory(cat.name);
                        }}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
                          isSelected
                            ? 'bg-purple-600 border-none text-white shadow-lg shadow-purple-500/30'
                            : 'bg-[#eef1f7] dark:bg-[#14182a] border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-[#e4e8f1] dark:hover:bg-[#1b203c]'
                        }`}
                      >
                        <span className="text-[10px] font-bold line-clamp-1">{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Methods */}
              <div>
                <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2.5">
                  Način plaćanja
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(['Keš', 'Kartica', 'Online'] as PaymentMethod[]).map((method) => {
                    const isSelected = paymentMethod === method;
                    let MethodIcon = Wallet;
                    if (method === 'Kartica') MethodIcon = CreditCard;
                    if (method === 'Online') MethodIcon = Globe;
                    
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setPaymentMethod(method);
                        }}
                        className={`h-11 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition duration-200 ${
                          isSelected
                            ? 'bg-[#1e2343] text-white'
                            : 'bg-white dark:bg-[#161a2f] text-gray-600 dark:text-gray-300 shadow-[4px_4px_8px_rgba(163,177,198,0.35),-4px_-4px_8px_rgba(255,255,255,0.7)] dark:shadow-[4px_4px_8px_rgba(0,0,0,0.35)] hover:scale-[1.02]'
                        }`}
                      >
                        <MethodIcon className="w-3.5 h-3.5" />
                        <span>{method}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional note */}
              <div>
                <label className="text-xs font-bold font-sans text-gray-400 uppercase tracking-widest block mb-2">
                  Opis (Opciono)
                </label>
                <textarea
                  rows={2}
                  placeholder="Kratki komentar..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full text-xs font-sans font-medium p-3 rounded-xl bg-[#eef1f7] dark:bg-[#15192e] shadow-[inset_3px_3px_6px_rgba(163,177,198,0.45),inset_-3px_-3px_6px_rgba(255,255,255,0.4)] dark:shadow-[inset_3px_3px_8px_rgba(0,0,0,0.55),inset_-3px_-3px_8px_rgba(255,255,255,0.01)] text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none resize-none"
                />
              </div>

              {/* Simulated Receipt Preview */}
              {receiptImageSimulated && (
                <div className="relative rounded-2xl overflow-hidden shadow-inner h-28 w-full group">
                  <img
                    referrerPolicy="no-referrer"
                    src={receiptImageSimulated}
                    alt="Receipt slip preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition duration-300">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('medium');
                        setReceiptImageSimulated(null);
                      }}
                      className="p-1.5 bg-red-600 rounded-full text-white shadow hover:bg-red-700 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="absolute bottom-2 left-2 bg-black/60 text-[10px] text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
                    Skenirano
                  </span>
                </div>
              )}

              {/* Error Warning */}
              {errorText && (
                <div className="flex items-center gap-1.5 text-xs text-red-500 font-semibold text-center justify-center p-2 rounded-lg bg-red-500/10">
                  <AlertCircle className="w-4 h-4" /> {errorText}
                </div>
              )}

              {/* Save Button (tactile glossy state) */}
              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full h-14 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-indigo-700 text-white font-extrabold text-sm tracking-wide shadow-lg shadow-indigo-600/35 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> SAČUVAJ TRANSAKCIJU
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

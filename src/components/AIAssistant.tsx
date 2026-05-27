import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Sliders, X, RefreshCw, Volume2, MessageSquare, Camera, Trash2, Image as ImageIcon, Mic, MicOff, Send, Loader2 } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';
import { safeStorage } from '../utils/safeStorage';
import { Transaction, BudgetLimit } from '../types';

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  time: string;
  expression?: 'calm' | 'happy' | 'thinking' | 'warning';
}

function normalizeSerbianNumbersInText(text: string): string {
  if (!text) return text;

  // Let's first lower-case and handle spoken/written Serbian words for numbers
  let processed = text.toLowerCase();

  const numberWords: { [key: string]: { val: number; type: 'unit' | 'teen' | 'ten' | 'hundred' | 'multiplier' } } = {
    "nula": { val: 0, type: 'unit' },
    "jedan": { val: 1, type: 'unit' },
    "jedna": { val: 1, type: 'unit' },
    "jednu": { val: 1, type: 'unit' },
    "dva": { val: 2, type: 'unit' },
    "dve": { val: 2, type: 'unit' },
    "tri": { val: 3, type: 'unit' },
    "četiri": { val: 4, type: 'unit' },
    "cetiri": { val: 4, type: 'unit' },
    "pet": { val: 5, type: 'unit' },
    "šest": { val: 6, type: 'unit' },
    "sest": { val: 6, type: 'unit' },
    "sedam": { val: 7, type: 'unit' },
    "osam": { val: 8, type: 'unit' },
    "devet": { val: 9, type: 'unit' },
    
    "deset": { val: 10, type: 'teen' },
    "jedanaest": { val: 11, type: 'teen' },
    "dvanaest": { val: 12, type: 'teen' },
    "trinaest": { val: 13, type: 'teen' },
    "četrnaest": { val: 14, type: 'teen' },
    "cetrnaest": { val: 14, type: 'teen' },
    "petnaest": { val: 15, type: 'teen' },
    "šesnaest": { val: 16, type: 'teen' },
    "sesnaest": { val: 16, type: 'teen' },
    "sedamnaest": { val: 17, type: 'teen' },
    "osamnaest": { val: 18, type: 'teen' },
    "devetnaest": { val: 19, type: 'teen' },
    
    "dvadeset": { val: 20, type: 'ten' },
    "trideset": { val: 30, type: 'ten' },
    "četrdeset": { val: 40, type: 'ten' },
    "cetrdeset": { val: 40, type: 'ten' },
    "pedeset": { val: 50, type: 'ten' },
    "šezdeset": { val: 60, type: 'ten' },
    "sezdeset": { val: 60, type: 'ten' },
    "sedamdeset": { val: 70, type: 'ten' },
    "osamdeset": { val: 80, type: 'ten' },
    "devedeset": { val: 90, type: 'ten' },
    
    "sto": { val: 100, type: 'hundred' },
    "stotinu": { val: 100, type: 'hundred' },
    "stotina": { val: 100, type: 'hundred' },
    "stotine": { val: 100, type: 'hundred' },
    "dvesta": { val: 200, type: 'hundred' },
    "dvesto": { val: 200, type: 'hundred' },
    "trista": { val: 300, type: 'hundred' },
    "četiristo": { val: 400, type: 'hundred' },
    "cetiristo": { val: 400, type: 'hundred' },
    "petsto": { val: 500, type: 'hundred' },
    "šeststo": { val: 600, type: 'hundred' },
    "seststo": { val: 600, type: 'hundred' },
    "sedamsto": { val: 700, type: 'hundred' },
    "osamsto": { val: 800, type: 'hundred' },
    "devetsto": { val: 900, type: 'hundred' },
    
    "hiljada": { val: 1000, type: 'multiplier' },
    "hiljadu": { val: 1000, type: 'multiplier' },
    "hiljade": { val: 1000, type: 'multiplier' },
    "tisuća": { val: 1000, type: 'multiplier' },
    "tisuca": { val: 1000, type: 'multiplier' },
    
    "milion": { val: 1000000, type: 'multiplier' },
    "miliona": { val: 1000000, type: 'multiplier' },
    "milijun": { val: 1000000, type: 'multiplier' }
  };

  // Split sentence by spaces or word boundaries, keeping punctuation separate
  const tokens = processed.split(/(\s+|[,.?!:;()])/g).filter(t => t);
  let newTokens: string[] = [];
  let i = 0;

  while (i < tokens.length) {
    const token = tokens[i];
    const cleanWord = token.trim();

    if (cleanWord && numberWords[cleanWord]) {
      // Find the group of number words
      let block: string[] = [];
      let j = i;

      while (j < tokens.length) {
        const t = tokens[j];
        if (!t) {
          j++;
          continue;
        }
        const cw = t.trim();
        if (!cw) {
          // If whitespace, check if next non-whitespace token is a number word
          let nextIdx = j + 1;
          while (nextIdx < tokens.length && !tokens[nextIdx].trim()) {
            nextIdx++;
          }
          if (nextIdx < tokens.length && numberWords[tokens[nextIdx].trim()]) {
            j = nextIdx - 1; // whitespace skipped
          } else {
            break;
          }
          j++;
          continue;
        }

        if (numberWords[cw]) {
          block.push(cw);
          j++;
        } else {
          break;
        }
      }

      if (block.length > 0) {
        let total = 0;
        let accumulator = 0;

        for (const word of block) {
          const info = numberWords[word];
          if (info.type === 'multiplier') {
            const multVal = info.val;
            const currentPart = accumulator === 0 ? 1 : accumulator;
            total += currentPart * multVal;
            accumulator = 0;
          } else {
            accumulator += info.val;
          }
        }
        total += accumulator;

        newTokens.push(total.toString());
        i = j;
      } else {
        newTokens.push(token);
        i++;
      }
    } else {
      newTokens.push(token);
      i++;
    }
  }

  let result = newTokens.join('');

  // Standard Serbian dot/comma formatting normalize
  // 1) Handle "1.500,50" -> "1500.50" (Dot is thousand, Comma is decimal)
  result = result.replace(/\b(\d+)\.(\d{3}),(\d+)\b/g, '$1$2.$3');
  
  // 2) Handle "2.000.000" -> "2000000" (Multiple thousand separators)
  result = result.replace(/\b(\d+)\.(\d{3})\.(\d{3})\b/g, '$1$2$3');
  
  // 3) Handle "2.000" or "10.500" -> "2000" or "10500" (Single dot thousand separator followed by exactly 3 digits)
  result = result.replace(/\b(\d+)\.(\d{3})\b/g, '$1$2');
  
  // 4) Handle "1,500,000" -> "1500000" (Multiple comma thousands)
  result = result.replace(/\b(\d+),(\d{3}),(\d{3})\b/g, '$1$2$3');
  
  // 5) Handle "2,000" -> "2000" (Comma thousand separator followed by exactly 3 digits)
  result = result.replace(/\b(\d+),(\d{3})\b/g, '$1$2');
  
  // 6) Handle single comma decimals, e.g., "150,5" -> "150.5"
  result = result.replace(/\b(\d+),(\d{1,2})\b/g, '$1.$2');

  return result;
}

function parseMessageOffline(
  messageText: string, 
  userName: string, 
  transactions: Transaction[], 
  budgets: BudgetLimit[], 
  currencySymbol: string
): { text: string; expression: 'calm' | 'happy' | 'thinking' | 'warning'; action?: any } {
  const normalizedText = normalizeSerbianNumbersInText(messageText);
  const lowerMsg = normalizedText.toLowerCase();

  // 1. Calculate stats
  const expenses = transactions.filter((t) => t && t.type === 'expense');
  const incomes = transactions.filter((t) => t && t.type === 'income');
  const totalIncome = incomes.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalExpense = expenses.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const currentBalance = totalIncome - totalExpense;

  // Compile expense sums per category
  const categoriesExpenseSums: Record<string, number> = {};
  expenses.forEach((t) => {
    const cat = t.category || 'Ostalo';
    categoriesExpenseSums[cat] = (categoriesExpenseSums[cat] || 0) + (Number(t.amount) || 0);
  });

  // Check budget status
  const budgetAlerts = budgets.map((b) => {
    const cat = b.category || 'Ostalo';
    const limitAmount = Number(b.limitAmount) || 0;
    const currentSpent = categoriesExpenseSums[cat] || 0;
    const percentage = limitAmount > 0 ? (currentSpent / limitAmount) * 100 : 0;
    return {
      category: cat,
      limit: limitAmount,
      spent: currentSpent,
      exceeded: currentSpent > limitAmount,
      percentage: Math.round(percentage)
    };
  });

  const exceededBudgets = budgetAlerts.filter((b) => b && b.exceeded);

  // 2. Start checking patterns
  if (messageText.includes("[AUTO_START]")) {
    const warningText = exceededBudgets.length > 0
      ? `Obrati pažnju, prekoračio si limit za: ${exceededBudgets.map(b => b.category).join(', ')}!`
      : `Svi tvoji budžeti su zabeleženi u sigurnoj zoni.`;
    return {
      text: `Zdravo ${userName}! 🌟 Ja sam tvoj AI MoJo Savetnik. Radim u punom offline režimu direktno čuvajući podatke u browseru. Saldo je ${currentBalance.toLocaleString()} ${currencySymbol}. ${warningText} Kako ti danas mogu pomoći sa tvojim troškovima?`,
      expression: exceededBudgets.length > 0 ? 'warning' : 'happy'
    };
  }

  // Look for budget limit updates
  if (lowerMsg.includes("limit") || lowerMsg.includes("budzet") || lowerMsg.includes("budžet")) {
    const amountMatch = lowerMsg.match(/\b\d+(\.\d+)?\b/);
    if (amountMatch) {
      const limitAmount = parseFloat(amountMatch[0]);
      let category = 'Ostalo';
      if (lowerMsg.includes("hran")) category = "Hrana";
      else if (lowerMsg.includes("goriv") || lowerMsg.includes("auto") || lowerMsg.includes("benzin")) category = "Gorivo";
      else if (lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("net") || lowerMsg.includes("infostan")) category = "Računi";
      else if (lowerMsg.includes("zabav") || lowerMsg.includes("izlaz") || lowerMsg.includes("kafic")) category = "Zabava";
      else if (lowerMsg.includes("kupov") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("odeć") || lowerMsg.includes("odec")) category = "Kupovina";
      else if (lowerMsg.includes("zdrav") || lowerMsg.includes("lek") || lowerMsg.includes("dokt")) category = "Zdravlje";
      else if (lowerMsg.includes("putovan") || lowerMsg.includes("odmor") || lowerMsg.includes("hotel")) category = "Putovanja";

      return {
        text: `Dogovoreno! Postavila sam novi limit budžeta za kategoriju "${category}" na ${limitAmount.toLocaleString()} ${currencySymbol}. Sve baze su osvežene offline.`,
        expression: 'happy',
        action: {
          type: 'update_budget',
          data: { category, limitAmount }
        }
      };
    }
  }

  // Look for transactional addition (income/expense)
  const amountMatch = lowerMsg.match(/\b\d+(\.\d+)?\b/);
  if (amountMatch) {
    const amount = parseFloat(amountMatch[0]);

    // Check if expense
    const isExpense = lowerMsg.includes("potros") || 
                      lowerMsg.includes("trosak") || 
                      lowerMsg.includes("trošak") ||
                      lowerMsg.includes("platio") || 
                      lowerMsg.includes("kupio") || 
                      lowerMsg.includes("rashod") ||
                      lowerMsg.includes("dao") ||
                      lowerMsg.includes("odliv") ||
                      lowerMsg.includes("platih") ||
                      lowerMsg.includes("potrosih") ||
                      lowerMsg.includes("potroših") ||
                      lowerMsg.includes("minus") ||
                      lowerMsg.includes("kupih") ||
                      lowerMsg.includes("dodaj") ||
                      lowerMsg.includes("upisi") ||
                      lowerMsg.includes("upiši") ||
                      lowerMsg.includes("stavi") ||
                      lowerMsg.includes("beleži") ||
                      lowerMsg.includes("belezi") ||
                      lowerMsg.includes("pisi") ||
                      lowerMsg.includes("piši") ||
                      lowerMsg.includes("plati") ||
                      lowerMsg.includes("kupi") ||
                      lowerMsg.includes("dinara") ||
                      lowerMsg.includes("evra") ||
                      lowerMsg.includes("eur") ||
                      lowerMsg.includes("rsd");

    // Check if income
    const isIncome = lowerMsg.includes("prihod") || 
                     lowerMsg.includes("plata") || 
                     lowerMsg.includes("zarad") || 
                     lowerMsg.includes("dobio") || 
                     lowerMsg.includes("plus") || 
                     lowerMsg.includes("primio") || 
                     lowerMsg.includes("honor") || 
                     lowerMsg.includes("leže") || 
                     lowerMsg.includes("legao") || 
                     lowerMsg.includes("leglo") ||
                     lowerMsg.includes("legla") ||
                     lowerMsg.includes("uplat") ||
                     lowerMsg.includes("zarada");

    const hasCategoryKeyword = lowerMsg.includes("hran") || lowerMsg.includes("kafa") || lowerMsg.includes("klopa") || lowerMsg.includes("rucak") || lowerMsg.includes("vecer") || lowerMsg.includes("pica") || lowerMsg.includes("hleb") || lowerMsg.includes("pekara") ||
                               lowerMsg.includes("goriv") || lowerMsg.includes("benzin") || lowerMsg.includes("auto") || lowerMsg.includes("dizel") ||
                               lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("internet") || lowerMsg.includes("komunal") || lowerMsg.includes("telefon") || lowerMsg.includes("infostan") || lowerMsg.includes("net") ||
                               lowerMsg.includes("kafic") || lowerMsg.includes("izlaz") || lowerMsg.includes("bioskop") || lowerMsg.includes("zabav") || lowerMsg.includes("film") || lowerMsg.includes("gaming") ||
                               lowerMsg.includes("kupov") || lowerMsg.includes("majic") || lowerMsg.includes("patik") || lowerMsg.includes("odeć") || lowerMsg.includes("odec") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("jakn") ||
                               lowerMsg.includes("zdrav") || lowerMsg.includes("lek") || lowerMsg.includes("zub") || lowerMsg.includes("dokt") || lowerMsg.includes("analiz") ||
                               lowerMsg.includes("putovan") || lowerMsg.includes("hotel") || lowerMsg.includes("more") || lowerMsg.includes("planin") || lowerMsg.includes("let");

    if (amount > 0 && (isExpense || isIncome || hasCategoryKeyword)) {
      const txType = isIncome && !isExpense ? 'income' : 'expense';

      // Guess Category
      let category = 'Ostalo';
      if (lowerMsg.includes("hran") || lowerMsg.includes("kafa") || lowerMsg.includes("klopa") || lowerMsg.includes("rucak") || lowerMsg.includes("vecer") || lowerMsg.includes("pica") || lowerMsg.includes("hleb") || lowerMsg.includes("pekara")) category = "Hrana";
      else if (lowerMsg.includes("goriv") || lowerMsg.includes("benzin") || lowerMsg.includes("auto") || lowerMsg.includes("dizel")) category = "Gorivo";
      else if (lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("internet") || lowerMsg.includes("komunal") || lowerMsg.includes("telefon") || lowerMsg.includes("infostan") || lowerMsg.includes("net")) category = "Računi";
      else if (lowerMsg.includes("kafic") || lowerMsg.includes("izlaz") || lowerMsg.includes("bioskop") || lowerMsg.includes("zabav") || lowerMsg.includes("film") || lowerMsg.includes("gaming")) category = "Zabava";
      else if (lowerMsg.includes("kupov") || lowerMsg.includes("majic") || lowerMsg.includes("patik") || lowerMsg.includes("odeć") || lowerMsg.includes("odec") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("jakn")) category = "Kupovina";
      else if (lowerMsg.includes("zdrav") || lowerMsg.includes("lek") || lowerMsg.includes("zub") || lowerMsg.includes("dokt") || lowerMsg.includes("analiz")) category = "Zdravlje";
      else if (lowerMsg.includes("putovan") || lowerMsg.includes("hotel") || lowerMsg.includes("more") || lowerMsg.includes("planin") || lowerMsg.includes("let")) category = "Putovanja";

      // Guess Payment Method
      let paymentMethod: "Keš" | "Kartica" | "Online" = 'Kartica';
      if (lowerMsg.includes("kes") || lowerMsg.includes("keš") || lowerMsg.includes("gotovin")) paymentMethod = 'Keš';
      else if (lowerMsg.includes("online") || lowerMsg.includes("net") || lowerMsg.includes("kartic") || lowerMsg.includes("uplat") || lowerMsg.includes("telef")) paymentMethod = 'Online';

      // Guess dynamic specific title
      let title = txType === 'income' ? 'Glasovni prihod' : `Kupovina (${category})`;
      const words = messageText.split(/\s+/);
      const isWordUseful = (w: string) => {
        const lw = w.toLowerCase();
        return lw.length > 3 && 
               !['kupio', 'sam', 'platio', 'potrošio', 'potrosio', 'dodaj', 'u', 'na', 'za', 'trosak', 'od', 'sa', 'preko', 'iznosu', 'rashod', 'prihod', 'stavi', 'upisi', 'upiši'].includes(lw) &&
               !lw.match(/^\d+$/);
      };
      
      const foundWord = words.find(isWordUseful);
      if (foundWord) {
        title = foundWord.charAt(0).toUpperCase() + foundWord.slice(1);
      } else if (lowerMsg.includes("kafa") || lowerMsg.includes("kafu")) {
        title = "Kafa";
      } else if (lowerMsg.includes("gorivo") || lowerMsg.includes("benzin")) {
        title = "Gorivo";
      } else if (lowerMsg.includes("struja") || lowerMsg.includes("voda") || lowerMsg.includes("telefon") || lowerMsg.includes("racun") || lowerMsg.includes("račun")) {
        title = "Mesečni račun";
      } else if (lowerMsg.includes("plata") || lowerMsg.includes("zarad") || lowerMsg.includes("zarada")) {
        title = "Zarada / Plata";
      }

      return {
        text: `Uspešno upisano lokalno! Zabeležila sam ${txType === 'income' ? 'prihod' : 'trošak'} "${title}" od ${amount.toLocaleString()} ${currencySymbol} u kategoriju "${category}". Sve je sačuvano i ažurirano!`,
        expression: 'happy',
        action: {
          type: 'add_transaction',
          data: {
            title,
            type: txType,
            amount,
            category,
            paymentMethod,
            note: 'Dodato offline asistentom.'
          }
        }
      };
    }
  }

  // Answer balance/state questions
  if (lowerMsg.includes("saldo") || lowerMsg.includes("stanje") || lowerMsg.includes("koliko imam novca") || lowerMsg.includes("koliko novca imam")) {
    return {
      text: `Tvoj trenutni saldo iznosi ${currentBalance.toLocaleString()} ${currencySymbol}.\n• Ukupni prihodi: ${totalIncome.toLocaleString()} ${currencySymbol}\n• Ukupni rashodi: ${totalExpense.toLocaleString()} ${currencySymbol}.`,
      expression: currentBalance > 0 ? 'happy' : 'warning'
    };
  }

  // Check category spending
  if (lowerMsg.includes("potrosnja") || lowerMsg.includes("potrošnja") || lowerMsg.includes("potrosio na") || lowerMsg.includes("potrošio na") || lowerMsg.includes("koliko sam dao")) {
    let targetCat = '';
    if (lowerMsg.includes("hran")) targetCat = "Hrana";
    else if (lowerMsg.includes("goriv") || lowerMsg.includes("aut")) targetCat = "Gorivo";
    else if (lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("tel") || lowerMsg.includes("net")) targetCat = "Računi";
    else if (lowerMsg.includes("zabav") || lowerMsg.includes("izlaz") || lowerMsg.includes("kafic")) targetCat = "Zabava";
    else if (lowerMsg.includes("kupov") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("odeć") || lowerMsg.includes("odec")) targetCat = "Kupovina";
    else if (lowerMsg.includes("zdrav") || lowerMsg.includes("lekov") || lowerMsg.includes("dokt")) targetCat = "Zdravlje";
    else if (lowerMsg.includes("putovan") || lowerMsg.includes("odmor") || lowerMsg.includes("hotel")) targetCat = "Putovanja";

    if (targetCat) {
      const sum = categoriesExpenseSums[targetCat] || 0;
      return {
        text: `Na kategoriju "${targetCat}" tvoj ukupna offline potrošnja iznosi ${sum.toLocaleString()} ${currencySymbol}.`,
        expression: sum > 0 ? 'calm' : 'happy'
      };
    }

    const breakdown = Object.entries(categoriesExpenseSums)
      .map(([cat, sum]) => `• ${cat}: ${sum.toLocaleString()} ${currencySymbol}`)
      .join('\n');
    return {
      text: breakdown 
        ? `Pregled celokupne potrošnje:\n${breakdown}`
        : `Još uvek nema zabeleženih rashoda na tvojoj kartici!`,
      expression: 'thinking'
    };
  }

  // Highest spending
  if (lowerMsg.includes("najveci") || lowerMsg.includes("najveći") || lowerMsg.includes("najvise") || lowerMsg.includes("najviše")) {
    let highestCategory = 'Ostalo';
    let highestAmount = 0;
    Object.entries(categoriesExpenseSums).forEach(([cat, val]) => {
      if (val > highestAmount) {
        highestAmount = val;
        highestCategory = cat;
      }
    });
    if (highestAmount > 0) {
      return {
        text: `Tvoj najveći finansijski odliv je u kategoriji "${highestCategory}" i iznosi ${highestAmount.toLocaleString()} ${currencySymbol}. Razmisli o pametnijim limitima u toj sferi!`,
        expression: 'warning'
      };
    } else {
      return {
        text: `Za sada nemamo upisanih troškova za analizu najveće potrošnje!`,
        expression: 'calm'
      };
    }
  }

  // Finance tips
  if (lowerMsg.includes("savet") || lowerMsg.includes("usted") || lowerMsg.includes("ušted") || lowerMsg.includes("pomoc") || lowerMsg.includes("pomoć")) {
    const adviceList = [
      "Kontroliši impulsivnu kupovinu! Sačekaj 48 sati pre nego što kupiš stvar koja ti nije neophodna.",
      "Ciljevi te motivišu! Postavi štedni cilj direktno u sekciji 'Ciljevi' za bolji fokus.",
      "Isplaniraj nedeljne nabavke! Impulsivne kupovine u supermarketima dižu nivo potrošnje i do 30%.",
      "Pravilo 50/30/20: 50% za potrebe, 30% za želje, 20% direktno u štednju!",
      "Pregledaj sve pretplate - one sitne, neprimetne online pretplate često izvuku hiljade bez tvog znanja."
    ];
    const rand = Math.floor(Math.random() * adviceList.length);
    return {
      text: `Moj specijalni savet za tebe:\n\n${adviceList[rand]}`,
      expression: 'happy'
    };
  }

  // Identity
  if (lowerMsg.includes("ko si ti") || lowerMsg.includes("kako se zove") || lowerMsg.includes("tvoje ime") || lowerMsg.includes("sekretar")) {
    return {
      text: `Ja sam tvoj AI MoJo Savetnik, tvoj digitalni finansijski dendi i sekretarica! 🌸 Radim u kombinovanom online-offline režimu da bi tvoji podaci uvek bili stoprocentno sačuvani lokalno.`,
      expression: 'happy'
    };
  }

  // Polite general chat
  if (lowerMsg.includes("zdravo") || lowerMsg.includes("cao") || lowerMsg.includes("ćao") || lowerMsg.includes("dobar dan") || lowerMsg.includes("pozdrav") || lowerMsg.includes("hej")) {
    return {
      text: `Zdravo ${userName || "prijatelju"}! Drago mi je da smo ponovo tu. Kako ti mogu pomoći danas? Možeš mi reći "dodaj 2500 za gorivo" ili tražiti savet.`,
      expression: 'happy'
    };
  }

  if (lowerMsg.includes("hvala") || lowerMsg.includes("super") || lowerMsg.includes("odlicno") || lowerMsg.includes("odlično")) {
    return {
      text: `Nema na čemu! Briga o tvom budžetu i novčaniku je moj primarni zadatak. Slobodno nastavi sa pitanjima ili unosom transakcija!`,
      expression: 'happy'
    };
  }

  return {
    text: `Dobrodošao nazad! Kao tvoja inteligentna finansijska sekretarica, uvek bdim nad tvojim transakcijama. Saldo je ${currentBalance.toLocaleString()} ${currencySymbol}.\n\nKaži mi npr: "platio sam rucak 1200", kupljeno "majica 3500", "plata 75000", ili pitaj: "gde trošim najviše?".`,
    expression: 'calm'
  };
}

interface AIAssistantProps {
  transactions: Transaction[];
  budgets: BudgetLimit[];
  currencySymbol: string;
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
  userName?: string;
  onAddTransaction?: (tx: Omit<Transaction, 'id'>) => void;
  onUpdateBudget?: (category: string, amount: number) => void;
}

export default function AIAssistant({
  transactions,
  budgets,
  currencySymbol,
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
  userName = "Boško",
  onAddTransaction,
  onUpdateBudget,
}: AIAssistantProps) {
  const assistantFileRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  // Core voice interaction states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isThinking, setIsThinking] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>('');

  const handleAssistantPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 300; // Efficient compression size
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
          ctx.clearRect(0, 0, w, h); // Clear canvas bounds to preserve alpha transparencies
          ctx.drawImage(img, 0, 0, w, h);
          const compressedDataUrl = canvas.toDataURL('image/png'); // Preserve PNG transparency
          onChangeAvatarImage(compressedDataUrl);
          onChangeUseRobotFace(false);
          triggerHaptic('success');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };
  
  // Dialog state fully persistent in localStorage (safeStorage)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = safeStorage.getItem('moj_budzet_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse chat history:", e);
      }
    }
    return [{
      id: 'greeting_0',
      text: 'Ćao! Ja sam tvoja pametna sekretarica i finansijski savetnik AI MoJo. Reci mi npr: "platio sam hranu 1200" ili me pitaj za finansijski savet!',
      sender: 'assistant',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expression: 'calm'
    }];
  });

  const [currentMessage, setCurrentMessage] = useState<string>(() => {
    const saved = safeStorage.getItem('moj_budzet_chat_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const lastAssistant = [...parsed].reverse().find(m => m.sender === 'assistant');
        if (lastAssistant) return lastAssistant.text;
      } catch (e) {}
    }
    return 'Ćao! Ja sam tvoja pametna sekretarica i finansijski savetnik AI MoJo. Reci mi npr: "platio sam hranu 1200" ili me pitaj za finansijski savet!';
  });

  const [expression, setExpression] = useState<'happy' | 'thinking' | 'warning' | 'calm'>('calm');
  const [showBubble, setShowBubble] = useState<boolean>(() => {
    return safeStorage.getItem('disable_speech_bubbles') !== 'true';
  });

  // Sync speech bubble visiblity dynamically with props changes
  useEffect(() => {
    if (disableSpeechBubbles) {
      setShowBubble(false);
    } else {
      setShowBubble(true);
    }
  }, [disableSpeechBubbles]);

  // Drag position offset state tracker
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scrolling to the bottom of the conversation feed on new message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, showBubble]);

  const updateMessages = (newMsgs: ChatMessage[]) => {
    setMessages(newMsgs);
    safeStorage.setItem('moj_budzet_chat_history', JSON.stringify(newMsgs));
    const lastAssistant = [...newMsgs].reverse().find(m => m.sender === 'assistant');
    if (lastAssistant) {
      setCurrentMessage(lastAssistant.text);
      setExpression(lastAssistant.expression || 'calm');
    }
  };

  // Text-To-Speech core function (speaks Serbian text elegantly)
  const speakText = (text: string) => {
    if (!window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel(); // Stop any active speaker

      // Filter out markdown syntax for a cleaner voice speech
      const cleanText = text
        .replace(/\*\*?([^*]+)\*\*?/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/#+\s+/g, '');

      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      // Load standard South Slavic or Serbian voices if available
      const voices = window.speechSynthesis.getVoices();
      const savedVoiceName = safeStorage.getItem('ai_voice_name');
      let chosenVoice = null;

      if (savedVoiceName) {
        chosenVoice = voices.find(v => v.name === savedVoiceName);
      }

      if (!chosenVoice) {
        chosenVoice = voices.find(v => {
          const langStr = v.lang ? v.lang.toLowerCase() : '';
          return (
            (v.lang && (
              v.lang.startsWith('sr') || 
              v.lang.startsWith('hr') || 
              v.lang.startsWith('bs') || 
              v.lang.startsWith('sh')
            )) ||
            langStr.includes('serbian') ||
            langStr.includes('croatian')
          );
        });
      }

      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'sr-RS';
      }
      utterance.rate = 1.05; // Slightly faster to feel fully natural
      utterance.pitch = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.error("Speech Synthesis Error:", e);
      setIsSpeaking(false);
    }
  };

  const runOfflineFallback = (textToProcess: string, currentHistory: ChatMessage[]) => {
    const offlineResult = parseMessageOffline(textToProcess, userName, transactions, budgets, currencySymbol);
    
    const assistantMsg: ChatMessage = {
      id: `assistant_${Date.now()}`,
      text: offlineResult.text,
      sender: 'assistant',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expression: offlineResult.expression
    };

    const finalHistory = [...currentHistory, assistantMsg];
    updateMessages(finalHistory);
    setIsThinking(false);

    // Apply Offline financial action matching!
    if (offlineResult.action && offlineResult.action.data) {
      const act = offlineResult.action;
      if (act.type === 'add_transaction' && onAddTransaction) {
        const txAmount = Number(act.data.amount) || 0;
        if (txAmount > 0) {
          triggerHaptic('success');
          const todayStr = new Date().toISOString().split('T')[0];
          const currTimeStr = new Date().toTimeString().split(' ')[0].slice(0, 5);
          onAddTransaction({
            title: act.data.title || 'Transakcija',
            type: act.data.type || 'expense',
            amount: txAmount,
            category: act.data.category || 'Ostalo',
            paymentMethod: act.data.paymentMethod || 'Kartica',
            note: act.data.note || '',
            date: act.data.date || todayStr,
            time: act.data.time || currTimeStr
          });
        }
      } else if (act.type === 'update_budget' && onUpdateBudget && act.data.category) {
        triggerHaptic('success');
        onUpdateBudget(act.data.category, Number(act.data.limitAmount) || 0);
      }
    }

    speakText(offlineResult.text);
  };

  // Core handler to interact with Express full-stack backend, falling back seamlessly to offline logic or Groq
  const handleSendToAI = async (messageText: string) => {
    if (!messageText.trim()) return;

    const isAutoStart = messageText === "[AUTO_START]";
    const normalizedMessageText = normalizeSerbianNumbersInText(messageText);

    // 1. Add user message to state/storage dynamically (skipping internal autostart message)
    let updatedHistoryWithUser = messages;
    if (!isAutoStart) {
      const userMsg: ChatMessage = {
        id: `user_${Date.now()}`,
        text: messageText,
        sender: 'user',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      updatedHistoryWithUser = [...messages, userMsg];
      updateMessages(updatedHistoryWithUser);
    }

    setIsThinking(true);
    setExpression('thinking');
    setShowBubble(true);

    const provider = safeStorage.getItem('ai_provider') || 'gemini';
    const groqKey = safeStorage.getItem('groq_api_key') || '';

    // If Offline mode is selected, run fallback directly!
    if (provider === 'offline') {
      runOfflineFallback(normalizedMessageText, updatedHistoryWithUser);
      return;
    }

    // If Groq AI is selected, run custom client-side fetch call
    if (provider === 'groq') {
      if (!groqKey) {
        console.warn("Groq API key is missing. Falling back to offline mode.");
        const missingKeyMsg: ChatMessage = {
          id: `assistant_${Date.now()}`,
          text: "Nisi uneo Groq API ključ u Podešavanjima! Molimo te da uneseš ispravan API ključ u Podešavanjima, ili me prebaci na Gemini / Offline režim.",
          sender: 'assistant',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          expression: 'warning'
        };
        updateMessages([...updatedHistoryWithUser, missingKeyMsg]);
        setIsThinking(false);
        speakText("Nisi uneo Groq API ključ.");
        return;
      }

      try {
        // Calculate latest client-side statistics
        const expenses = transactions.filter((t) => t && t.type === 'expense');
        const incomes = transactions.filter((t) => t && t.type === 'income');
        const totalIncome = incomes.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const totalExpense = expenses.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
        const currentBalance = totalIncome - totalExpense;

        const categoriesExpenseSums: Record<string, number> = {};
        expenses.forEach((t) => {
          const cat = t.category || 'Ostalo';
          categoriesExpenseSums[cat] = (categoriesExpenseSums[cat] || 0) + (Number(t.amount) || 0);
        });

        const budgetAlerts = budgets.map((b) => {
          const cat = b.category || 'Ostalo';
          const limitAmount = Number(b.limitAmount) || 0;
          const currentSpent = categoriesExpenseSums[cat] || 0;
          const percentage = limitAmount > 0 ? (currentSpent / limitAmount) * 100 : 0;
          return {
            category: cat,
            limit: limitAmount,
            spent: currentSpent,
            exceeded: currentSpent > limitAmount,
            percentage: Math.round(percentage)
          };
        });

        const exceededBudgets = budgetAlerts.filter((b) => b && b.exceeded);

        // System prompt
        const systemPrompt = `Zoveš se AI MoJo Savetnik. Ti si premijum, izuzetno pametan, topao i empatičan lični finansijski savetnik i sekretarica.
Razgovaraš sa korisnikom na srpskom jeziku (koristi latinicu, toplo, blisko, kao čovek sa čovekom).
Tvoj osnovni zadatak je da mu pomogneš u analizi finansija i omogućiš jednostavno dodavanje prihoda, rashoda, i promenu limita budžeta.

Podaci o korisniku:
- Ime korisnika: ${userName || "Korisnik"}
- Aktivna valuta: ${currencySymbol}
- Trenutni saldo korisnika: ${currentBalance.toLocaleString()} ${currencySymbol} (Ukupni prihodi: ${totalIncome.toLocaleString()} ${currencySymbol}, Ukupni rashodi: ${totalExpense.toLocaleString()} ${currencySymbol})

Trenutni limiti budžeta po kategorijama i potrošnja:
${JSON.stringify(budgetAlerts, null, 2)}

Pregled poslednjih transakcija:
${transactions.slice(-10).map((t: any) => `${t.date || ""} | ${t.title || ""} | ${t.type === "income" ? "+" : "-"}${t.amount || 0} ${currencySymbol} (${t.category || "Ostalo"})`).join("\n")}

PRAVILA ZA ODGOVOR:
1. Reaguj na složene rečenice prirodno i inteligentno. Pokaži da razumeš duboki kontekst i ponudi savet ili objašnjenje.
2. Ako korisnik kaže da je nešto potrošio, platio, kupio ili dobio novac, ti MORAŠ generisati akciju "add_transaction".
   Tada popuni polje 'action' u JSON odgovoru strukturom sa tipom 'add_transaction':
   - "title": smislen, kratak naslov na srpskom (npr. "Kafa", "Pekara", "Gorivo", "Patike")
   - "type": "expense" za troškove, ili "income" za prihode
   - "amount": brojčana vrednost (izvučena iz teksta)
   - "category": MORA biti tačno jedna od sledećih predefinisanih kategorija: "Hrana", "Gorivo", "Računi", "Zavava", "Kupovina", "Zdravlje", "Putovanja", "Ostalo". Izaberi najprikladniju.
   - "paymentMethod": "Keš" za manje uobičajene troškove, "Kartica" za radnje ili restorane, ili "Online" za pretplate i honorare.
   - "note": kratka beleška po želji o detaljima.

3. Ako korisnik traži da se promeni limit budžeta (npr. "podesavanja limita za hranu na 25000"), generiši akciju "update_budget":
   - "category": tačna kategorija
   - "limitAmount": novi limit

4. Ako se šalje poruka sa "[AUTO_START]", to znači da se aplikacija tek učitala i korisnik želi da čuje pozdrav i pregled budžeta.
   - Pozdravi ga toplo i lično sa "Zdravo {userName}!"
   - Navedi trenutni saldo i stanje njegovih budžeta za ovaj mesec.
   - Posebno ga obavesti ako prekoračuje neku kategoriju (npr. prekoračeni su budžeti za ${exceededBudgets.map(b => b.category).join(", ") || "nema"}) ili je blizu limita.
   - Daj mu jedan super, ljudski i pozitivan savet za racionalno trošenje tog dana.

Uvek odgovori isključivo u formatu validnog JSON objekta prema sledećoj shemi bez ikakvog dodatnog markdown-a:
{
  "text": "Tvoj odgovor na srpskom jeziku (oko 2-4 rečenice max, topao, pun razumevanja i ljudski)",
  "expression": "happy" | "warning" | "thinking" | "calm",
  "action": null | {
     "type": "add_transaction",
     "data": { "title": string, "type": "income" | "expense", "amount": number, "category": string, "paymentMethod": "Keš" | "Kartica" | "Online", "note": string }
  } | {
     "type": "update_budget",
     "data": { "category": string, "limitAmount": number }
  }
}`;

        const formattedHistoryForGroq = updatedHistoryWithUser.slice(-5).map(m => ({
          role: m.sender === 'user' ? 'user' : 'assistant',
          content: m.text
        }));

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${groqKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
              { role: 'system', content: systemPrompt },
              ...formattedHistoryForGroq
            ],
            response_format: { type: 'json_object' },
            temperature: 0.7,
            max_tokens: 1024
          })
        });

        if (!response.ok) {
          throw new Error(`Groq API returned status ${response.status}`);
        }

        const resData = await response.json();
        const contentStr = resData.choices?.[0]?.message?.content || '{}';
        const parsedData = JSON.parse(contentStr);

        const assistantMsg: ChatMessage = {
          id: `assistant_${Date.now()}`,
          text: parsedData.text,
          sender: 'assistant',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          expression: parsedData.expression || 'calm'
        };

        updateMessages([...updatedHistoryWithUser, assistantMsg]);

        // Execute dynamic parsed financial trigger automatically on the UI parent!
        if (parsedData.action && parsedData.action.data) {
          const act = parsedData.action;
          if (act.type === 'add_transaction' && onAddTransaction) {
            const txAmount = Number(act.data.amount) || 0;
            if (txAmount > 0) {
              triggerHaptic('success');
              const todayStr = new Date().toISOString().split('T')[0];
              const currTimeStr = new Date().toTimeString().split(' ')[0].slice(0, 5);
              onAddTransaction({
                title: act.data.title || 'Transakcija',
                type: act.data.type || 'expense',
                amount: txAmount,
                category: act.data.category || 'Ostalo',
                paymentMethod: act.data.paymentMethod || 'Kartica',
                note: act.data.note || '',
                date: act.data.date || todayStr,
                time: act.data.time || currTimeStr
              });
            }
          } else if (act.type === 'update_budget' && onUpdateBudget && act.data.category) {
            triggerHaptic('success');
            onUpdateBudget(act.data.category, Number(act.data.limitAmount) || 0);
          }
        }

        speakText(parsedData.text);
        return;

      } catch (err) {
        console.warn("Groq API request failed, activating smart offline rules:", err);
        runOfflineFallback(normalizedMessageText, updatedHistoryWithUser);
        return;
      } finally {
        setIsThinking(false);
      }
    }

    // Default / Standard Gemini backend logic
    try {
      // Prepare simple historical message sequence for context
      const formattedHistory = updatedHistoryWithUser.slice(-5).map(m => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.sender === 'user' ? normalizeSerbianNumbersInText(m.text) : m.text
      }));

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: normalizedMessageText,
          userName,
          transactions,
          budgets,
          currencySymbol,
          history: formattedHistory
        }),
      });

      if (!response.ok) {
        throw new Error('Mrežni zahtev nije uspeo (Status != 200).');
      }

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `assistant_${Date.now()}`,
        text: data.text,
        sender: 'assistant',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        expression: data.expression || 'calm'
      };

      updateMessages([...updatedHistoryWithUser, assistantMsg]);
      
      // Execute the parsed financial trigger automatically on the UI parent!
      if (data.action && data.action.data) {
        if (data.action.type === 'add_transaction' && onAddTransaction) {
          const txAmount = Number(data.action.data.amount) || 0;
          if (txAmount > 0) {
            triggerHaptic('success');
            const todayStr = new Date().toISOString().split('T')[0];
            const currTimeStr = new Date().toTimeString().split(' ')[0].slice(0, 5);
            onAddTransaction({
              title: data.action.data.title || 'Transakcija',
              type: data.action.data.type || 'expense',
              amount: txAmount,
              category: data.action.data.category || 'Ostalo',
              paymentMethod: data.action.data.paymentMethod || 'Kartica',
              note: data.action.data.note || '',
              date: data.action.data.date || todayStr,
              time: data.action.data.time || currTimeStr
            });
          }
        } else if (data.action.type === 'update_budget' && onUpdateBudget && data.action.data.category) {
          triggerHaptic('success');
          onUpdateBudget(data.action.data.category, Number(data.action.data.limitAmount) || 0);
        }
      }

      speakText(data.text);

    } catch (err) {
      console.log("[AI] Online response failed. Running offline fallback rule set.");
      // Seamlessly execute offline solver!
      runOfflineFallback(normalizedMessageText, updatedHistoryWithUser);
    } finally {
      setIsThinking(false);
    }
  };

  // Activate Web Speech API Recognition (Speech-to-Text) on Clicking the Avatar
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    // Always open assistant bubble to begin/show dialogue thread instantly
    setShowBubble(true);

    // Stop speaking if speaking, then proceed directly to listening (do not block or return early)
    if (isSpeaking && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }

    if (!SpeechRecognition) {
      setCurrentMessage('Glasovni unos nije podržan u tvom pretraživaču. Unesi tekst preko tastature dole.');
      setExpression('warning');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    // Cancel any speech synthesis active during voice inputs
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'sr-RS'; // Default Serbian localization
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      triggerHaptic('medium');
      setIsListening(true);
      setCurrentMessage('Slušam te... Reci nešto poput "dodaj 1000 za hranu"');
      setExpression('calm');
      setShowBubble(true);
    };

    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      if (speechToText) {
        handleSendToAI(speechToText);
      }
    };

    recognition.onerror = (e: any) => {
      console.error("Speech Recognition Error:", e);
      setIsListening(false);
      if (e.error === 'not-allowed') {
        setCurrentMessage('Dozvola za mikrofon je odbijena. Dozvoli je u adresnoj traci ili podešavanjima pretraživača.');
      } else if (e.error === 'no-speech') {
        setCurrentMessage('Nisam čuo nikakav zvuk. Dodirni me ponovo!');
      } else {
        setCurrentMessage('Nisam te najbolje čuo. Dodirni me ponovo!');
      }
      setExpression('warning');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  // Form submission handler for keyboard textual chatting
  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    triggerHaptic('light');
    const msg = textInput;
    setTextInput('');
    handleSendToAI(msg);
  };

  // Trigger auto-start greeting upon initial render mount!
  useEffect(() => {
    const helloTimer = setTimeout(() => {
      handleSendToAI("[AUTO_START]");
    }, 1800);

    return () => {
      clearTimeout(helloTimer);
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Soft trigger advice fallback
  const generateAdvice = () => {
    triggerHaptic('medium');
    
    const expenses = transactions.filter((tx) => tx.type === 'expense');
    const totalExpenses = expenses.reduce((sum, tx) => sum + (tx.amount || 0), 0);

    if (expenses.length === 0) {
      setExpression('happy');
      const text = 'Nemaš nijedan trošak. Finansijski tvoj sistem je besprekoran i čist! Bravo.';
      setCurrentMessage(text);
      speakText(text);
      return;
    }

    const categoriesMap: { [key: string]: number } = {};
    expenses.forEach((tx) => {
      const cat = tx.category || 'Ostalo';
      categoriesMap[cat] = (categoriesMap[cat] || 0) + (tx.amount || 0);
    });

    let highestCategory = 'Ostalo';
    let highestAmount = 0;
    Object.entries(categoriesMap).forEach(([cat, val]) => {
      if (val > highestAmount) {
        highestAmount = val;
        highestCategory = cat;
      }
    });

    const advices = [
      `Najviše trošiš na kategoriju: ${highestCategory} (${(highestAmount || 0).toLocaleString()} ${currencySymbol}). Razmisli o pametnijem rasporedu.`,
      `Ukupan rashod ovog meseca je ${(totalExpenses || 0).toLocaleString()} ${currencySymbol}. Možeš uštedeti i do 15% ako postaviš striktne limite!`,
      `Statistika kaže: tvoja najčešća plaćanja su preko kartice. Fizički keš ti može pomoći da bolje kontrolišeš potrošnju!`,
      `Dobar posao! Tvoj finansijski score je na visokom nivou. Nastavi da dodaješ transakcije redovno kako bih ti preciznije pomagao.`,
      `Savet: Smanji potrošnju na Zabavu tokom ove sedmice kako bi dostigao cilj za Novi Telefon brže!`,
      `Budžet upozorenje: tvoja prosečna dnevna potrošnja iznosi ${((totalExpenses || 0) / 10).toFixed(0)} ${currencySymbol}. Obrati pažnju!`
    ];

    const rand = Math.floor(Math.random() * advices.length);
    let chosenMsg = advices[rand];
    let chosenExp: 'happy' | 'thinking' | 'warning' | 'calm' = 'thinking';

    if (highestCategory === 'Hrana' || highestCategory === 'Zabava' && rand === 0) {
      chosenExp = 'warning';
      chosenMsg = `Najviše trošiš na ${highestCategory.toLowerCase()}! To je trenutno tvoj najveći finansijski odliv (${(highestAmount || 0).toLocaleString()} ${currencySymbol}).`;
    } else if (rand === 3) {
      chosenExp = 'happy';
    } else if (rand === 4) {
      chosenExp = 'calm';
    }

    setExpression(chosenExp);
    setCurrentMessage(chosenMsg);
    speakText(chosenMsg);
    if (!disableSpeechBubbles) {
      setShowBubble(true);
    }
  };

  // Close speech bubble automatically after 3 seconds (as requested by user!)
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showBubble && !disableSpeechBubbles) {
      timer = setTimeout(() => {
        setShowBubble(false);
      }, 3000);
    }
    return () => clearTimeout(timer);
  }, [showBubble, disableSpeechBubbles]);

  return (
    <div className="relative pointer-events-none z-50 select-none">
      {/* Hidden file selector trigger */}
      <input 
        type="file" 
        ref={assistantFileRef} 
        onChange={handleAssistantPhotoUpload} 
        className="hidden" 
        accept="image/*" 
      />

      {/* Main Draggable AI Assistant Element */}
      <motion.div
        drag
        dragMomentum={false}
        dragElastic={0.1}
        className="fixed bottom-24 right-5 pointer-events-auto z-[999]"
        onDragStart={() => triggerHaptic('light')}
        style={{
          scale: avatarScale,
          width: 110,
          height: 110,
          opacity: avatarOpacity,
        }}
        whileTap={{ scale: avatarScale * 0.93 }}
      >
        {/* Glowing Neumorphic Speech Bubble */}
        <AnimatePresence>
          {showBubble && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 15, x: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 15 }}
              className="absolute bottom-full right-4 mb-3 w-80 max-w-[calc(100vw-32px)] bg-white dark:bg-[#1a2035] text-gray-800 dark:text-gray-100 p-4 rounded-2xl rounded-br-none shadow-[5px_5px_15px_rgba(0,0,0,0.1),-5px_-5px_15px_rgba(255,255,255,0.8)] dark:shadow-[5px_5px_15px_rgba(0,0,0,0.4)] pointer-events-auto text-[11px] font-medium leading-relaxed border-l-2 border-purple-500 flex flex-col z-[9999]"
            >
              <div className="flex items-center justify-between gap-1 mb-2 text-[9px] font-bold uppercase tracking-wider border-b border-black/5 dark:border-white/5 pb-1 select-none shrink-0">
                <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400">
                  <Sparkles className="w-2.5 h-2.5 animate-spin-pulse" /> AI MoJo sekretarica
                </span>
                <span className="flex items-center gap-1 text-gray-400 font-sans">
                  {isListening && (
                    <span className="flex items-center gap-0.5 text-red-500 font-bold animate-pulse">
                      <Mic className="w-2.5 h-2.5 animate-bounce" /> Slušam...
                    </span>
                  )}
                  {isSpeaking && (
                    <span className="flex items-center gap-0.5 text-green-500">
                      <Volume2 className="w-2.5 h-2.5 animate-pulse" /> Govorim
                    </span>
                  )}
                  {isThinking && (
                    <Loader2 className="w-2.5 h-2.5 animate-spin text-purple-500" />
                  )}
                </span>
              </div>
              
              {/* Intelligent scrollable history message items feed */}
              <div 
                className="h-56 overflow-y-auto pr-1 flex flex-col gap-2 mb-2 scrollbar-thin scrollbar-thumb-purple-200 dark:scrollbar-thumb-slate-700"
                onClick={(e) => e.stopPropagation()}
              >
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`px-3 py-1.5 rounded-2xl text-[11px] max-w-[85%] break-words whitespace-pre-wrap leading-relaxed shadow-sm ${
                        m.sender === 'user'
                          ? 'bg-purple-600 text-white rounded-tr-none font-sans'
                          : 'bg-slate-50 dark:bg-slate-800/90 text-gray-800 dark:text-slate-100 rounded-tl-none font-sans border border-black/5 dark:border-white/5'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[7.5px] text-gray-400 mt-0.5 px-1 font-mono select-none">
                      {m.time}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat action controls */}
              <form 
                onSubmit={handleTextSubmit} 
                className="mt-1 flex items-center gap-1.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="Napiši ili kuckaj ovde..."
                  className="flex-1 py-1.5 px-3 text-[10px] rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-[#0f1220] text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-1 focus:ring-purple-500 font-sans"
                />
                <button 
                  type="submit" 
                  disabled={isThinking}
                  className="p-1.5 shrink-0 bg-purple-600 text-white rounded-xl hover:bg-purple-700 active:scale-95 transition disabled:opacity-50"
                  title="Pošalji poruku"
                >
                  <Send className="w-2.5 h-2.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSpeechRecognition();
                  }}
                  className={`p-1.5 shrink-0 rounded-xl active:scale-95 transition ${
                    isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300'
                  }`}
                  title="Aktiviraj mikrofon"
                >
                  {isListening ? <MicOff className="w-2.5 h-2.5" /> : <Mic className="w-2.5 h-2.5" />}
                </button>
              </form>

              <div 
                className="mt-2 flex justify-between items-center gap-2 text-[9px] border-t border-black/5 dark:border-white/5 pt-1.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      generateAdvice();
                    }}
                    className="text-blue-600 dark:text-blue-400 hover:underline font-bold"
                  >
                    Savet
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic('medium');
                      const clearedGreetings: ChatMessage[] = [{
                        id: 'greeting_reset',
                        text: 'Razgovor je resetovan. Ja sam tvoja sekretarica AI MoJo, spremna za tvoje sledeće finansijske unose ili pitanja!',
                        sender: 'assistant',
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                        expression: 'calm'
                      }];
                      updateMessages(clearedGreetings);
                    }}
                    className="text-red-500 hover:underline font-bold"
                  >
                    Očisti chat
                  </button>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBubble(false);
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 font-bold"
                >
                  Zatvori
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating, Pulsing, Draggable Avatar Body */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={(e) => {
            e.stopPropagation();
            toggleSpeechRecognition();
          }}
          className="w-full h-full relative cursor-grab active:cursor-grabbing"
        >
          {/* Outer Neumorphic circular bezel wrapper */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ${
            (avatarBorderless || (avatarImage && !useRobotFace))
              ? 'bg-transparent'
              : 'bg-[#eef1f7] dark:bg-[#111425] shadow-[6px_6px_12px_rgba(163,177,198,0.55),-6px_-6px_12px_rgba(255,255,255,0.8)] dark:shadow-[6px_6px_12px_rgba(0,0,0,0.6),-6px_-6px_12px_rgba(255,255,255,0.03)] p-1 border border-white/35 dark:border-white/5 rounded-full'
          }`}>
            {/* Animated Glow Halo Background */}
            <motion.div
              animate={{
                scale: isListening ? [1, 1.1, 1] : (isHovered ? 1.05 : [1, 1.03, 1]),
                boxShadow: avatarBorderless
                  ? 'none'
                  : (isListening
                    ? `0 0 32px rgba(239, 68, 68, 0.85)`
                    : (isHovered
                      ? `0 0 ${25 * (avatarGlowSize / 100)}px hsla(${avatarHue}, 85%, 60%, ${avatarGlowOpacity / 100})`
                      : `0 0 ${18 * (avatarGlowSize / 100)}px hsla(${avatarHue}, 85%, 60%, ${(avatarGlowOpacity - 15) / 100})`)),
              }}
              transition={{ repeat: Infinity, duration: isListening ? 1.2 : 3, ease: 'easeInOut' }}
              className={`w-full h-full flex items-center justify-center transition-all duration-300 ${
                (avatarBorderless || (avatarImage && !useRobotFace)) ? 'p-0 rounded-none' : 'p-[3px] rounded-full'
              }`}
              style={{
                background: (avatarBorderless || (avatarImage && !useRobotFace))
                  ? 'transparent'
                  : `linear-gradient(135deg, hsl(${avatarHue}, 85%, 60%), hsl(${(avatarHue + 120) % 360}, 85%, 60%))`
              }}
            >
              {/* Internal Screen Area */}
              <div className={`w-full h-full relative flex flex-col items-center justify-center transition-all duration-300 ${
                (avatarBorderless || (avatarImage && !useRobotFace)) ? 'bg-transparent overflow-visible' : 'bg-[#1b203a] rounded-full overflow-hidden'
              }`}>
                {/* Simulated Grid Matrix on Background */}
                {!(avatarBorderless || (avatarImage && !useRobotFace)) && (
                  <div className="absolute inset-0 opacity-[0.15] bg-[linear-gradient(rgba(18,24,38,0)_95%,#4f46e5_95%),linear-gradient(90deg,rgba(18,24,38,0)_95%,#4f46e5_95%)] bg-[size:8px_8px]" />
                )}

                {/* Conditional rendering between your phone photo and the robot character */}
                {avatarImage && !useRobotFace ? (
                  <div className="w-full h-full relative flex items-center justify-center overflow-visible">
                    {/* Beautiful Premium Ambient Flow Light behind the transparent figure */}
                    <motion.div
                      animate={{
                        scale: [1, 1.15, 1],
                        opacity: [0.6, 0.85, 0.6],
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 3,
                        ease: "easeInOut",
                      }}
                      className="absolute w-[130%] h-[130%] rounded-full blur-2xl pointer-events-none z-0"
                      style={{
                        background: `radial-gradient(circle, hsla(${avatarHue}, 90%, 65%, 0.35) 0%, hsla(${(avatarHue + 120) % 360}, 80%, 55%, 0.1) 50%, transparent 80%)`,
                      }}
                    />

                    <motion.div 
                      className="w-full h-full flex items-center justify-center overflow-visible z-10"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                    >
                      <img 
                        src={avatarImage} 
                        alt="Phone Avatar" 
                        className="w-[110%] h-[110%] object-contain max-w-none drop-shadow-[0_10px_15px_rgba(0,0,0,0.3)]" 
                      />
                    </motion.div>
                  </div>
                ) : (
                  /* SVG Floating Robot Character face */
                  <motion.svg
                    viewBox="0 0 100 100"
                    className="w-[85%] h-[85%] z-10 animate-pulse"
                    animate={{
                      y: [0, -3, 0],
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 4,
                      ease: 'easeInOut',
                    }}
                  >
                    <defs>
                      <linearGradient id="roboSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#818cf8" />
                        <stop offset="100%" stopColor="#d946ef" />
                      </linearGradient>
                      <filter id="neonGlowSelf" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* Helmet outline with glowing ears */}
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />

                  {/* Robot Head Body */}
                  <rect
                    x="22"
                    y="25"
                    width="56"
                    height="46"
                    rx="20"
                    fill="url(#roboSkin)"
                    opacity="0.95"
                    filter="url(#neonGlowSelf)"
                    className="shadow-inner"
                  />

                  {/* Ear pods */}
                  <circle cx="18" cy="48" r="6" fill="#4f46e5" />
                  <circle cx="18" cy="48" r="3" fill="#00f2fe" />
                  <circle cx="82" cy="48" r="6" fill="#e0218a" />
                  <circle cx="82" cy="48" r="3" fill="#00f2fe" />

                  {/* Gloss Highlight Reflection (3D look) */}
                  <path
                    d="M 28 32 Q 50 20 72 32"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.4)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Sleek Dark Screen visor */}
                  <rect x="29" y="37" width="42" height="22" rx="8" fill="#0b0e1a" />

                  {/* Floating Glowing Eyes depending on state */}
                  {expression === 'calm' && (
                    <>
                      {/* Left Eye */}
                      <motion.ellipse
                        cx="40"
                        cy="48"
                        rx="4"
                        ry="4"
                        fill="#00f2fe"
                        animate={{ ry: [4, 0.4, 4] }}
                        transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.2 }}
                      />
                      {/* Right Eye */}
                      <motion.ellipse
                        cx="60"
                        cy="48"
                        rx="4"
                        ry="4"
                        fill="#00f2fe"
                        animate={{ ry: [4, 0.4, 4] }}
                        transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.2 }}
                      />
                    </>
                  )}

                  {expression === 'thinking' && (
                    <>
                      {/* Left eye raised */}
                      <motion.ellipse cx="40" cy="45" rx="4" ry="4" fill="#60a5fa" />
                      {/* Right eye narrow */}
                      <motion.ellipse cx="60" cy="49" rx="4" ry="1.5" fill="#60a5fa" />
                    </>
                  )}

                  {expression === 'happy' && (
                    <>
                      {/* Smiling Eyes (curved paths) */}
                      <path
                        d="M 36 50 Q 40 43 44 50"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 56 50 Q 60 43 64 50"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </>
                  )}

                  {expression === 'warning' && (
                    <>
                      {/* Warning Angry/Alert Eyes */}
                      <path
                        d="M 35 44 L 44 49"
                        stroke="#ef4444"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 65 44 L 56 49"
                        stroke="#ef4444"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <circle cx="40" cy="51" r="2.5" fill="#ef4444" />
                      <circle cx="60" cy="51" r="2.5" fill="#ef4444" />
                    </>
                  )}

                  {/* Small animated mouth lines */}
                  <motion.line
                    x1="45"
                    y1="54"
                    x2="55"
                    y2="54"
                    stroke={
                      expression === 'happy'
                        ? '#22c55e'
                        : expression === 'warning'
                        ? '#ef4444'
                        : '#00f2fe'
                    }
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    animate={
                      expression === 'happy'
                        ? { scaleX: [1, 1.3, 1] }
                        : { scaleY: [1, 0.4, 1] }
                    }
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  />
                </motion.svg>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

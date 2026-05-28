import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Named credentials fetch with lazy-initialization and robust guards
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARN: GEMINI_API_KEY environment variable is not set. Real AI interactions will fall back to smart local heuristics.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_FALLBACK",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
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

function runServerSideOfflineFallback(
  message: string,
  normalizedMessage: string,
  userName: string,
  currentBalance: number,
  currencySymbol: string,
  exceededBudgets: any[]
): { text: string; expression: "calm" | "happy" | "thinking" | "warning"; action: any } {
  let replyText = "";
  let replyExpr: "calm" | "happy" | "thinking" | "warning" = "calm";
  let actionPayload: any = null;

  if (message.includes("[AUTO_START]")) {
    replyText = `Zdravo ${userName || "Boško"}! 🌟 Dobrodošao nazad u Moj budžet. Tvoje trenutno stanje je ${currentBalance.toLocaleString()} ${currencySymbol}. ${
      exceededBudgets.length > 0 
        ? `Obrati pažnju, prekoračio si limit za kategoriju: ${exceededBudgets.map(b => b.category).join(", ")}!` 
        : "Svi tvoji budžeti su trenutno pod kontrolom i u sigurnoj zoni. Sjajan posao!"
    } Spreman sam za tvoja pitanja i glasovne komande!`;
    replyExpr = exceededBudgets.length > 0 ? "warning" : "happy";
  } else {
    // Direct regex parsing to still make adding income/expenses work offline!
    const lowerMsg = normalizedMessage.toLowerCase();
    const amountMatch = lowerMsg.match(/\b\d+(\.\d+)?\b/);
    const amount = amountMatch ? parseFloat(amountMatch[0]) : 0;

    // Expense keywords & Category keywords
    const hasExpenseKeywords = lowerMsg.includes("potros") || 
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

    const hasIncomeKeywords = lowerMsg.includes("prihod") || 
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

    const hasCategoryKeywords = lowerMsg.includes("hran") || lowerMsg.includes("kafa") || lowerMsg.includes("klopa") || lowerMsg.includes("rucak") || lowerMsg.includes("vecer") || lowerMsg.includes("pica") || lowerMsg.includes("hleb") || lowerMsg.includes("pekara") ||
                                lowerMsg.includes("goriv") || lowerMsg.includes("benzin") || lowerMsg.includes("auto") || lowerMsg.includes("dizel") ||
                                lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("internet") || lowerMsg.includes("komunal") || lowerMsg.includes("telefon") || lowerMsg.includes("infostan") || lowerMsg.includes("net") ||
                                lowerMsg.includes("kafic") || lowerMsg.includes("izlaz") || lowerMsg.includes("bioskop") || lowerMsg.includes("zabav") || lowerMsg.includes("film") || lowerMsg.includes("gaming") ||
                                lowerMsg.includes("kupov") || lowerMsg.includes("majic") || lowerMsg.includes("patik") || lowerMsg.includes("odeć") || lowerMsg.includes("odec") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("jakn") ||
                                lowerMsg.includes("zdrav") || lowerMsg.includes("lek") || lowerMsg.includes("zub") || lowerMsg.includes("dokt") || lowerMsg.includes("analiz") ||
                                lowerMsg.includes("putovan") || lowerMsg.includes("hotel") || lowerMsg.includes("more") || lowerMsg.includes("planin") || lowerMsg.includes("let");

    if (amount > 0 && (hasExpenseKeywords || hasCategoryKeywords || hasIncomeKeywords)) {
      const isExpense = hasIncomeKeywords && !hasExpenseKeywords ? false : true;

      let cat = "Ostalo";
      if (lowerMsg.includes("hran") || lowerMsg.includes("kafa") || lowerMsg.includes("klopa") || lowerMsg.includes("rucak") || lowerMsg.includes("vecer") || lowerMsg.includes("pica") || lowerMsg.includes("hleb") || lowerMsg.includes("pekara")) cat = "Hrana";
      else if (lowerMsg.includes("goriv") || lowerMsg.includes("benzin") || lowerMsg.includes("auto") || lowerMsg.includes("dizel")) cat = "Gorivo";
      else if (lowerMsg.includes("racun") || lowerMsg.includes("struj") || lowerMsg.includes("vod") || lowerMsg.includes("internet") || lowerMsg.includes("komunal") || lowerMsg.includes("telefon") || lowerMsg.includes("infostan") || lowerMsg.includes("net")) cat = "Računi";
      else if (lowerMsg.includes("kafic") || lowerMsg.includes("izlaz") || lowerMsg.includes("bioskop") || lowerMsg.includes("zabav") || lowerMsg.includes("film") || lowerMsg.includes("gaming")) cat = "Zabava";
      else if (lowerMsg.includes("kupov") || lowerMsg.includes("majic") || lowerMsg.includes("patik") || lowerMsg.includes("odeć") || lowerMsg.includes("odec") || lowerMsg.includes("garderob") || lowerMsg.includes("shopping") || lowerMsg.includes("jakn")) cat = "Kupovina";
      else if (lowerMsg.includes("zdrav") || lowerMsg.includes("lek") || lowerMsg.includes("zub") || lowerMsg.includes("dokt") || lowerMsg.includes("analiz")) cat = "Zdravlje";
      else if (lowerMsg.includes("putovan") || lowerMsg.includes("hotel") || lowerMsg.includes("more") || lowerMsg.includes("planin") || lowerMsg.includes("let")) cat = "Putovanja";

      let title = isExpense ? `Kupovina (${cat})` : "Glasovni Prihod";
      const words = message.split(/\s+/);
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

      actionPayload = {
        type: "add_transaction",
        data: {
          title,
          type: isExpense ? "expense" : "income",
          amount,
          category: cat,
          paymentMethod: lowerMsg.includes("keš") || lowerMsg.includes("kes") ? "Keš" : "Kartica",
          note: "Evidentirano offline glasovnim asistentom."
        }
      };

      if (isExpense) {
        replyText = `Zabeleženo! Upisala sam trošak "${title}" od ${amount.toLocaleString()} ${currencySymbol} u kategoriju "${cat}".`;
        replyExpr = "happy";
      } else {
        replyText = `Čestitam! Uspešno sam primila i evidentirala prihod "${title}" od ${amount.toLocaleString()} ${currencySymbol}. Tvoj saldo je uvećan.`;
        replyExpr = "happy";
      }
    } else {
      replyText = `Hvala na poruci! Kao tvoj lični savetnik, analizirao sam podatke. Trenutno tvoj saldo iznosi ${currentBalance.toLocaleString()} ${currencySymbol}. Kako ti mogu pomoći danas?`;
      replyExpr = "thinking";
    }
  }

  return {
    text: replyText,
    expression: replyExpr,
    action: actionPayload
  };
}

app.use(express.json());

// API route for AI Assistant interactions
app.post("/api/assistant/chat", async (req, res) => {
  const { message, userName, transactions, budgets, currencySymbol = "RSD", history } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Missing required parameter: message" });
  }

  const normalizedMessage = normalizeSerbianNumbersInText(message);

  // Sanitize arrays to prevent null pointer / undefined exceptions
  const safeTransactions = Array.isArray(transactions)
    ? transactions.filter((t: any) => t && typeof t === "object")
    : [];

  const safeBudgets = Array.isArray(budgets)
    ? budgets.filter((b: any) => b && typeof b === "object")
    : [];

  const safeHistory = Array.isArray(history)
    ? history.filter((h: any) => h && typeof h === "object")
    : [];

  // Calculate current finances for a more useful prompt reference
  const totalIncome = safeTransactions
    .filter((t: any) => t && t.type === "income")
    .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
  const totalExpense = safeTransactions
    .filter((t: any) => t && t.type === "expense")
    .reduce((sum: number, t: any) => sum + (Number(t.amount) || 0), 0);
  const currentBalance = totalIncome - totalExpense;

  // Compile expense sums per category
  const categoriesExpenseSums: Record<string, number> = {};
  safeTransactions
    .filter((t: any) => t && t.type === "expense")
    .forEach((t: any) => {
      const cat = t.category || "Ostalo";
      categoriesExpenseSums[cat] = (categoriesExpenseSums[cat] || 0) + (Number(t.amount) || 0);
    });

  // Check which budgets are exceeded or close to limit
  const budgetAlerts = safeBudgets.map((b: any) => {
    const cat = b.category || "Ostalo";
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

  const exceededBudgets = budgetAlerts.filter((b: any) => b && b.exceeded);
  const nearBudgets = budgetAlerts.filter((b: any) => b && !b.exceeded && b.percentage > 80);

  // Fallback heuristics if API Key is not set or request fails
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "MOCK_KEY_FALLBACK") {
    const fallbackResponse = runServerSideOfflineFallback(
      message,
      normalizedMessage,
      userName,
      currentBalance,
      currencySymbol,
      exceededBudgets
    );
    return res.json(fallbackResponse);
  }

  // Real Gemini logic via official SDK
  try {
    const ai = getGeminiClient();

    // Prepare history messages list if any
    const formattedHistory = safeHistory.slice(-6).map((h: any) => ({
      role: h && h.role === "user" ? "user" : "model",
      parts: [{ text: h && h.role === "user" ? normalizeSerbianNumbersInText(h.text || "") : (h.text || "") }]
    }));

    const systemPrompt = `Zoveš se AI MoJo Savetnik. Ti si premijum, izuzetno pametan, topao i empatičan lični finansijski savetnik.
Razgovaraš sa korisnikom na srpskom jeziku (koristi latinicu, toplo, blisko, kao čovek sa čovekom).
Tvoj osnovni zadatak je da mu pomogneš u analizi finansija i omogućiš jednostavno dodavanje prihoda, rashoda, i promenu limita budžeta.

Podaci o korisniku:
- Ime korisnika: ${userName || "Boško"}
- Aktivna valuta: ${currencySymbol}
- Trenutni saldo korisnika: ${currentBalance.toLocaleString()} ${currencySymbol} (Ukupni prihodi: ${totalIncome.toLocaleString()} ${currencySymbol}, Ukupni rashodi: ${totalExpense.toLocaleString()} ${currencySymbol})

Trenutni limiti budžeta po kategorijama i potrošnja:
${JSON.stringify(budgetAlerts, null, 2)}

Kompletan pregled transakcija:
${safeTransactions.slice(0, 8).map((t: any) => `${t.date || ""} | ${t.title || ""} | ${t.type === "income" ? "+" : "-"}${t.amount || 0} ${currencySymbol} (${t.category || "Ostalo"})`).join("\n")}

PRAVILA ZA ODGOVOR:
1. Reaguj na složene rečenice prirodno i inteligentno. Pokaži da razumeš duboki kontekst i ponudi savet ili objašnjenje.
2. Ako korisnik kaže da je nešto potrošio, platio, kupio ili dobio novac, ti MORAŠ generisati akciju "add_transaction" SAMO I ISKLJUČIVO AKO postoji jasan nenulti iznos (amount > 0) u poruci.
   Tada popuni polje 'action' u JSON odgovoru strukturom sa tipom 'add_transaction':
   - "title": smislen, kratak naslov na srpskom (npr. "Kafa", "Pekara", "Gorivo Lukoil", "Patike")
   - "type": "expense" za troškove, ili "income" za prihode
   - "amount": brojčana vrednost (izvučena iz teksta, mora biti veća od nule)
   - "category": MORA biti tačno jedna od sledećih predefinisanih kategorija: "Hrana", "Gorivo", "Računi", "Zabava", "Kupovina", "Zdravlje", "Putovanja", "Ostalo". Izaberi najprikladniju.
   - "paymentMethod": "Keš" za manje uobičajene troškove, "Kartica" za radnje ili restorane, ili "Online" za pretplate i honorare.
   - "note": kratka beleška po želji o detaljima.

3. Ako korisnik traži da se promeni limit budžeta (npr. "podeasavanje limita za hranu na 25000"), generiši akciju "update_budget":
   - "category": tačna kategorija
   - "limitAmount": novi limit

4. Ako se šalje poruka sa "[AUTO_START]", to znači da se aplikacija tek učitala i korisnik želi da čuje pozdrav i pregled budžeta.
   - Pozdravi ga toplo i lično sa "Zdravo {userName}!"
   - Navedi trenutni saldo i stanje njegovih budžeta za ovaj mesec.
   - Posebno ga obavesti ako prekoračuje neku kategoriju (npr. prekoračeni su budžeti za ${exceededBudgets.map(b => b.category).join(", ") || "nema"}) ili je blizu limita.
   - Daj mu jedan super, ljudski i pozitivan savet za racionalno trošenje tog dana.

5. VAŽNO ZA IZDVAJANJE BRZINE/VREDNOSTI: Ako korisnik napiše ili kaže broj sa tačkom ili zarezom kao separatorom hiljada (komada npr. "2.000", "10.500", "50.000", "100.000"), to označava cele brojeve "2000", "10500", "50000", "100000". U potpunosti zanemari tačku ili zarez kao decimalne delove u ovakvim hiljadarkama i obezbedi da u JSON-u u polju "amount" vratiš ispravnu celobrojnu vrednost (npr. 2000 ili 10500) umesto decimalnih brojeva tipa 2 ili 10.5.

6. BEZ NULTIH TRANSAKCIJA: Strogo ti je zabranjeno da pošalješ "action" sa tipom "add_transaction" ako je "amount" jednak nuli, nije definisan ili nije mogao biti prepoznat u tekstu. Ako korisnik navede trošak ili prihod bez ikakvog iznosa (npr. samo kaže "platio sam kafu u restoranu" ili "stigla mi je plata"), vrati "action": null, a u tekstualnom delu ("text") mu toplo odgovori i eksplicitno zatraži da ti kaže tačnu sumu (npr. "Sve je jasno, zabeležiću to čim mi kažeš koliko si platio / koliko je leglo?").

Uvek odgovori u formatu validnog JSON objekta prema sledećoj shemi:
{
  "text": "Tvoj odgovor na srpskom jeziku (oko 2-4 rečenice max, topao, pun razumevanja i ljudski, sa konkretnim finansijskim proračunom ako je pogodno)",
  "expression": "happy" (ako se pominje prihodi, uspesi, pozitivne vesti), "warning" (pri prekoračenjima budžeta ili preporuci opreza), "thinking" (pri analizama), "calm" (za opšte odgovore),
  "action": null ili {
     "type": "add_transaction",
     "data": { "title": string, "type": "income" | "expense", "amount": number, "category": string, "paymentMethod": "Keš" | "Kartica" | "Online", "note": string }
  } ili {
     "type": "update_budget",
     "data": { "category": string, "limitAmount": number }
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
         ...formattedHistory,
        { role: "user", parts: [{ text: normalizedMessage }] }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "Konverzacijski odgovor na srpskom" },
            expression: { type: Type.STRING, enum: ["calm", "happy", "thinking", "warning"] },
            action: {
              type: Type.OBJECT,
              properties: {
                type: { type: Type.STRING, enum: ["add_transaction", "update_budget"] },
                data: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["income", "expense"] },
                    amount: { type: Type.NUMBER },
                    category: { type: Type.STRING },
                    paymentMethod: { type: Type.STRING, enum: ["Keš", "Kartica", "Online"] },
                    note: { type: Type.STRING },
                    limitAmount: { type: Type.NUMBER }
                  }
                }
              },
              required: ["type", "data"]
            }
          },
          required: ["text", "expression"]
        }
      }
    });

    const reply = JSON.parse(response.text || "{}");
    return res.json(reply);

  } catch (error: any) {
    const errorMsg = error?.message || String(error);
    const isQuota = errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("RESOURCE_EXHAUSTED");
    if (isQuota) {
      console.log("[AI] Assistant API limit or quota reached. Activating smart server-side fallback seamlessly.");
    } else {
      console.log("[AI] Assistant API general timeout. Activating smart server-side fallback seamlessly.");
    }
    const fallbackResponse = runServerSideOfflineFallback(
      message,
      normalizedMessage,
      userName,
      currentBalance,
      currencySymbol,
      exceededBudgets
    );
    return res.json(fallbackResponse);
  }
});

// Setup dev server vs production static asset rendering
async function startServer() {
  const distExists = fs.existsSync(path.join(process.cwd(), "dist", "index.html"));
  const isProd = process.env.NODE_ENV === "production" && distExists;

  // Serve PWA and assets at dedicated /pwa endpoint
  app.get(["/pwa", "/pwa.html"], (req, res) => {
    if (isProd) {
      res.sendFile(path.join(process.cwd(), "dist", "pwa.html"));
    } else {
      res.sendFile(path.join(process.cwd(), "public", "pwa.html"));
    }
  });

  if (!isProd) {
    console.log("[SERVER] Booting in DEVELOPMENT/FALLBACK mode with active Vite SPA middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);

    // Serve index.html transformed by Vite for any client routes in dev mode
    app.get("*", async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ "Content-Type": "text/html" }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    console.log("[SERVER] Booting in PRODUCTION mode serving compiled assets from dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FULL-STACK DEV] Server active and running on http://localhost:${PORT}`);
  });
}

startServer();

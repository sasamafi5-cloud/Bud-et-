import { Transaction, BudgetLimit, SavingsGoal, Reminder } from './types';

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Prodavnica Maxi',
    amount: 1250,
    type: 'expense',
    category: 'Hrana',
    date: '2026-05-24',
    time: '14:32',
    paymentMethod: 'Kartica',
    note: 'Kupovina nedeljnih namirnica, mleko, hleb, voće.',
    location: { name: 'Maxi Delhaize, Beograd' }
  },
  {
    id: 'tx-2',
    title: 'Kafić Time',
    amount: 350,
    type: 'expense',
    category: 'Zabava',
    date: '2026-05-24',
    time: '12:15',
    paymentMethod: 'Keš',
    note: 'Kafa sa kolegama sa posla.',
    location: { name: 'Time Cafe Bar, Niš' }
  },
  {
    id: 'tx-3',
    title: 'Plata',
    amount: 145300,
    type: 'income',
    category: 'Ostalo',
    date: '2026-05-20',
    time: '08:00',
    paymentMethod: 'Online',
    note: 'Mesečna zarada'
  },
  {
    id: 'tx-4',
    title: 'Gorivo NIS',
    amount: 2200,
    type: 'expense',
    category: 'Gorivo',
    date: '2026-05-23',
    time: '18:20',
    paymentMethod: 'Kartica',
    note: 'Napunjen rezervoar za put.',
    location: { name: 'NIS Petrol, Novi Sad' }
  },
  {
    id: 'tx-5',
    title: 'Apoteka Benu',
    amount: 620,
    type: 'expense',
    category: 'Zdravlje',
    date: '2026-05-23',
    time: '16:45',
    paymentMethod: 'Kartica',
    note: 'Vitamini i lekovi za prehladu.'
  },
  {
    id: 'tx-6',
    title: 'Online kupovina',
    amount: 1890,
    type: 'expense',
    category: 'Kupovina',
    date: '2026-05-23',
    time: '11:30',
    paymentMethod: 'Online',
    note: 'Naručena knjiga sa interneta.'
  },
  {
    id: 'tx-7',
    title: 'Restoran Toro',
    amount: 1750,
    type: 'expense',
    category: 'Hrana',
    date: '2026-05-22',
    time: '20:10',
    paymentMethod: 'Kartica',
    note: 'Večera sa prijateljima.',
    location: { name: 'Toro Latin GastroBar, Beograd' }
  },
  {
    id: 'tx-8',
    title: 'Infostan računi',
    amount: 8400,
    type: 'expense',
    category: 'Računi',
    date: '2026-05-15',
    time: '10:00',
    paymentMethod: 'Online',
    note: 'Mesečne komunalne usluge.'
  },
  {
    id: 'tx-9',
    title: 'Povrat poreza',
    amount: 12450,
    type: 'income',
    category: 'Ostalo',
    date: '2026-05-18',
    time: '14:00',
    paymentMethod: 'Online',
    note: 'Godišnji povraćaj od države.'
  },
  {
    id: 'tx-10',
    title: 'Smeštaj Zlatibor',
    amount: 11000,
    type: 'expense',
    category: 'Putovanja',
    date: '2026-05-10',
    time: '12:00',
    paymentMethod: 'Online',
    note: 'Rezervacija vikenda.'
  }
];

export const INITIAL_BUDGET_LIMITS: BudgetLimit[] = [
  { category: 'Hrana', limitAmount: 20000 },
  { category: 'Gorivo', limitAmount: 10000 },
  { category: 'Računi', limitAmount: 15000 },
  { category: 'Zabava', limitAmount: 8000 },
  { category: 'Kupovina', limitAmount: 15000 },
  { category: 'Zdravlje', limitAmount: 5000 },
  { category: 'Putovanja', limitAmount: 25000 },
  { category: 'Ostalo', limitAmount: 10000 }
];

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'g-1',
    title: 'Novi Telefon',
    targetAmount: 120000,
    currentAmount: 85000,
    category: 'Telefon',
    targetDate: '2026-08-15'
  },
  {
    id: 'g-2',
    title: 'Premium Auto',
    targetAmount: 2400000,
    currentAmount: 640000,
    category: 'Auto',
    targetDate: '2027-12-01'
  },
  {
    id: 'g-3',
    title: 'Letovanje Grčka',
    targetAmount: 150000,
    currentAmount: 110000,
    category: 'Putovanje',
    targetDate: '2026-07-20'
  },
  {
    id: 'g-4',
    title: 'Snažan Računar',
    targetAmount: 220000,
    currentAmount: 180000,
    category: 'Računar',
    targetDate: '2026-06-30'
  }
];

export const INITIAL_REMINDERS: Reminder[] = [
  {
    id: 'r-1',
    title: 'Pretplata Netflix',
    amount: 1200,
    dueDate: '2026-05-28',
    type: 'Pretplate',
    status: 'pending',
    repeat: 'monthly'
  },
  {
    id: 'r-2',
    title: 'Struja EPS',
    amount: 4300,
    dueDate: '2026-05-26',
    type: 'Računi',
    status: 'pending',
    repeat: 'monthly'
  },
  {
    id: 'r-3',
    title: 'Rata za laptop',
    amount: 8500,
    dueDate: '2026-06-01',
    type: 'Rate',
    status: 'pending',
    repeat: 'monthly'
  },
  {
    id: 'r-4',
    title: 'Pozajmica Marko',
    amount: 3000,
    dueDate: '2026-05-30',
    type: 'Dugovanja',
    status: 'pending',
    repeat: 'once'
  }
];

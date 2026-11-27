import { Category } from "@/types";

export const CATEGORIES: Category[] = [
  { id: 'makan', name: 'Makan & Minum', icon: 'Utensils', type: 'expense', color: 'bg-orange-100 text-orange-600' },
  { id: 'transport', name: 'Transportasi', icon: 'Car', type: 'expense', color: 'bg-blue-100 text-blue-600' },
  { id: 'belanja', name: 'Belanja', icon: 'ShoppingBag', type: 'expense', color: 'bg-pink-100 text-pink-600' },
  { id: 'tagihan', name: 'Tagihan', icon: 'Receipt', type: 'expense', color: 'bg-yellow-100 text-yellow-600' },
  { id: 'hiburan', name: 'Hiburan', icon: 'Gamepad2', type: 'expense', color: 'bg-purple-100 text-purple-600' },
  { id: 'kesehatan', name: 'Kesehatan', icon: 'HeartPulse', type: 'expense', color: 'bg-red-100 text-red-600' },
  { id: 'gaji', name: 'Gaji', icon: 'Wallet', type: 'income', color: 'bg-emerald-100 text-emerald-600' },
  { id: 'investasi', name: 'Investasi', icon: 'TrendingUp', type: 'income', color: 'bg-indigo-100 text-indigo-600' },
  { id: 'lainnya', name: 'Lainnya', icon: 'MoreHorizontal', type: 'both', color: 'bg-slate-100 text-slate-600' },
];

export type TransactionType = 'income' | 'expense';

export type CategoryId = 
  | 'makan' 
  | 'transport' 
  | 'belanja' 
  | 'tagihan' 
  | 'hiburan' 
  | 'kesehatan' 
  | 'gaji' 
  | 'investasi' 
  | 'lainnya';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryId;
  note: string;
  date: string; // 'YYYY-MM-DD'
  createdAt: number;
}

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  type: TransactionType | 'both';
  color: string;
}

export type ProfileColorId = 'indigo' | 'emerald' | 'rose' | 'amber' | 'sky' | 'purple';

export interface Profile {
  id: string;
  name: string;
  icon: string;
  color: ProfileColorId;
  currencyCode: string;
  createdAt: number;
}

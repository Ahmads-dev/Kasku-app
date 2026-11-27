# PRODUCT REQUIREMENTS DOCUMENT (PRD)
Project Name: KasKu — Personal Finance Tracker (PWA)
Target Platform: Mobile-First Web App / Progressive Web App (Android & iOS)
Tech Stack: Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons, Recharts
Deployment Target: Vercel (Static/Client-Side Rendering, No External Database Required)

## 1. Product Overview & Objective
Build a fast, lightweight, offline-capable personal finance tracker designed as a Progressive Web App (PWA) optimized for Android mobile viewports. Users must be able to install the app directly onto their Android home screen via Chrome ("Add to Home Screen") and use it seamlessly without needing an account, login, or backend server.

Core Design Principles:
- Mobile-First UX: Constrain the main container to max-w-md mx-auto on desktop screens so it behaves and looks like a native mobile app.
- Zero-Friction Input: Adding a transaction should take less than 5 seconds.
- Data Safety (Local-First): All data is stored locally in localStorage under key kasku_transactions_v1. Include a JSON Export/Import backup feature.
- Clean & High-Contrast UI: Modern fintech aesthetic (clean white/slate cards, subtle borders, clear emerald green for income, rose red for expense).

## 2. Technical Architecture & PWA Setup
1. Framework: Next.js (React) with TypeScript and Tailwind CSS.
2. State & Persistence: Custom React hook (useTransactions) synced with window.localStorage. Handle hydration safely to avoid Next.js SSR mismatch errors.
3. Currency Formatting: Format all numbers in Indonesian Rupiah (IDR) using Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).
4. PWA Requirements:
   - Include a valid public/manifest.json with display: "standalone", orientation: "portrait", theme colors, and app icons (192x192 and 512x512 generated via SVG/PNG).
   - Configure proper <meta> tags in app/layout.tsx (theme-color, viewport with maximum-scale=1, user-scalable=no).
   - Register a clean Service Worker (public/sw.js + registration script) so the app passes Chrome's PWA installability criteria and caches static assets for offline use.

## 3. Data Schema (TypeScript Interfaces)
export type TransactionType = 'income' | 'expense';
export type CategoryId = 'makan' | 'transport' | 'belanja' | 'tagihan' | 'hiburan' | 'kesehatan' | 'gaji' | 'investasi' | 'lainnya';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryId;
  note: string;
  date: string; // 'YYYY-MM-DD'
  createdAt: number;
}

Predefined Categories:
- Expense: makan (Makan & Minum), transport (Transportasi), belanja (Belanja), tagihan (Tagihan & Utilitas), hiburan (Hiburan), kesehatan (Kesehatan), lainnya (Lainnya).
- Income: gaji (Gaji / Uang Saku), investasi (Investasi / Dividen), lainnya (Lainnya).

## 4. Functional Requirements & UI Screens
Use a clean Bottom Navigation Bar (3 tabs: Beranda, Laporan, Pengaturan) + a prominent Floating Action Button (FAB +) for adding transactions.

Screen 1: Dashboard / Beranda
- Header & Month/Year Filter (< November 2026 >).
- Main Balance Card: Total Saldo Keseluruhan (All-time income minus expense) + 2 summary boxes for selected month (Pemasukan & Pengeluaran).
- Recent Transactions List (Selected Month): Grouped by date ("Hari Ini", "Kemarin", or formatted date), search bar, type filter pill (Semua, Pemasukan, Pengeluaran). Clicking an item opens Edit/Delete modal.

Screen 2: Add / Edit Transaction Modal (Bottom Sheet)
- Type Toggle: [ Pengeluaran ] | [ Pemasukan ].
- Amount Input: Large numeric input (inputMode="numeric") with automatic thousand-separator formatting while typing. Validate amount > 0.
- Category Grid: 4-column selectable icon grid filtered by selected Type.
- Date Picker (defaults to today) & optional Note input.
- Full-width Save Button ("Simpan Transaksi").

Screen 3: Laporan / Analytics Tab
- Synced month selector.
- Donut/Pie Chart showing expense breakdown by category + ranked list with category name, total spent, percentage, and visual progress bar.

Screen 4: Pengaturan & Backup Tab
- Export Data (downloads kasku-backup-YYYY-MM-DD.json) & Import Data (uploads and validates JSON backup).
- Reset Data ("Hapus Semua Data") with double-confirmation dialog.
- Collapsible card explaining how to install the app on Android Chrome.

## 5. Edge Cases & Validation
- Render skeleton loader until localStorage is mounted (isMounted) to prevent hydration errors.
- Use tabular-nums on all currency displays.
- Minimum 44px touch target height for mobile comfort.
- Run npm run build at the end to verify zero TypeScript or build errors.

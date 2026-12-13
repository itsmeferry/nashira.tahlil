import { BookOpenText, Home, MoonStar, UserRound, Users, type LucideIcon } from 'lucide-react';

export type PrimaryNavId = 'beranda' | 'bacaan' | 'ibadah' | 'komunitas' | 'akun';

export interface PrimaryNavItem {
  id: PrimaryNavId;
  label: string;
  pageTitle: string;
  arabicTitle: string;
  description: string;
  icon: LucideIcon;
}

/**
 * Approved Primary Navigation for NASHIRA v2.0.
 * Strictly 5 destinations in fixed order:
 * 1. Beranda, 2. Bacaan, 3. Ibadah, 4. Komunitas, 5. Akun.
 * Workspace Selector lives inside Komunitas, never in global navigation.
 */
export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  {
    id: 'beranda',
    label: 'Beranda',
    pageTitle: 'Beranda',
    arabicTitle: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
    description: 'Ruang utama ringkas untuk aktivitas harian dan pintasan ibadah akan hadir di sini.',
    icon: Home,
  },
  {
    id: 'bacaan',
    label: 'Bacaan',
    pageTitle: 'Bacaan',
    arabicTitle: 'القِرَاءَةُ وَالأَذْكَارُ',
    description: 'Kumpulan Yasin, Tahlil, Doa, dan Shalawat akan tersedia pada tahap implementasi berikutnya.',
    icon: BookOpenText,
  },
  {
    id: 'ibadah',
    label: 'Ibadah',
    pageTitle: 'Ibadah',
    arabicTitle: 'أَوْقَاتُ الصَّلَاةِ وَالعِبَادَةِ',
    description: 'Pengingat waktu sholat, arah ibadah, dan penjadwalan amalan harian akan hadir di sini.',
    icon: MoonStar,
  },
  {
    id: 'komunitas',
    label: 'Komunitas',
    pageTitle: 'Komunitas',
    arabicTitle: 'المَجْلِسُ وَالتَّعَاوُنُ',
    description:
      'Menu Komunitas — termasuk Workspace Selector untuk majelis dan regu petugas — akan ditempatkan di dalam halaman ini.',
    icon: Users,
  },
  {
    id: 'akun',
    label: 'Akun',
    pageTitle: 'Akun',
    arabicTitle: 'الحِسَابُ وَالتَّفْضِيلَاتُ',
    description: 'Pengaturan profil, tampilan, bahasa, dan cadangan data pengguna akan tersedia di sini.',
    icon: UserRound,
  },
] as const;

export function getPrimaryNavItem(id: PrimaryNavId): PrimaryNavItem {
  return PRIMARY_NAV_ITEMS.find((item) => item.id === id) ?? PRIMARY_NAV_ITEMS[0];
}

export function isPrimaryNavId(value: string): value is PrimaryNavId {
  return PRIMARY_NAV_ITEMS.some((item) => item.id === value);
}

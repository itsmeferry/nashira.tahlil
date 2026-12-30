import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Bookmark,
  BookMarked,
  BookOpen,
  BookOpenCheck,
  BookText,
  Calculator,
  Calendar,
  CalendarCheck,
  CalendarDays,
  CircleDot,
  Compass,
  GraduationCap,
  HandCoins,
  HeartHandshake,
  Landmark,
  LayoutGrid,
  ListOrdered,
  MessageCircleHeart,
  Mic2,
  MoonStar,
  Music4,
  Scale,
  ScrollText,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAppStrings } from '../data/i18n';
import type { AppLanguageCode } from '../data/languages';
import type { PrimaryNavId } from './shell/navigationConfig';

export interface MenuCatalogItem {
  id: string;
  label: string;
  subtitle: string;
  group: 'bacaan' | 'panduan' | 'ibadah';
  bg: string;
  icon: typeof BookOpen;
  route: PrimaryNavId;
  contextLabel?: string;
}

export const ALL_APPROVED_MENUS: readonly MenuCatalogItem[] = [
  // Al-Qur'an, Bacaan & Kitab
  {
    id: 'quran',
    label: 'Al-Qur’an & Tafsir',
    subtitle: '114 Surah, 30 Juz, Urutan Turun, Tafsir Wajiz & Tahlili',
    group: 'bacaan',
    bg: '#15803D',
    icon: BookOpen,
    route: 'bacaan',
    contextLabel: 'Quran',
  },
  {
    id: 'cari-ayat',
    label: 'Cari Ayat Al-Qur’an',
    subtitle: 'Cari frasa Arab/Indonesia & nomor surah:ayat',
    group: 'bacaan',
    bg: '#047857',
    icon: Search,
    route: 'bacaan',
    contextLabel: 'Cari Ayat',
  },
  {
    id: 'maulid',
    label: 'Maulid & Qasidah',
    subtitle: '7 kitab Maulid (137 bacaan) & Qasidah Li Khamsatun',
    group: 'bacaan',
    bg: '#9333EA',
    icon: ScrollText,
    route: 'bacaan',
    contextLabel: 'Maulid & Qasidah',
  },
  {
    id: 'dzikir-doa',
    label: 'Dzikir & Doa',
    subtitle: '180 Doa Harian (16 kategori) & pencarian kebutuhan',
    group: 'bacaan',
    bg: '#2E7D32',
    icon: MessageCircleHeart,
    route: 'bacaan',
    contextLabel: 'Dzikir & Doa',
  },
  {
    id: 'wirid',
    label: 'Wirid, Ratib & Hizib',
    subtitle: '93 bacaan: Ratib al-Haddad, Hizib Nashr, Istighotsah',
    group: 'bacaan',
    bg: '#0D9488',
    icon: BookText,
    route: 'bacaan',
    contextLabel: 'Wirid',
  },
  {
    id: 'yasin',
    label: 'Surat Yasin',
    subtitle: '83 ayat dengan Arab, Latin, terjemah & auto-baca',
    group: 'bacaan',
    bg: '#0F766E',
    icon: BookMarked,
    route: 'bacaan',
    contextLabel: 'Pintasan Beranda: Surat Yasin (Yasin)',
  },
  {
    id: 'tahlil',
    label: 'Tahlil (3 Versi)',
    subtitle: 'Ringkas, Lengkap & Kustom susun urutan sendiri',
    group: 'bacaan',
    bg: '#4F46E5',
    icon: ListOrdered,
    route: 'bacaan',
    contextLabel: 'Tahlil',
  },
  {
    id: 'shalawat',
    label: 'Kumpulan Shalawat',
    subtitle: '40 bacaan shalawat masyhur & tambah custom',
    group: 'bacaan',
    bg: '#D97706',
    icon: Music4,
    route: 'bacaan',
    contextLabel: 'Pintasan Beranda: Shalawat',
  },
  {
    id: 'husna',
    label: 'Asmaul Husna',
    subtitle: '99 nama Allah beserta makna & keutamaannya',
    group: 'bacaan',
    bg: '#7E22CE',
    icon: Award,
    route: 'bacaan',
    contextLabel: 'Asmaul Husna',
  },
  {
    id: 'bookmarks',
    label: 'Markah Tersimpan',
    subtitle: 'Daftar ayat, fasal, maulid, khutbah & doa favorit',
    group: 'bacaan',
    bg: '#334155',
    icon: Bookmark,
    route: 'bacaan',
    contextLabel: 'Markah Tersimpan',
  },

  // Panduan, Keuangan Syariah & Musim Ibadah
  {
    id: 'panduan-sholat',
    label: 'Panduan Sholat',
    subtitle: 'Kumpulan lengkap niat sholat Wajib & Sunnah (Sendiri, Imam & Makmum)',
    group: 'panduan',
    bg: '#047857',
    icon: BookOpenCheck,
    route: 'ibadah',
    contextLabel: 'Panduan Sholat',
  },
  {
    id: 'tutorial',
    label: 'Tutorial Ibadah',
    subtitle: 'Bersuci, shalat, puasa, & tata cara kematian + checklist',
    group: 'panduan',
    bg: '#0369A1',
    icon: GraduationCap,
    route: 'ibadah',
    contextLabel: 'Tutorial Ibadah',
  },
  {
    id: 'khutbah',
    label: 'Khutbah',
    subtitle: 'Khutbah Jumat, Idul Fitri & Idul Adha + rukun khutbah',
    group: 'panduan',
    bg: '#1D4ED8',
    icon: Mic2,
    route: 'bacaan',
    contextLabel: 'Khutbah',
  },
  {
    id: 'zakat-calc',
    label: 'Kalkulator Zakat',
    subtitle: '8 jenis zakat: Perdagangan, Profesi, Emas, Tambak, dll',
    group: 'panduan',
    bg: '#166534',
    icon: Calculator,
    route: 'ibadah',
    contextLabel: 'Kalkulator Zakat',
  },
  {
    id: 'zakat-info',
    label: 'Zakat & Sedekah',
    subtitle: 'Penjelasan zakat, infaq, sedekah & 8 golongan mustahik',
    group: 'panduan',
    bg: '#15803D',
    icon: HandCoins,
    route: 'ibadah',
    contextLabel: 'Zakat & Sedekah',
  },
  {
    id: 'waris',
    label: 'Kalkulator Waris',
    subtitle: 'Hitung pembagian faraid mazhab Syafi’i & mahjub',
    group: 'panduan',
    bg: '#7C2D12',
    icon: Scale,
    route: 'ibadah',
    contextLabel: 'Kalkulator Waris',
  },
  {
    id: 'ramadhan',
    label: 'Ramadhan',
    subtitle: 'Hitung mundur, Imsakiyah 123 kota, niat & amalan',
    group: 'panduan',
    bg: '#6D28D9',
    icon: MoonStar,
    route: 'ibadah',
    contextLabel: 'Ramadhan',
  },
  {
    id: 'kalender',
    label: 'Kalender Hijriah & Weton',
    subtitle: 'Tanggal Masehi/Hijriah, Weton & Neptu Jawa, Puasa Sunnah & NU',
    group: 'panduan',
    bg: '#0F766E',
    icon: CalendarDays,
    route: 'ibadah',
    contextLabel: 'Kalender Hijriah',
  },
  {
    id: 'selametan',
    label: 'Hitung Selametan',
    subtitle: 'Jadwal kirim doa 3, 7, 40, 100, Pendhak 1–2 & Nyewu 1000 hari',
    group: 'panduan',
    bg: '#0D9488',
    icon: CalendarCheck,
    route: 'ibadah',
    contextLabel: 'Hitung Selametan',
  },
  {
    id: 'ahli-kubur',
    label: 'Daftar Ahli Kubur',
    subtitle: 'Catat nama almarhum/ah (bin/binti) & tawassul Khususon Tahlil',
    group: 'panduan',
    bg: '#4338CA',
    icon: HeartHandshake,
    route: 'ibadah',
    contextLabel: 'Ahli Kubur',
  },

  // Utilitas Ibadah & Komunitas
  {
    id: 'jadwal',
    label: 'Jadwal Shalat & Adzan',
    subtitle: 'Waktu shalat Kemenag RI 123 kota/GPS & audio adzan',
    group: 'ibadah',
    bg: '#047857',
    icon: Calendar,
    route: 'ibadah',
    contextLabel: 'Jadwal',
  },
  {
    id: 'masjid-terdekat',
    label: 'Masjid & Mushola Terdekat',
    subtitle: 'Cari masjid & mushola akurat radius 5 km beserta jarak dan arah peta',
    group: 'ibadah',
    bg: '#059669',
    icon: Landmark,
    route: 'ibadah',
    contextLabel: 'Masjid & Mushola Terdekat',
  },
  {
    id: 'kiblat',
    label: 'Kompas Kiblat',
    subtitle: 'Arah kiblat akurat dari lokasi aktif perangkat',
    group: 'ibadah',
    bg: '#0284C7',
    icon: Compass,
    route: 'ibadah',
    contextLabel: 'Kiblat',
  },
  {
    id: 'tasbih',
    label: 'Tasbih Digital',
    subtitle: 'Penghitung dzikir target 33x, 99x, 100x & getar',
    group: 'ibadah',
    bg: '#0D9488',
    icon: CircleDot,
    route: 'ibadah',
    contextLabel: 'Tasbih',
  },
  {
    id: 'widget-sholat',
    label: 'Widget Pengingat Shalat',
    subtitle: 'Atur widget ukuran 2×1, 4×1 & 4×2 untuk Beranda dan Layar Utama HP',
    group: 'ibadah',
    bg: '#0F766E',
    icon: LayoutGrid,
    route: 'beranda',
    contextLabel: 'Widget Sholat',
  },
  {
    id: 'komunitas',
    label: 'Komunitas & Majelis',
    subtitle: 'Jadwal tahlil warga & rotasi otomatis 4 peran petugas',
    group: 'ibadah',
    bg: '#B45309',
    icon: Users,
    route: 'komunitas',
  },
];

interface SemuaMenuModalProps {
  open: boolean;
  onClose: () => void;
  onSelectMenu: (route: PrimaryNavId, contextLabel?: string) => void;
  onOpenGlobalSearch?: () => void;
  language?: AppLanguageCode;
}

export function SemuaMenuModal({
  open,
  onClose,
  onSelectMenu,
  onOpenGlobalSearch,
  language = 'ID',
}: SemuaMenuModalProps) {
  const t = useAppStrings(language);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const localizedMenus = useMemo(
    () =>
      ALL_APPROVED_MENUS.map((item) => {
        const tr = t.menus.items[item.id];
        return tr ? { ...item, label: tr.label, subtitle: tr.subtitle } : item;
      }),
    [t.menus.items]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return localizedMenus;
    return localizedMenus.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
    );
  }, [localizedMenus, query]);

  if (!open) return null;

  const groups: Array<{ key: MenuCatalogItem['group']; title: string }> = [
    { key: 'bacaan', title: t.menus.groupBacaan },
    { key: 'panduan', title: t.menus.groupPanduan },
    { key: 'ibadah', title: t.menus.groupIbadah },
  ];

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Semua Menu NASHIRA"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.56)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88vh] rounded-t-[28px] sm:rounded-[28px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="px-4 sm:px-5 py-3.5 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
              {t.menus.modalTitle}
            </h2>
            <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.menus.modalSubtitle(localizedMenus.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.beranda.close}
            className="min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer nashira-tap shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="px-4 sm:px-5 py-2.5 border-b shrink-0 flex items-center gap-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="relative flex-1 min-w-0">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.menus.searchPlaceholder}
              aria-label={t.menus.searchPlaceholder}
              className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>
          {onOpenGlobalSearch && (
            <button
              type="button"
              onClick={onOpenGlobalSearch}
              className="nashira-tap min-h-[40px] px-3 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              Cari Konten
            </button>
          )}
        </div>

        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1 pb-safe">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.menus.emptySearch(query)}
            </div>
          ) : (
            groups.map((grp) => {
              const items = filtered.filter((m) => m.group === grp.key);
              if (items.length === 0) return null;
              return (
                <section key={grp.key} className="space-y-2.5">
                  <h3
                    className="text-[11px] font-bold uppercase tracking-wider px-1"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    {grp.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {items.map((item, idx) => {
                      const Icon = item.icon;
                      const tonalRole = idx % 3;
                      const iconBg =
                        tonalRole === 0
                          ? 'var(--nashira-primary-container)'
                          : tonalRole === 1
                            ? 'var(--nashira-secondary-container)'
                            : 'rgb(calc(var(--nashira-tertiary-r)*0.18 + var(--nashira-primary-container-r)*0.82), calc(var(--nashira-tertiary-g)*0.18 + var(--nashira-primary-container-g)*0.82), calc(var(--nashira-tertiary-b)*0.18 + var(--nashira-primary-container-b)*0.82))';
                      const iconFg =
                        tonalRole === 1
                          ? 'var(--nashira-on-secondary-container)'
                          : 'var(--nashira-on-primary-container)';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onSelectMenu(item.route, item.contextLabel);
                            onClose();
                          }}
                          className="nashira-tap rounded-[22px] border p-3 flex items-center gap-3 text-left cursor-pointer transition-colors hover:bg-[var(--nashira-surface-container-low)]"
                          style={{
                            backgroundColor: 'var(--nashira-surface)',
                            borderColor: 'var(--nashira-outline)',
                          }}
                        >
                          <div
                            className="w-10 h-10 rounded-[14px] border flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: iconBg,
                              color: iconFg,
                              borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.16)',
                            }}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-bold truncate">{item.label}</div>
                            <div
                              className="text-xs leading-snug line-clamp-2"
                              style={{ color: 'var(--nashira-text-muted)' }}
                            >
                              {item.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}

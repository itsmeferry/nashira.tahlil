import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  BookOpenCheck,
  BookText,
  ChevronRight,
  Compass,
  MessageCircleHeart,
  Music4,
  Search,
  X,
} from 'lucide-react';
import type { AppLanguageCode } from '../data/languages';
import { DOA_NU_ITEMS } from '../data/doaNuData';
import { PANDUAN_SHOLAT_ITEMS } from '../data/panduanSholatData';
import { BUILTIN_SHALAWAT_LIST } from '../data/shalawatData';
import { WIRID_NU_ENTRIES } from '../data/wiridNuData';
import { SURAH_AYAH_COUNTS_114 } from '../services/recitationPlayer';
import { ALL_APPROVED_MENUS } from './SemuaMenuModal';
import type { PrimaryNavId } from './shell/navigationConfig';

// Offline 114-surah compact catalog `[namaLatin, arti]` indexed 1..114
const SURAH_NAMES_114: ReadonlyArray<readonly [string, string]> = [
  ['Al-Fatihah', 'Pembukaan'],
  ['Al-Baqarah', 'Sapi Betina'],
  ['Ali Imran', 'Keluarga Imran'],
  ['An-Nisa', 'Wanita'],
  ["Al-Ma'idah", 'Hidangan'],
  ["Al-An'am", 'Binatang Ternak'],
  ["Al-A'raf", 'Tempat Tertinggi'],
  ['Al-Anfal', 'Rampasan Perang'],
  ['At-Taubah', 'Pengampunan'],
  ['Yunus', 'Nabi Yunus'],
  ['Hud', 'Nabi Hud'],
  ['Yusuf', 'Nabi Yusuf'],
  ["Ar-Ra'd", 'Guruh'],
  ['Ibrahim', 'Nabi Ibrahim'],
  ['Al-Hijr', 'Gunung Al-Hijr'],
  ['An-Nahl', 'Lebah'],
  ["Al-Isra'", 'Memperjalankan Malam Hari'],
  ['Al-Kahfi', 'Penghuni Gua'],
  ['Maryam', 'Maryam'],
  ['Taha', 'Taha'],
  ["Al-Anbiya'", 'Para Nabi'],
  ['Al-Hajj', 'Haji'],
  ["Al-Mu'minun", 'Orang-orang Mukmin'],
  ['An-Nur', 'Cahaya'],
  ['Al-Furqan', 'Pembeda'],
  ["Asy-Syu'ara'", 'Para Penyair'],
  ['An-Naml', 'Semut'],
  ['Al-Qasas', 'Kisah-kisah'],
  ["Al-'Ankabut", 'Laba-laba'],
  ['Ar-Rum', 'Bangsa Romawi'],
  ['Luqman', 'Luqman'],
  ['As-Sajdah', 'Sajdah'],
  ['Al-Ahzab', 'Golongan Bersekutu'],
  ["Saba'", 'Kaum Saba'],
  ['Fatir', 'Pencipta'],
  ['Yasin', 'Ya Sin'],
  ['As-Saffat', 'Barisan'],
  ['Sad', 'Sad'],
  ['Az-Zumar', 'Rombongan'],
  ['Ghafir', 'Yang Mengampuni'],
  ['Fussilat', 'Yang Dijelaskan'],
  ['Asy-Syura', 'Musyawarah'],
  ['Az-Zukhruf', 'Perhiasan'],
  ['Ad-Dukhan', 'Kabut'],
  ['Al-Jasiyah', 'Yang Berlutut'],
  ['Al-Ahqaf', 'Bukit Pasir'],
  ['Muhammad', 'Nabi Muhammad'],
  ['Al-Fath', 'Kemenangan'],
  ['Al-Hujurat', 'Kamar-kamar'],
  ['Qaf', 'Qaf'],
  ['Az-Zariyat', 'Angin yang Menerbangkan'],
  ['At-Tur', 'Bukit'],
  ['An-Najm', 'Bintang'],
  ['Al-Qamar', 'Bulan'],
  ['Ar-Rahman', 'Yang Maha Pengasih'],
  ["Al-Waqi'ah", 'Hari Kiamat'],
  ['Al-Hadid', 'Besi'],
  ['Al-Mujadilah', 'Wanita yang Menggugat'],
  ['Al-Hasyr', 'Pengusiran'],
  ['Al-Mumtahanah', 'Wanita yang Diuji'],
  ['As-Saff', 'Barisan'],
  ["Al-Jumu'ah", 'Hari Jumat'],
  ['Al-Munafiqun', 'Orang Munafik'],
  ['At-Taghabun', 'Pengungkapan Kesalahan'],
  ['At-Talaq', 'Talak'],
  ['At-Tahrim', 'Pengharaman'],
  ['Al-Mulk', 'Kerajaan'],
  ['Al-Qalam', 'Pena'],
  ['Al-Haqqah', 'Hari Kiamat'],
  ["Al-Ma'arij", 'Tempat Naik'],
  ['Nuh', 'Nabi Nuh'],
  ['Al-Jinn', 'Jin'],
  ['Al-Muzzammil', 'Orang Berselimut'],
  ['Al-Muddassir', 'Orang Berkemul'],
  ['Al-Qiyamah', 'Hari Kiamat'],
  ['Al-Insan', 'Manusia'],
  ['Al-Mursalat', 'Malaikat yang Diutus'],
  ["An-Naba'", 'Berita Besar'],
  ["An-Nazi'at", 'Malaikat Pencabut'],
  ['Abasa', 'Bermuka Masam'],
  ['At-Takwir', 'Menggulung'],
  ['Al-Infitar', 'Terbelah'],
  ['Al-Mutaffifin', 'Orang Curang'],
  ['Al-Insyiqaq', 'Terbelah'],
  ['Al-Buruj', 'Gugusan Bintang'],
  ['At-Tariq', 'Yang Datang Malam Hari'],
  ["Al-A'la", 'Yang Paling Tinggi'],
  ['Al-Ghasyiyah', 'Hari Pembalasan'],
  ['Al-Fajr', 'Fajar'],
  ['Al-Balad', 'Negeri'],
  ['Asy-Syams', 'Matahari'],
  ['Al-Lail', 'Malam'],
  ['Ad-Duha', 'Waktu Duha'],
  ['Al-Insyirah', 'Melapangkan'],
  ['At-Tin', 'Buah Tin'],
  ["Al-'Alaq", 'Segumpal Darah'],
  ['Al-Qadr', 'Kemuliaan'],
  ['Al-Bayyinah', 'Bukti Nyata'],
  ['Az-Zalzalah', 'Kegoncangan'],
  ["Al-'Adiyat", 'Kuda Perang'],
  ["Al-Qari'ah", 'Hari Kiamat'],
  ['At-Takasur', 'Bermegah-megahan'],
  ["Al-'Asr", 'Masa'],
  ['Al-Humazah', 'Pengumpat'],
  ['Al-Fil', 'Gajah'],
  ['Quraisy', 'Suku Quraisy'],
  ["Al-Ma'un", 'Barang Berguna'],
  ['Al-Kausar', 'Nikmat Berlimpah'],
  ['Al-Kafirun', 'Orang Kafir'],
  ['An-Nasr', 'Pertolongan'],
  ['Al-Lahab', 'Gejolak Api'],
  ['Al-Ikhlas', 'Ikhlas'],
  ['Al-Falaq', 'Waktu Subuh'],
  ['An-Nas', 'Manusia'],
];

type SearchGroupFilter = 'semua' | 'quran' | 'doa' | 'wirid' | 'shalawat' | 'sholat' | 'menu';

export interface GlobalSearchHit {
  id: string;
  group: Exclude<SearchGroupFilter, 'semua'>;
  groupLabel: string;
  title: string;
  subtitle: string;
  route: PrimaryNavId;
  contextLabel?: string;
}

function normalizeSearchText(v: string): string {
  return v.toLowerCase().replace(/['`’\-]/g, '');
}

export function parseSurahAyahJump(rawQuery: string): GlobalSearchHit | null {
  const match = rawQuery.trim().match(/^([a-zA-Z'\-\s]+|\d{1,3})\s*[:./]\s*(\d{1,3})$/);
  if (!match) return null;
  const targetLeft = match[1].trim();
  const ayahNo = Number(match[2]);
  if (!Number.isFinite(ayahNo) || ayahNo < 1) return null;

  let surahNum: number | null = null;
  if (/^\d+$/.test(targetLeft)) {
    const num = Number(targetLeft);
    if (num >= 1 && num <= 114) surahNum = num;
  } else {
    const normLeft = normalizeSearchText(targetLeft);
    const idx = SURAH_NAMES_114.findIndex(([name]) =>
      normalizeSearchText(name).includes(normLeft)
    );
    if (idx >= 0) surahNum = idx + 1;
  }

  if (!surahNum) return null;
  const maxAyat = SURAH_AYAH_COUNTS_114[surahNum - 1] ?? 1;
  const clampedAyah = Math.min(ayahNo, maxAyat);
  const [latinName, meaning] = SURAH_NAMES_114[surahNum - 1];

  return {
    id: `jump-${surahNum}-${clampedAyah}`,
    group: 'quran',
    groupLabel: 'Lompat Ayat',
    title: `QS. ${latinName} (${surahNum}) : Ayat ${clampedAyah}`,
    subtitle: `${meaning} · ${maxAyat} ayat`,
    route: 'bacaan',
    contextLabel: `Quran:${surahNum}:${clampedAyah}`,
  };
}

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: PrimaryNavId, contextLabel?: string) => void;
  language?: AppLanguageCode;
}

export function GlobalSearchModal({
  open,
  onClose,
  onNavigate,
  language = 'ID',
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchGroupFilter>('semua');

  useEffect(() => {
    if (!open) {
      setQuery('');
      setFilter('semua');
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

  const results = useMemo<GlobalSearchHit[]>(() => {
    const q = query.trim();
    if (!q) {
      // Quick suggestions when query is empty
      const defaults: GlobalSearchHit[] = [
        {
          id: 'quick-yasin',
          group: 'quran',
          groupLabel: "Al-Qur'an",
          title: 'QS. Yasin (36)',
          subtitle: 'Ya Sin · 83 ayat',
          route: 'bacaan',
          contextLabel: 'Quran:36',
        },
        {
          id: 'quick-2-255',
          group: 'quran',
          groupLabel: 'Lompat Ayat',
          title: 'QS. Al-Baqarah (2) : Ayat 255',
          subtitle: 'Ayat Kursi · 286 ayat',
          route: 'bacaan',
          contextLabel: 'Quran:2:255',
        },
        {
          id: 'quick-tahlil',
          group: 'menu',
          groupLabel: 'Menu',
          title: 'Tahlil Lengkap',
          subtitle: 'Susunan bacaan tahlil & kirim doa ahli kubur',
          route: 'bacaan',
          contextLabel: 'Tahlil',
        },
        {
          id: 'quick-panduan-subuh',
          group: 'sholat',
          groupLabel: 'Panduan Sholat',
          title: 'Sholat Subuh (Fardhu Ain)',
          subtitle: '2 Rakaat · Sendiri, Imam & Makmum',
          route: 'ibadah',
          contextLabel: 'PanduanSholat:wajib-subuh',
        },
        {
          id: 'quick-ratib',
          group: 'wirid',
          groupLabel: 'Wirid',
          title: 'Ratib al-Haddad',
          subtitle: 'Habib Abdullah bin Alawi al-Haddad',
          route: 'bacaan',
          contextLabel: 'Wirid:ratib:wrd_ratib_haddad',
        },
      ];
      return filter === 'semua' ? defaults : defaults.filter((d) => d.group === filter);
    }

    const qLower = q.toLowerCase();
    const qNorm = normalizeSearchText(q);
    const hits: GlobalSearchHit[] = [];

    const jumpHit = parseSurahAyahJump(q);
    if (jumpHit && (filter === 'semua' || filter === 'quran')) {
      hits.push(jumpHit);
    }

    if (filter === 'semua' || filter === 'quran') {
      for (let i = 0; i < SURAH_NAMES_114.length; i++) {
        const nomor = i + 1;
        const [nama, arti] = SURAH_NAMES_114[i];
        const ayahs = SURAH_AYAH_COUNTS_114[i] ?? 0;
        if (
          normalizeSearchText(nama).includes(qNorm) ||
          arti.toLowerCase().includes(qLower) ||
          String(nomor) === qLower
        ) {
          hits.push({
            id: `surah-${nomor}`,
            group: 'quran',
            groupLabel: "Al-Qur'an",
            title: `${nomor}. ${nama}`,
            subtitle: `${arti} · ${ayahs} ayat`,
            route: 'bacaan',
            contextLabel: `Quran:${nomor}`,
          });
        }
        if (hits.length >= 25) break;
      }
    }

    if (filter === 'semua' || filter === 'sholat') {
      for (const sholat of PANDUAN_SHOLAT_ITEMS) {
        if (
          sholat.title.toLowerCase().includes(qLower) ||
          sholat.hukumLabel.toLowerCase().includes(qLower) ||
          sholat.waktuLabel.toLowerCase().includes(qLower)
        ) {
          hits.push({
            id: `sholat-${sholat.id}`,
            group: 'sholat',
            groupLabel: 'Panduan Sholat',
            title: sholat.title,
            subtitle: `${sholat.hukumLabel} · ${sholat.rakaatLabel}`,
            route: 'ibadah',
            contextLabel: `PanduanSholat:${sholat.id}`,
          });
        }
        if (hits.length >= 38) break;
      }
    }

    if (filter === 'semua' || filter === 'doa') {
      for (const doa of DOA_NU_ITEMS) {
        if (
          doa.title.toLowerCase().includes(qLower) ||
          doa.categoryLabel.toLowerCase().includes(qLower) ||
          doa.translation.toLowerCase().includes(qLower) ||
          doa.latin.toLowerCase().includes(qLower)
        ) {
          hits.push({
            id: `doa-${doa.id}`,
            group: 'doa',
            groupLabel: 'Doa Harian',
            title: doa.title,
            subtitle: `${doa.categoryLabel} · ${doa.translation}`,
            route: 'bacaan',
            contextLabel: `Doa:${doa.categoryId}:${doa.id}`,
          });
        }
        if (hits.length >= 52) break;
      }
    }

    if (filter === 'semua' || filter === 'wirid') {
      for (const wirid of WIRID_NU_ENTRIES) {
        if (
          wirid.title.toLowerCase().includes(qLower) ||
          wirid.categoryLabel.toLowerCase().includes(qLower) ||
          wirid.composerOrSource.toLowerCase().includes(qLower)
        ) {
          hits.push({
            id: `wirid-${wirid.id}`,
            group: 'wirid',
            groupLabel: 'Wirid',
            title: wirid.title,
            subtitle: `${wirid.categoryLabel} · ${wirid.composerOrSource}`,
            route: 'bacaan',
            contextLabel: `Wirid:${wirid.categoryId}:${wirid.id}`,
          });
        }
        if (hits.length >= 64) break;
      }
    }

    if (filter === 'semua' || filter === 'shalawat') {
      for (const shl of BUILTIN_SHALAWAT_LIST) {
        if (
          shl.title.toLowerCase().includes(qLower) ||
          shl.altName.toLowerCase().includes(qLower) ||
          shl.virtueSummary.toLowerCase().includes(qLower)
        ) {
          hits.push({
            id: `shalawat-${shl.id}`,
            group: 'shalawat',
            groupLabel: 'Shalawat',
            title: shl.title,
            subtitle: `${shl.altName} · ${shl.recommendedCount}`,
            route: 'bacaan',
            contextLabel: `Shalawat:${shl.id}`,
          });
        }
        if (hits.length >= 76) break;
      }
    }

    if (filter === 'semua' || filter === 'menu') {
      for (const menu of ALL_APPROVED_MENUS) {
        if (
          menu.label.toLowerCase().includes(qLower) ||
          menu.subtitle.toLowerCase().includes(qLower)
        ) {
          hits.push({
            id: `menu-${menu.id}`,
            group: 'menu',
            groupLabel: 'Menu Fitur',
            title: menu.label,
            subtitle: menu.subtitle,
            route: menu.route,
            contextLabel: menu.contextLabel,
          });
        }
      }
    }

    return hits.slice(0, 40);
  }, [filter, query]);

  if (!open) return null;

  const filterChips: ReadonlyArray<{ id: SearchGroupFilter; label: string }> = [
    { id: 'semua', label: 'Semua' },
    { id: 'quran', label: "Qur'an" },
    { id: 'doa', label: 'Doa' },
    { id: 'wirid', label: 'Wirid' },
    { id: 'shalawat', label: 'Shalawat' },
    { id: 'sholat', label: 'Panduan Sholat' },
    { id: 'menu', label: 'Menu' },
  ];

  const getGroupIcon = (grp: GlobalSearchHit['group']) => {
    switch (grp) {
      case 'quran':
        return BookOpen;
      case 'doa':
        return MessageCircleHeart;
      case 'wirid':
        return BookText;
      case 'shalawat':
        return Music4;
      case 'sholat':
        return BookOpenCheck;
      case 'menu':
      default:
        return Compass;
    }
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'EN' ? 'Global Search' : 'Pencarian Global NASHIRA'}
      className="fixed inset-0 z-[72] flex items-end sm:items-center justify-center sm:p-4 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(0,0,0,0.58)' }}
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
              {language === 'EN' ? 'Global Search' : 'Pencarian Global Satu Pintu'}
            </h2>
            <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              Cari surah (atau 36:58), doa, wirid, shalawat, panduan sholat &amp; semua menu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian global"
            className="min-h-[44px] min-w-[44px] rounded-full border flex items-center justify-center cursor-pointer nashira-tap shrink-0"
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
          className="px-4 sm:px-5 py-3 border-b space-y-2.5 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ketik 36:58, Al-Mulk, Doa Selamat, Ratib, atau Qiblat..."
              aria-label="Kata kunci pencarian global"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {filterChips.map((chip) => {
              const active = filter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setFilter(chip.id)}
                  className="nashira-tap min-h-[32px] px-3 rounded-full border text-[11px] font-semibold cursor-pointer shrink-0 transition-colors"
                  style={{
                    backgroundColor: active
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface)',
                    borderColor: active
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-outline)',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-2 overflow-y-auto flex-1 pb-safe">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
              Tidak ditemukan hasil untuk “{query}”. Coba format <strong style={{ color: 'var(--nashira-text)' }}>36:58</strong> atau kata kunci lain.
            </div>
          ) : (
            results.map((hit) => {
              const Icon = getGroupIcon(hit.group);
              return (
                <button
                  key={hit.id}
                  type="button"
                  onClick={() => {
                    onNavigate(hit.route, hit.contextLabel);
                    onClose();
                  }}
                  className="nashira-tap w-full rounded-2xl border p-3 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--nashira-surface-container-low)] transition-colors"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--nashira-primary-container)',
                        color: 'var(--nashira-on-primary-container)',
                      }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-bold truncate">{hit.title}</span>
                        <span
                          className="text-[10px] font-bold uppercase tracking-wider shrink-0"
                          style={{ color: 'var(--nashira-primary)' }}
                        >
                          {hit.groupLabel}
                        </span>
                      </div>
                      <p
                        className="text-xs truncate mt-0.5"
                        style={{ color: 'var(--nashira-text-muted)' }}
                      >
                        {hit.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}

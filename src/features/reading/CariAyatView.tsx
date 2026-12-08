import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  loadQuranSurahList,
  searchQuranVersesOnlineOrCached,
  type QuranSurahSummary,
  type QuranVerseSearchHit,
} from '../../services/onlineContentService';
import { DZIKIR_ENTRIES } from '../../data/dzikirData';
import { MAULID_KITABS, QASIDAH_COLLECTION } from '../../data/maulidData';
import { Android17ProgressBar } from '../../components/Android17Controls';

interface CariAyatViewProps {
  onOpenQuranAyah: (surahNumber: number, ayahNumber?: number) => void;
  onOpenJuz?: (juzNumber: number) => void;
  onOpenMaulidBook?: (bookId: string) => void;
  onOpenDzikirTab?: () => void;
  onBack: () => void;
}

const QUICK_CHIPS = [
  { label: 'Yasin', action: 'surah', surah: 36 },
  { label: "Al-Waqi'ah", action: 'surah', surah: 56 },
  { label: 'Al-Mulk', action: 'surah', surah: 67 },
  { label: 'Al-Kahfi', action: 'surah', surah: 18 },
  { label: 'Ar-Rahman', action: 'surah', surah: 55 },
  { label: 'Ayat Kursi', action: 'query', query: '2:255' },
  { label: 'Juz Amma', action: 'juz', juz: 30 },
] as const;

interface SecondaryHit {
  id: string;
  kind: 'doa' | 'maulid';
  title: string;
  snippet: string;
  targetId?: string;
}

export function CariAyatView({
  onOpenQuranAyah,
  onOpenJuz,
  onOpenMaulidBook,
  onOpenDzikirTab,
  onBack,
}: CariAyatViewProps) {
  const [query, setQuery] = useState('');
  const [surahs, setSurahs] = useState<QuranSurahSummary[]>([]);
  const [surahFilter, setSurahFilter] = useState<number | 'all'>('all');
  const [searching, setSearching] = useState(false);
  const [quranHits, setQuranHits] = useState<QuranVerseSearchHit[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    void loadQuranSurahList()
      .then((res) => setSurahs(res.items))
      .catch(() => {});
  }, []);

  const runSearch = async (rawQuery: string, filter: number | 'all' = surahFilter) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      setQuranHits([]);
      setHasSearched(false);
      return;
    }
    setSearching(true);
    setHasSearched(true);
    try {
      const hits = await searchQuranVersesOnlineOrCached(trimmed, filter);
      setQuranHits(hits);
    } finally {
      setSearching(false);
    }
  };

  // Matching Surah names locally too
  const matchingSurahNames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return surahs
      .filter(
        (s) =>
          s.namaLatin.toLowerCase().includes(q) ||
          s.arti.toLowerCase().includes(q) ||
          String(s.nomor) === q
      )
      .slice(0, 6);
  }, [query, surahs]);

  // Grouped secondary hits: Doa, Wirid & Maulid
  const secondaryHits: SecondaryHit[] = useMemo(() => {
    const q = query.trim();
    if (!q) return [];
    const qLower = q.toLowerCase();
    const out: SecondaryHit[] = [];

    for (const d of DZIKIR_ENTRIES) {
      if (
        d.title.toLowerCase().includes(qLower) ||
        d.translation.toLowerCase().includes(qLower) ||
        d.arabic.includes(q)
      ) {
        out.push({
          id: `sec_doa_${d.id}`,
          kind: 'doa',
          title: d.title,
          snippet: d.translation,
        });
        if (out.length >= 8) break;
      }
    }

    for (const k of MAULID_KITABS) {
      for (const sec of k.sections) {
        if (
          sec.title.toLowerCase().includes(qLower) ||
          sec.translation.toLowerCase().includes(qLower) ||
          sec.arabic.includes(q)
        ) {
          out.push({
            id: `sec_maulid_${sec.id}`,
            kind: 'maulid',
            title: `${k.title} · ${sec.title}`,
            snippet: sec.translation,
            targetId: k.id,
          });
          if (out.length >= 14) break;
        }
      }
      if (out.length >= 14) break;
    }

    for (const qas of QASIDAH_COLLECTION) {
      if (qas.title.toLowerCase().includes(qLower) || qas.summary.toLowerCase().includes(qLower)) {
        out.push({
          id: `sec_qas_${qas.id}`,
          kind: 'maulid',
          title: qas.title,
          snippet: qas.summary,
          targetId: qas.linkedBookId ?? qas.id,
        });
      }
    }

    return out.slice(0, 14);
  }, [query]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Cari Ayat Al-Qur’an</h1>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          Cari berdasarkan nama atau nomor surah, format surah:ayat (misal 2:124), terjemahan Indonesia, maupun teks Arab.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(query, surahFilter);
        }}
        className="space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-8 relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nama/nomor surah, 2:124, kata Arab/Indonesia..."
              aria-label="Cari ayat Al-Qur'an"
              className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          <select
            value={String(surahFilter)}
            onChange={(e) => {
              const next = e.target.value === 'all' ? 'all' : Number(e.target.value);
              setSurahFilter(next);
              if (query.trim()) void runSearch(query, next);
            }}
            aria-label="Filter Surah pencarian ayat"
            className="sm:col-span-4 min-h-[46px] px-3.5 rounded-2xl border text-sm font-medium cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <option value="all">Semua 114 Surah</option>
            {surahs.map((s) => (
              <option key={s.nomor} value={s.nomor}>
                {s.nomor}. {s.namaLatin}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="nashira-tap min-h-[42px] px-5 rounded-full text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary)',
          }}
        >
          <Search className="w-3.5 h-3.5" />
          <span>Cari Ayat &amp; Bacaan</span>
        </button>
      </form>

      {/* Quick Chips */}
      <div className="space-y-1.5">
        <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
          Pintasan Pencarian Populer
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => {
                if (chip.action === 'surah') {
                  onOpenQuranAyah(chip.surah);
                } else if (chip.action === 'juz') {
                  if (onOpenJuz) onOpenJuz(chip.juz);
                  else onOpenQuranAyah(78);
                } else {
                  setQuery(chip.query);
                  void runSearch(chip.query, 'all');
                }
              }}
              className="nashira-tap min-h-[36px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {searching && (
        <div className="rounded-3xl border p-5 space-y-2.5" style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}>
          <div className="text-xs font-semibold">Menelusuri ayat Al-Qur’an...</div>
          <Android17ProgressBar indeterminate height="md" showEndDot={false} />
        </div>
      )}

      {/* Result Group 1: Al-Qur'an */}
      {(matchingSurahNames.length > 0 || quranHits.length > 0 || (hasSearched && !searching)) && (
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--nashira-primary)' }}>
            <BookOpen className="w-3.5 h-3.5" />
            <span>Al-Qur’an</span>
          </h2>

          {matchingSurahNames.map((s) => (
            <button
              key={`surah_hit_${s.nomor}`}
              type="button"
              onClick={() => onOpenQuranAyah(s.nomor, 1)}
              className="w-full rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div>
                <div className="font-bold text-sm">
                  QS. {s.namaLatin} ({s.nomor})
                </div>
                <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  {s.arti} · {s.jumlahAyat} ayat
                </div>
              </div>
              <span dir="rtl" lang="ar" className="font-arabic text-base font-bold" style={{ color: 'var(--nashira-primary)' }}>
                {s.nama}
              </span>
            </button>
          ))}

          {quranHits.map((hit) => (
            <button
              key={`ayah_hit_${hit.surahNumber}_${hit.ayahNumber}`}
              type="button"
              onClick={() => onOpenQuranAyah(hit.surahNumber, hit.ayahNumber)}
              className="w-full rounded-2xl border p-4 space-y-2 text-left cursor-pointer hover:bg-[var(--nashira-surface-container-low)]"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  QS. {hit.surahNameLatin} ({hit.surahNumber}:{hit.ayahNumber})
                </span>
                <ChevronRight className="w-4 h-4" style={{ color: 'var(--nashira-text-muted)' }} />
              </div>
              <p dir="rtl" lang="ar" className="font-arabic text-lg text-right leading-relaxed">
                {hit.teksArab}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {hit.teksIndonesia}
              </p>
            </button>
          ))}

          {hasSearched && !searching && quranHits.length === 0 && matchingSurahNames.length === 0 && (
            <div className="rounded-2xl border p-4 text-xs" style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
              Belum ada kecocokan ayat pada surah yang tersimpan di cache. Coba masukkan referensi seperti <strong>2:255</strong>, pilih filter surah spesifik, atau buka surah yang ingin ditelusuri sekali saat daring.
            </div>
          )}
        </section>
      )}

      {/* Result Group 2: Doa, Wirid & Maulid */}
      {secondaryHits.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--nashira-primary)' }}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Doa, Wirid &amp; Maulid</span>
          </h2>
          {secondaryHits.map((hit) => (
            <button
              key={hit.id}
              type="button"
              onClick={() => {
                if (hit.kind === 'maulid' && hit.targetId && onOpenMaulidBook) {
                  onOpenMaulidBook(hit.targetId);
                } else if (onOpenDzikirTab) {
                  onOpenDzikirTab();
                }
              }}
              className="w-full rounded-2xl border p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{hit.title}</div>
                <p className="text-xs line-clamp-2" style={{ color: 'var(--nashira-text-muted)' }}>
                  {hit.snippet}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
            </button>
          ))}
        </section>
      )}
    </div>
  );
}

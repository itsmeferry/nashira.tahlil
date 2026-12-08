import { useCallback, useEffect, useMemo, useState } from 'react';
import { Cloud, HardDrive, RefreshCw, Search, WifiOff } from 'lucide-react';
import { Android17ProgressBar } from '../../components/Android17Controls';
import {
  loadAsmaulHusnaCatalog,
  type AsmaulHusnaItem,
  type ContentFetchSource,
} from '../../services/onlineContentService';

interface AsmaulHusnaViewProps {
  onBack: () => void;
}

export function AsmaulHusnaView({ onBack: _onBack }: AsmaulHusnaViewProps) {
  const [items, setItems] = useState<AsmaulHusnaItem[]>([]);
  const [source, setSource] = useState<ContentFetchSource>('online');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const fetchHusna = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await loadAsmaulHusnaCatalog();
      setItems(res.items);
      setSource(res.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat Asmaul Husna.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHusna();
  }, [fetchHusna]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.latin.toLowerCase().includes(q) ||
        item.indo.toLowerCase().includes(q) ||
        String(item.id) === q
    );
  }, [items, query]);

  return (
    <div className="space-y-4">
      {items.length > 0 && (
        <div className="flex justify-end">
          <div className="text-xs font-medium flex items-center gap-1.5" style={{ color: 'var(--nashira-text-muted)' }}>
            {source === 'online' ? (
              <Cloud className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            ) : (
              <HardDrive className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            )}
            <span>MyQuran API · {source === 'online' ? 'Online & Cached' : 'Tersimpan di Perangkat'}</span>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">99 Asmaul Husna</h1>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          Nama-nama indah Allah SWT beserta teks Arab, transliterasi, dan arti Bahasa Indonesia.
        </p>
      </div>

      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--nashira-text-muted)' }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau arti (contoh: Ar-Rahman, Pengasih, 99)..."
          aria-label="Cari Asmaul Husna"
          className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        />
      </div>

      {loading && (
        <div
          className="rounded-3xl border p-6 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="text-sm font-semibold">Memuat 99 Asmaul Husna...</div>
          <Android17ProgressBar indeterminate height="md" showEndDot={false} />
        </div>
      )}

      {error && !loading && (
        <div
          role="alert"
          className="rounded-3xl border p-6 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-2 text-sm font-bold">
            <WifiOff className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
            <span>Asmaul Husna Belum Tersimpan</span>
          </div>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {error}
          </p>
          <button
            type="button"
            onClick={() => {
              void fetchHusna();
            }}
            className="nashira-tap min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba Muat Ulang</span>
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border p-4 flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-start gap-3 min-w-0">
                <span
                  className="w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {item.id}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{item.latin}</div>
                  <div className="text-xs leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                    {item.indo}
                  </div>
                </div>
              </div>
              <div dir="rtl" lang="ar" className="font-arabic text-xl font-bold shrink-0" style={{ color: 'var(--nashira-primary)' }}>
                {item.arab}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Edit3,
  HeartHandshake,
  Plus,
  Trash2,
} from 'lucide-react';

export interface AhliKuburEntry {
  id: string;
  nama: string;
  relasiBin: 'bin' | 'binti';
  namaOrangTua: string;
  catatan: string;
  checked: boolean;
  updatedAt: string;
}

export const AHLI_KUBUR_STORAGE_KEY = 'nashira.ahlikubur.list.v1';

export function formatKhususonNama(entry: Pick<AhliKuburEntry, 'nama' | 'relasiBin' | 'namaOrangTua'>): string {
  const cleanName = entry.nama.trim();
  const cleanParent = entry.namaOrangTua.trim();
  return cleanParent ? `${cleanName} ${entry.relasiBin} ${cleanParent}` : cleanName;
}

export function buildKhususonPrayerText(entries: AhliKuburEntry[]): {
  arabicHeader: string;
  latinText: string;
  namesLine: string;
} {
  const selected = entries.filter((e) => e.checked);
  const target = selected.length > 0 ? selected : entries;
  const formatted = target.map(formatKhususonNama).filter(Boolean);
  const namesLine =
    formatted.length > 0
      ? formatted.join(', ')
      : '[Tambahkan nama ahli kubur keluarga]';

  return {
    arabicHeader: 'خُصُوْصًا إِلٰى أَرْوَاحِ آبَائِنَا وَأُمَّهَاتِنَا وَمَشَايِخِنَا وَجَمِيْعِ أَهْلِ الْقُبُوْرِ:',
    latinText: `Khususon ila ruhi / arwahi: ${namesLine}, syai’un lillahi lahumul-Fatihah...`,
    namesLine,
  };
}

export function loadAhliKuburList(): AhliKuburEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(AHLI_KUBUR_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as AhliKuburEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveAhliKuburList(list: AhliKuburEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AHLI_KUBUR_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('nashira-ahli-kubur-updated'));
  } catch {
    // Ignore storage error
  }
}

interface AhliKuburViewProps {
  onOpenTahlil?: () => void;
}

export function AhliKuburView({ onOpenTahlil }: AhliKuburViewProps) {
  const [entries, setEntries] = useState<AhliKuburEntry[]>(loadAhliKuburList);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [relasiBin, setRelasiBin] = useState<'bin' | 'binti'>('bin');
  const [namaOrangTua, setNamaOrangTua] = useState('');
  const [catatan, setCatatan] = useState('');
  const [copied, setCopied] = useState(false);

  const prayerPreview = useMemo(() => buildKhususonPrayerText(entries), [entries]);

  const resetForm = () => {
    setEditingId(null);
    setNama('');
    setRelasiBin('bin');
    setNamaOrangTua('');
    setCatatan('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    if (!cleanName) return;

    const nowIso = new Date().toISOString();
    const next = editingId
      ? entries.map((item) =>
          item.id === editingId
            ? {
                ...item,
                nama: cleanName,
                relasiBin,
                namaOrangTua: namaOrangTua.trim(),
                catatan: catatan.trim(),
                updatedAt: nowIso,
              }
            : item
        )
      : [
          {
            id: `ak_${Date.now()}`,
            nama: cleanName,
            relasiBin,
            namaOrangTua: namaOrangTua.trim(),
            catatan: catatan.trim(),
            checked: true,
            updatedAt: nowIso,
          },
          ...entries,
        ];

    setEntries(next);
    saveAhliKuburList(next);
    resetForm();
  };

  const handleToggleCheck = (id: string) => {
    const next = entries.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setEntries(next);
    saveAhliKuburList(next);
  };

  const handleStartEdit = (entry: AhliKuburEntry) => {
    setEditingId(entry.id);
    setNama(entry.nama);
    setRelasiBin(entry.relasiBin);
    setNamaOrangTua(entry.namaOrangTua);
    setCatatan(entry.catatan);
  };

  const handleDelete = (id: string) => {
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    saveAhliKuburList(next);
    if (editingId === id) resetForm();
  };

  const handleCopyPrayer = async () => {
    const content = `${prayerPreview.arabicHeader}\n\n${prayerPreview.latinText}`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">
            Daftar Ahli Kubur &amp; Kirim Doa
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            Simpan nama-nama almarhum/almarhumah keluarga (bin/binti) untuk dibaca saat tawassul Tahlil &amp; ziarah kubur.
          </p>
        </div>

        {onOpenTahlil && (
          <button
            type="button"
            onClick={onOpenTahlil}
            className="nashira-tap min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Buka Tahlil</span>
          </button>
        )}
      </div>

      {/* Live Khususon Preview Card */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-2.5"
        style={{
          backgroundColor: 'var(--nashira-primary-container)',
          borderColor: 'var(--nashira-primary)',
          color: 'var(--nashira-on-primary-container)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-4 h-4" />
            <span>Lafadz Tawassul Khususon</span>
          </div>
          <button
            type="button"
            onClick={() => {
              void handleCopyPrayer();
            }}
            className="nashira-tap min-h-[34px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Tersalin' : 'Salin Tawassul'}</span>
          </button>
        </div>

        <div dir="rtl" lang="ar" className="font-arabic text-lg sm:text-xl leading-loose">
          {prayerPreview.arabicHeader}
        </div>
        <p className="text-xs sm:text-sm font-medium leading-relaxed opacity-95">
          {prayerPreview.latinText}
        </p>
      </section>

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="text-sm font-bold">
          {editingId ? 'Ubah Data Ahli Kubur' : 'Tambah Ahli Kubur Baru'}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <label className="sm:col-span-5 space-y-1">
            <span className="text-xs font-semibold block">Nama Almarhum/ah</span>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Hj. Siti Aminah"
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>

          <label className="sm:col-span-2 space-y-1">
            <span className="text-xs font-semibold block">Bin / Binti</span>
            <select
              value={relasiBin}
              onChange={(e) => setRelasiBin(e.target.value === 'binti' ? 'binti' : 'bin')}
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <option value="bin">bin</option>
              <option value="binti">binti</option>
            </select>
          </label>

          <label className="sm:col-span-5 space-y-1">
            <span className="text-xs font-semibold block">Nama Orang Tua</span>
            <input
              type="text"
              value={namaOrangTua}
              onChange={(e) => setNamaOrangTua(e.target.value)}
              placeholder="Contoh: H. Abdullah"
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex-1 min-w-[200px] space-y-1">
            <span className="text-xs font-semibold block">Keterangan / Lokasi Makam (Opsional)</span>
            <input
              type="text"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: Kakek dari Ibu · TPU Karet"
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>

          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[42px] px-4 rounded-full border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Saved List */}
      <section className="space-y-2.5">
        {entries.length === 0 ? (
          <div
            className="rounded-3xl border p-6 text-center space-y-1.5"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="text-sm font-bold">Belum Ada Daftar Ahli Kubur</div>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Tambahkan nama keluarga atau guru tercinta melalui formulir di atas agar tersimpan luring untuk pembacaan Tahlil.
            </p>
          </div>
        ) : (
          entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl border p-3.5 flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: entry.checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <button
                type="button"
                onClick={() => handleToggleCheck(entry.id)}
                className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
              >
                <span
                  className="w-6 h-6 rounded-lg border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: entry.checked
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container)',
                    borderColor: entry.checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: entry.checked ? 'var(--nashira-on-primary)' : 'transparent',
                  }}
                >
                  <Check className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {formatKhususonNama(entry)}
                  </div>
                  {entry.catatan && (
                    <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {entry.catatan}
                    </div>
                  )}
                </div>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStartEdit(entry)}
                  aria-label={`Edit ${entry.nama}`}
                  className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  aria-label={`Hapus ${entry.nama}`}
                  className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

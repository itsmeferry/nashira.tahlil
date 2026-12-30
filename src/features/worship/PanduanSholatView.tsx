import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  HelpCircle,
  Info,
  Search,
  Users,
} from 'lucide-react';
import {
  HUKUM_GLOSSARY,
  HUKUM_SUBCATEGORY_META,
  NIAT_IMPORTANT_NOTES,
  PANDUAN_SHOLAT_ITEMS,
  type HukumGroup,
  type HukumSubCategory,
  type NiatRole,
  type PanduanSholatItem,
} from '../../data/panduanSholatData';

type HukumFilter = 'all' | HukumGroup;

const ORDERED_SUBCATEGORIES: HukumSubCategory[] = [
  'fardhu-ain',
  'wajib-khusus',
  'fardhu-kifayah',
  'sunnah-muakkad',
  'sunnah-ghairu-muakkad',
  'sunnah-lainnya',
];

function PanduanSholatCard({ item }: { item: PanduanSholatItem }) {
  const availableRoles = useMemo(() => {
    const roles: NiatRole[] = [];
    for (const v of item.variants) {
      if (!roles.includes(v.role)) roles.push(v.role);
    }
    return roles;
  }, [item.variants]);

  const [selectedRole, setSelectedRole] = useState<NiatRole>(() => availableRoles[0] ?? 'sendiri');
  const [expandedInfo, setExpandedInfo] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeVariants = useMemo(() => {
    const matching = item.variants.filter((v) => v.role === selectedRole);
    return matching.length > 0 ? matching : item.variants;
  }, [item.variants, selectedRole]);

  const handleCopy = async (variantId: string, arabic: string, latin: string, meaning: string) => {
    const text = `${item.title}\n\n${arabic}\n${latin}\n"${meaning}"`;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedId(variantId);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === variantId ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const roleLabels: Record<NiatRole, string> = {
    sendiri: 'Sendiri',
    imam: 'Imam',
    makmum: 'Makmum',
  };

  return (
    <article
      id={`panduan-sholat-${item.id}`}
      className="rounded-3xl border p-4 sm:p-5 space-y-3.5"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      {/* Header & Unboxed Metadata */}
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-base sm:text-lg font-bold tracking-tight">{item.title}</h4>
          <span
            className="text-xs font-bold tracking-wide"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {item.hukumLabel}
          </span>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
          <span className="font-semibold" style={{ color: 'var(--nashira-text)' }}>
            {item.rakaatLabel}
          </span>
          {' · '}
          <span>{item.waktuLabel}</span>
        </p>

        {item.jamaahNote && (
          <p className="text-[11px] font-medium pt-0.5" style={{ color: 'var(--nashira-primary)' }}>
            {item.jamaahNote}
          </p>
        )}
      </div>

      {/* Role Switcher: Sendiri / Imam / Makmum */}
      {availableRoles.length > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span
            className="text-[11px] font-semibold inline-flex items-center gap-1"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            <Users className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>Posisi Sholat:</span>
          </span>
          <div
            className="inline-flex rounded-full p-1 border gap-1"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            {availableRoles.map((role) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className="nashira-tap min-h-[30px] px-3 rounded-full text-[11px] font-semibold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {roleLabels[role]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Niat Block(s) */}
      <div className="space-y-3">
        {activeVariants.map((variant) => {
          const isCopied = copiedId === variant.id;
          return (
            <div
              key={variant.id}
              className="rounded-2xl border p-3.5 sm:p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  {variant.sectionHeading ?? `Niat Sholat (${variant.roleLabel})`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void handleCopy(variant.id, variant.arabic, variant.latin, variant.meaning);
                  }}
                  className="nashira-tap min-h-[28px] px-2.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isCopied
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface)',
                    borderColor: isCopied ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: isCopied
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text)',
                  }}
                >
                  {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{isCopied ? 'Tersalin' : 'Salin Niat'}</span>
                </button>
              </div>

              <div
                dir="rtl"
                lang="ar"
                className="font-arabic text-right text-xl sm:text-2xl leading-[2.2]"
                style={{ color: 'var(--nashira-text)' }}
              >
                {variant.arabic}
              </div>

              <p
                className="text-xs sm:text-sm italic leading-relaxed border-l-2 pl-2.5"
                style={{
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-text)',
                }}
              >
                {variant.latin}
              </p>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                “{variant.meaning}”
              </p>

              {variant.note && (
                <p
                  className="text-[11px] leading-snug pt-1 border-t"
                  style={{
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  Catatan: {variant.note}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Expandable Explanations */}
      {item.explanations.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setExpandedInfo((prev) => !prev)}
            aria-expanded={expandedInfo}
            className="nashira-tap w-full min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
              <span>Keterangan &amp; Tata Cara</span>
            </span>
            {expandedInfo ? (
              <ChevronUp className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronDown className="w-4 h-4 shrink-0" />
            )}
          </button>

          {expandedInfo && (
            <ul
              className="mt-2.5 space-y-1.5 text-xs leading-relaxed pl-3 border-l-2"
              style={{
                borderColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              {item.explanations.map((line, i) => (
                <li key={i}>• {line}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </article>
  );
}

export function PanduanSholatView({
  initialItemId = null,
}: {
  initialItemId?: string | null;
}) {
  const [filterGroup, setFilterGroup] = useState<HukumFilter>('all');
  const [query, setQuery] = useState('');
  const [glossaryOpen, setGlossaryOpen] = useState(false);

  useEffect(() => {
    if (!initialItemId || typeof document === 'undefined') return;
    setFilterGroup('all');
    setQuery('');
    const t = window.setTimeout(() => {
      document
        .getElementById(`panduan-sholat-${initialItemId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => window.clearTimeout(t);
  }, [initialItemId]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PANDUAN_SHOLAT_ITEMS.filter((item) => {
      if (filterGroup !== 'all' && item.hukumGroup !== filterGroup) return false;
      if (!q) return true;
      const inMeta =
        item.title.toLowerCase().includes(q) ||
        item.hukumLabel.toLowerCase().includes(q) ||
        item.waktuLabel.toLowerCase().includes(q);
      if (inMeta) return true;
      return item.variants.some(
        (v) =>
          v.latin.toLowerCase().includes(q) ||
          v.meaning.toLowerCase().includes(q) ||
          v.arabic.includes(q)
      );
    });
  }, [filterGroup, query]);

  const wajibCount = useMemo(
    () => PANDUAN_SHOLAT_ITEMS.filter((i) => i.hukumGroup === 'wajib').length,
    []
  );
  const sunnahCount = useMemo(
    () => PANDUAN_SHOLAT_ITEMS.filter((i) => i.hukumGroup === 'sunnah').length,
    []
  );

  const renderGroupSection = (group: HukumGroup, heading: string, subtitle: string) => {
    const groupItems = filteredItems.filter((i) => i.hukumGroup === group);
    if (groupItems.length === 0) return null;

    const subCats = ORDERED_SUBCATEGORIES.filter(
      (sc) =>
        HUKUM_SUBCATEGORY_META[sc].group === group &&
        groupItems.some((item) => item.hukumSubCategory === sc)
    );

    return (
      <section aria-labelledby={`panduan-group-${group}`} className="space-y-4">
        <div
          className="rounded-3xl border p-4 sm:px-5 flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor:
              group === 'wajib'
                ? 'rgb(calc(var(--nashira-primary-container-r)*0.32 + var(--nashira-surface-r)*0.68), calc(var(--nashira-primary-container-g)*0.32 + var(--nashira-surface-g)*0.68), calc(var(--nashira-primary-container-b)*0.32 + var(--nashira-surface-b)*0.68))'
                : 'rgb(calc(var(--nashira-secondary-container-r)*0.34 + var(--nashira-surface-r)*0.66), calc(var(--nashira-secondary-container-g)*0.34 + var(--nashira-surface-g)*0.66), calc(var(--nashira-secondary-container-b)*0.34 + var(--nashira-surface-b)*0.66))',
            borderColor: 'var(--nashira-primary)',
          }}
        >
          <div className="space-y-0.5">
            <h3 id={`panduan-group-${group}`} className="text-base sm:text-lg font-bold tracking-tight">
              {heading}
            </h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {subtitle}
            </p>
          </div>
          <span
            className="text-xs font-bold tabular-nums shrink-0"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {groupItems.length} Sholat
          </span>
        </div>

        <div className="space-y-5">
          {subCats.map((sc) => {
            const meta = HUKUM_SUBCATEGORY_META[sc];
            const items = groupItems.filter((item) => item.hukumSubCategory === sc);
            return (
              <div key={sc} className="space-y-2.5">
                <div className="px-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                      {meta.title} · {meta.badge}
                    </h4>
                    <span className="text-[11px] font-semibold tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                      {items.length} jenis
                    </span>
                  </div>
                  <p className="text-xs leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                    {meta.description}
                  </p>
                </div>

                <div className="space-y-3">
                  {items.map((item) => (
                    <PanduanSholatCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <BookOpenCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              Kumpulan lengkap niat sholat Wajib &amp; Sunnah (Mazhab Syafi’i) lengkap pilihan posisi{' '}
              <strong style={{ color: 'var(--nashira-text)' }}>Sendiri</strong>,{' '}
              <strong style={{ color: 'var(--nashira-text)' }}>Imam</strong>, dan{' '}
              <strong style={{ color: 'var(--nashira-text)' }}>Makmum</strong>.
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--nashira-text-muted)' }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari sholat, lafaz latin, atau hukum (Fardhu, Rawatib, Tahajud...)"
            aria-label="Cari panduan sholat"
            className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border text-sm outline-none"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          />
        </div>

        {/* Hukum Filter Tabs */}
        <div
          className="grid grid-cols-3 rounded-full p-1 border gap-1"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {(
            [
              { id: 'all', label: `Semua (${wajibCount + sunnahCount})` },
              { id: 'wajib', label: `Sholat Wajib (${wajibCount})` },
              { id: 'sunnah', label: `Sholat Sunnah (${sunnahCount})` },
            ] as const
          ).map((tab) => {
            const active = filterGroup === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterGroup(tab.id)}
                className="nashira-tap min-h-[36px] px-2 py-1 rounded-full text-[11px] sm:text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filtered Empty State */}
      {filteredItems.length === 0 ? (
        <div
          className="rounded-3xl border p-6 text-center text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text-muted)',
          }}
        >
          Tidak ditemukan sholat yang cocok dengan kata kunci “{query}”.
        </div>
      ) : (
        <div className="space-y-6">
          {(filterGroup === 'all' || filterGroup === 'wajib') &&
            renderGroupSection(
              'wajib',
              'Bagian I · Sholat Wajib',
              'Fardhu Ain (5 Waktu, Jumat, Qadha), Wajib karena Nazar, dan Fardhu Kifayah (Jenazah).'
            )}

          {(filterGroup === 'all' || filterGroup === 'sunnah') &&
            renderGroupSection(
              'sunnah',
              'Bagian II · Sholat Sunnah',
              'Dipisahkan rapi antara Sunnah Muakkad, Rawatib Ghairu Muakkad, serta Sunnah Harian & Sebab Khusus.'
            )}
        </div>
      )}

      {/* Glossary of Hukum & Important Execution Notes */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <button
          type="button"
          onClick={() => setGlossaryOpen((prev) => !prev)}
          aria-expanded={glossaryOpen}
          className="nashira-tap w-full flex items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <HelpCircle className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <div>
              <div className="text-sm font-bold">Pengertian Kategori Hukum &amp; Catatan Niat</div>
              <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                Ringkasan istilah fikih (Ada’an, Qadha’an, Qabliyah, Ba’diyah, Imam &amp; Makmum)
              </div>
            </div>
          </div>
          {glossaryOpen ? (
            <ChevronUp className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0" />
          )}
        </button>

        {glossaryOpen && (
          <div className="space-y-4 pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {HUKUM_GLOSSARY.map((g) => (
                <div
                  key={g.id}
                  className="rounded-2xl border p-3 space-y-1"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    {g.title}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {g.summary}
                  </p>
                </div>
              ))}
            </div>

            <div
              className="rounded-2xl border p-3.5 space-y-1.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="text-xs font-bold">8 Catatan Penting Tentang Niat &amp; Pelaksanaan</div>
              <ol className="space-y-1 text-xs leading-relaxed list-decimal pl-4" style={{ color: 'var(--nashira-text-muted)' }}>
                {NIAT_IMPORTANT_NOTES.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  HandHeart,
  Search,
} from 'lucide-react';
import {
  TUTORIAL_ARTICLES,
  TUTORIAL_CATEGORIES,
  type TutorialCategoryId,
} from '../../data/tutorialIbadahData';

const CHECKLIST_STORAGE_KEY = 'nashira.tutorial.checklist.v1';

function loadCheckedSteps(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

interface TutorialIbadahViewProps {
  onOpenZakatCalculator: () => void;
  onOpenDoaCategory: (categoryId: string) => void;
}

export function TutorialIbadahView({
  onOpenZakatCalculator,
  onOpenDoaCategory,
}: TutorialIbadahViewProps) {
  const [category, setCategory] = useState<'all' | TutorialCategoryId>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string>(TUTORIAL_ARTICLES[0].id);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(loadCheckedSteps);

  const toggleStepDone = (key: string) => {
    setCheckedMap((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore quota error
        }
      }
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TUTORIAL_ARTICLES.filter((art) => {
      if (category !== 'all' && art.category !== category) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.summary.toLowerCase().includes(q) ||
        art.steps.some(
          (s) =>
            s.heading.toLowerCase().includes(q) || s.detail.toLowerCase().includes(q)
        )
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        Panduan langkah demi langkah Bersuci, Shalat, Puasa, Tata Cara Pengurusan Kematian, hingga ringkasan Zakat.
      </p>

      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--nashira-text-muted)' }}
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari panduan (wudhu, tayamum, jenazah, talqin, tahajud)..."
          aria-label="Cari tutorial ibadah"
          className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl border text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        />
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className="min-h-[36px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: category === 'all' ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
            borderColor: category === 'all' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
            color: category === 'all' ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
          }}
        >
          Semua
        </button>
        {TUTORIAL_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className="min-h-[36px] px-3.5 rounded-full border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
                borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Articles Accordion + Step Checklists */}
      <div className="space-y-3">
        {filtered.map((art) => {
          const isOpen = expandedId === art.id;
          const completedSteps = art.steps.filter(
            (s) => checkedMap[`${art.id}_${s.number}`]
          ).length;

          return (
            <article
              key={art.id}
              className="rounded-3xl border overflow-hidden"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: isOpen ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <button
                type="button"
                onClick={() => setExpandedId((cur) => (cur === art.id ? '' : art.id))}
                className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                    <span>{art.categoryLabel}</span>
                    <span>·</span>
                    <span className="tabular-nums">
                      {completedSteps}/{art.steps.length} dipahami
                    </span>
                  </div>
                  <h3 className="font-bold text-sm sm:text-base">{art.title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {art.summary}
                  </p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                ) : (
                  <ChevronDown className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                )}
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 pt-2 border-t space-y-3" style={{ borderColor: 'var(--nashira-outline)' }}>
                  <div className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                    Rujukan Fiqih: {art.madzhabBasis}
                  </div>

                  <div className="space-y-2.5">
                    {art.steps.map((step) => {
                      const key = `${art.id}_${step.number}`;
                      const checked = Boolean(checkedMap[key]);
                      return (
                        <div
                          key={key}
                          className="rounded-2xl border p-3.5 space-y-2"
                          style={{
                            backgroundColor: checked
                              ? 'rgb(calc(var(--nashira-primary-container-r)*0.3 + var(--nashira-surface-r)*0.7), calc(var(--nashira-primary-container-g)*0.3 + var(--nashira-surface-g)*0.7), calc(var(--nashira-primary-container-b)*0.3 + var(--nashira-surface-b)*0.7))'
                              : 'var(--nashira-surface-container-low)',
                            borderColor: checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                          }}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <span
                                className="w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5"
                                style={{
                                  backgroundColor: 'var(--nashira-primary)',
                                  color: 'var(--nashira-on-primary)',
                                }}
                              >
                                {step.number}
                              </span>
                              <div className="text-xs sm:text-sm font-bold">{step.heading}</div>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleStepDone(key)}
                              aria-label={`Tandai langkah ${step.number} sudah dipahami`}
                              className="min-h-[34px] px-2.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                              style={{
                                borderColor: 'var(--nashira-outline)',
                                color: checked ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)',
                              }}
                            >
                              {checked ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                              <span>{checked ? 'Paham' : 'Tandai'}</span>
                            </button>
                          </div>

                          <p className="text-xs leading-relaxed pl-8" style={{ color: 'var(--nashira-text-muted)' }}>
                            {step.detail}
                          </p>

                          {step.arabic && (
                            <p dir="rtl" lang="ar" className="font-arabic text-right text-lg leading-[2] pl-8">
                              {step.arabic}
                            </p>
                          )}
                          {step.latin && (
                            <p className="text-xs italic font-medium pl-8" style={{ color: 'var(--nashira-primary)' }}>
                              {step.latin}
                            </p>
                          )}
                          {step.translation && (
                            <p className="text-xs pl-8" style={{ color: 'var(--nashira-text-muted)' }}>
                              “{step.translation}”
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Cross-links */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {art.category === 'zakat' && (
                      <button
                        type="button"
                        onClick={onOpenZakatCalculator}
                        className="nashira-tap min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--nashira-primary)',
                          color: 'var(--nashira-on-primary)',
                        }}
                      >
                        <Calculator className="w-3.5 h-3.5" />
                        <span>Buka Kalkulator Zakat (8 Jenis)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {art.relatedDoaCategoryId && (
                      <button
                        type="button"
                        onClick={() => onOpenDoaCategory(art.relatedDoaCategoryId!)}
                        className="nashira-tap min-h-[40px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--nashira-primary-container)',
                          borderColor: 'var(--nashira-primary)',
                          color: 'var(--nashira-on-primary-container)',
                        }}
                      >
                        <HandHeart className="w-3.5 h-3.5" />
                        <span>Lihat Doa Terkait</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

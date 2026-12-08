import type { PrimaryNavItem } from './navigationConfig';

export interface NeutralPagePlaceholderProps {
  item: PrimaryNavItem;
  contextNote?: string | null;
}

/**
 * Neutral placeholder view used while v2 feature screens (Bacaan,
 * Ibadah, Komunitas, Akun) await their dedicated implementation tasks.
 * Intentionally avoids dummy user records, metrics, or premature feature UI.
 */
export function NeutralPagePlaceholder({ item, contextNote }: NeutralPagePlaceholderProps) {
  const Icon = item.icon;

  return (
    <section
      aria-labelledby={`placeholder-title-${item.id}`}
      className="rounded-3xl border p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-4"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div
        className="w-14 h-14 rounded-2xl mx-auto flex items-center justify-center"
        style={{
          backgroundColor: 'var(--nashira-primary-container)',
          color: 'var(--nashira-on-primary-container)',
        }}
      >
        <Icon className="w-7 h-7" strokeWidth={1.9} />
      </div>

      <div
        dir="rtl"
        lang="ar"
        className="font-arabic text-xl sm:text-2xl leading-relaxed"
        style={{ color: 'var(--nashira-primary)' }}
      >
        {item.arabicTitle}
      </div>

      <div className="space-y-2">
        <h2
          id={`placeholder-title-${item.id}`}
          className="text-xl sm:text-2xl font-bold tracking-tight"
        >
          {item.label}
        </h2>
        <p
          className="text-sm sm:text-base leading-relaxed max-w-lg mx-auto"
          style={{ color: 'var(--nashira-text-muted)' }}
        >
          {item.description}
        </p>
        {contextNote ? (
          <p className="text-xs sm:text-sm font-medium pt-1" style={{ color: 'var(--nashira-primary)' }}>
            {contextNote}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Neutral secondary segment placeholder rendered only when a foldable device
 * exposes a dual-pane or tabletop split layout.
 */
export function NeutralSecondaryPane({ item }: NeutralPagePlaceholderProps) {
  return (
    <aside
      aria-label={`Panel pendamping ${item.label}`}
      className="rounded-3xl border p-6 sm:p-8 h-full min-h-[220px] flex flex-col items-center justify-center text-center space-y-2"
      style={{
        backgroundColor: 'var(--nashira-surface-container)',
        borderColor: 'var(--nashira-outline)',
      }}
    >
      <div className="text-sm font-semibold" style={{ color: 'var(--nashira-text)' }}>
        Segmen Pendamping · {item.label}
      </div>
      <p className="text-xs sm:text-sm max-w-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
        Area panel kedua tersedia terpisah dari area engsel layar dan siap digunakan pada tahap fitur berikutnya.
      </p>
    </aside>
  );
}

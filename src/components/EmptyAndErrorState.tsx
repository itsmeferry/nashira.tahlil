import { AlertTriangle, CalendarOff, UserX } from 'lucide-react';

export type EmptyOrErrorVariant = 'empty-schedule' | 'empty-officers' | 'storage-error';

interface EmptyAndErrorStateProps {
  variant: EmptyOrErrorVariant;
  onAction?: () => void;
}

const STATE_CONFIG: Record<
  EmptyOrErrorVariant,
  {
    title: string;
    description: string;
    actionLabel: string;
    icon: typeof CalendarOff;
    isError?: boolean;
  }
> = {
  'empty-schedule': {
    title: 'Belum Ada Jadwal Tahlil Terdaftar',
    description:
      'Jadwal pertemuan tahlil rutin belum dibuat pada perangkat ini. Tambahkan jadwal pertama untuk menetapkan tuan rumah dan empat petugas.',
    actionLabel: 'Buat Jadwal Pertama',
    icon: CalendarOff,
  },
  'empty-officers': {
    title: 'Daftar Petugas Masih Kosong',
    description:
      'Belum ada warga yang ditambahkan ke daftar petugas. Daftarkan petugas untuk mengaktifkan penugasan dan antrean rotasi per peran.',
    actionLabel: 'Tambah Petugas',
    icon: UserX,
  },
  'storage-error': {
    title: 'Gagal Memuat Penyimpanan Lokal',
    description:
      'Terjadi kendala saat mengakses penyimpanan perangkat. Data pratinjau sementara tetap aman; coba muat ulang atau pulihkan dari cadangan JSON.',
    actionLabel: 'Coba Muat Ulang',
    icon: AlertTriangle,
    isError: true,
  },
};

export function EmptyAndErrorState({ variant, onAction }: EmptyAndErrorStateProps) {
  const cfg = STATE_CONFIG[variant];
  const Icon = cfg.icon;

  return (
    <div
      role={cfg.isError ? 'alert' : 'status'}
      className="rounded-2xl border p-6 text-center space-y-3"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        borderRadius: 'var(--nashira-radius-lg)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{
          backgroundColor: 'var(--nashira-primary-container)',
          color: 'var(--nashira-on-primary-container)',
        }}
      >
        <Icon className="w-6 h-6" />
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="text-base font-semibold">{cfg.title}</h3>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
          {cfg.description}
        </p>
      </div>
      <button
        type="button"
        onClick={onAction}
        className="min-h-[40px] px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
        style={{
          backgroundColor: 'var(--nashira-primary)',
          color: 'var(--nashira-on-primary)',
        }}
      >
        {cfg.actionLabel}
      </button>
    </div>
  );
}

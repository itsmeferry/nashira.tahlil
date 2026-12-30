import { useMemo, useState } from 'react';
import { History, Scale, ShieldAlert } from 'lucide-react';
import { formatRupiah } from './ZakatView';

export interface WarisHeirInput {
  totalHarta: number;
  hutang: number;
  wasiat: number;
  suami: boolean;
  istriCount: number; // 0..4
  anakLaki: number;
  anakPerempuan: number;
  ayah: boolean;
  ibu: boolean;
  kakek: boolean;
  nenek: boolean;
  saudaraLaki: number;
  saudaraPerempuan: number;
}

export interface WarisShareRow {
  heirLabel: string;
  count: number;
  fractionLabel: string;
  status: 'mendapat' | 'mahjub';
  reason: string;
  totalAmountIdr: number;
  perPersonIdr: number;
}

export const WARIS_MANDATORY_DISCLAIMER =
  'Perhitungan ini sebagai panduan awal. Untuk kasus waris yang kompleks, konsultasikan ke ulama/ahli faraid.';

export function calculateSyafiiWaris(input: WarisHeirInput): {
  tirkahBersih: number;
  wasiatDiterapkan: number;
  awlApplied: boolean;
  raddApplied: boolean;
  shares: WarisShareRow[];
} {
  const afterDebt = Math.max(0, input.totalHarta - input.hutang);
  const maxWasiat = Math.floor(afterDebt / 3);
  const wasiatDiterapkan = Math.min(Math.max(0, input.wasiat), maxWasiat);
  const tirkahBersih = Math.max(0, afterDebt - wasiatDiterapkan);

  const hasChild = input.anakLaki > 0 || input.anakPerempuan > 0;
  const totalSiblings = input.saudaraLaki + input.saudaraPerempuan;

  // Determine active Faraid fractions (decimal) and blocking (Hajb) according to Syafi'i Faraid
  interface ActivePart {
    heirLabel: string;
    count: number;
    fractionLabel: string;
    shareRatio: number;
    reason: string;
    isAsabah?: boolean;
  }

  const fixedParts: ActivePart[] = [];
  const mahjubRows: WarisShareRow[] = [];

  if (input.suami) {
    const ratio = hasChild ? 1 / 4 : 1 / 2;
    fixedParts.push({
      heirLabel: 'Suami',
      count: 1,
      fractionLabel: hasChild ? '1/4' : '1/2',
      shareRatio: ratio,
      reason: hasChild ? '1/4 karena pewaris memiliki anak' : '1/2 karena pewaris tidak memiliki anak',
    });
  } else if (input.istriCount > 0) {
    const ratio = hasChild ? 1 / 8 : 1 / 4;
    fixedParts.push({
      heirLabel: 'Istri',
      count: input.istriCount,
      fractionLabel: hasChild ? '1/8' : '1/4',
      shareRatio: ratio,
      reason: hasChild ? '1/8 dibagi rata karena ada anak' : '1/4 dibagi rata karena tidak ada anak',
    });
  }

  if (input.ibu) {
    const ratio = hasChild || totalSiblings >= 2 ? 1 / 6 : 1 / 3;
    fixedParts.push({
      heirLabel: 'Ibu',
      count: 1,
      fractionLabel: hasChild || totalSiblings >= 2 ? '1/6' : '1/3',
      shareRatio: ratio,
      reason:
        hasChild || totalSiblings >= 2
          ? '1/6 karena ada anak atau >=2 saudara'
          : '1/3 karena tidak ada anak dan saudara <2',
    });
  }

  if (input.ayah) {
    if (input.anakLaki > 0) {
      fixedParts.push({
        heirLabel: 'Ayah',
        count: 1,
        fractionLabel: '1/6',
        shareRatio: 1 / 6,
        reason: '1/6 fardhu karena ada anak laki-laki',
      });
    } else if (input.anakPerempuan > 0) {
      fixedParts.push({
        heirLabel: 'Ayah',
        count: 1,
        fractionLabel: '1/6 + Ashabah',
        shareRatio: 1 / 6,
        isAsabah: true,
        reason: '1/6 fardhu ditambah sisa (Ashabah) karena hanya ada anak perempuan',
      });
    } else {
      fixedParts.push({
        heirLabel: 'Ayah',
        count: 1,
        fractionLabel: 'Ashabah',
        shareRatio: 0,
        isAsabah: true,
        reason: 'Ashabah bin-Nafs mengambil seluruh sisa harta',
      });
    }
  }

  // Kakek blocked by Ayah
  if (input.kakek) {
    if (input.ayah) {
      mahjubRows.push({
        heirLabel: 'Kakek (Ayah dari Ayah)',
        count: 1,
        fractionLabel: 'Mahjub',
        status: 'mahjub',
        reason: 'Terhalang (Mahjub Hirman) karena Ayah masih hidup',
        totalAmountIdr: 0,
        perPersonIdr: 0,
      });
    } else {
      fixedParts.push({
        heirLabel: 'Kakek',
        count: 1,
        fractionLabel: hasChild ? '1/6' : 'Ashabah',
        shareRatio: hasChild ? 1 / 6 : 0,
        isAsabah: input.anakLaki === 0,
        reason: hasChild ? '1/6 menggantikan posisi Ayah' : 'Menggantikan posisi Ayah sebagai Ashabah',
      });
    }
  }

  // Nenek blocked by Ibu
  if (input.nenek) {
    if (input.ibu) {
      mahjubRows.push({
        heirLabel: 'Nenek',
        count: 1,
        fractionLabel: 'Mahjub',
        status: 'mahjub',
        reason: 'Terhalang (Mahjub Hirman) karena Ibu masih hidup',
        totalAmountIdr: 0,
        perPersonIdr: 0,
      });
    } else {
      fixedParts.push({
        heirLabel: 'Nenek',
        count: 1,
        fractionLabel: '1/6',
        shareRatio: 1 / 6,
        reason: '1/6 karena Ibu tidak ada',
      });
    }
  }

  // Anak
  if (input.anakLaki > 0) {
    // Anak laki + perempuan share remainder as Ashabah bil-Ghair (2:1)
    fixedParts.push({
      heirLabel:
        input.anakPerempuan > 0
          ? 'Anak Laki-laki & Perempuan (2:1)'
          : 'Anak Laki-laki',
      count: input.anakLaki + input.anakPerempuan,
      fractionLabel: 'Ashabah (Sisa)',
      shareRatio: 0,
      isAsabah: true,
      reason:
        input.anakPerempuan > 0
          ? 'Ashabah bil-Ghair dengan perbandingan 2 bagian laki-laki : 1 bagian perempuan'
          : 'Ashabah bin-Nafs mengambil sisa harta setelah ahli waris fardhu',
    });
  } else if (input.anakPerempuan > 0) {
    const ratio = input.anakPerempuan === 1 ? 1 / 2 : 2 / 3;
    fixedParts.push({
      heirLabel: 'Anak Perempuan',
      count: input.anakPerempuan,
      fractionLabel: input.anakPerempuan === 1 ? '1/2' : '2/3',
      shareRatio: ratio,
      reason:
        input.anakPerempuan === 1
          ? '1/2 karena anak perempuan tunggal'
          : '2/3 dibagi rata karena >=2 anak perempuan tanpa anak laki-laki',
    });
  }

  // Siblings (Saudara kandung) blocked by Ayah OR Kakek OR Anak Laki-laki (Syafi'i: Kakek muqasamah omitted when Ayah/AnakLaki exists)
  if (totalSiblings > 0) {
    const blockedBy = input.anakLaki > 0 ? 'Anak Laki-laki' : input.ayah ? 'Ayah' : null;
    if (blockedBy) {
      if (input.saudaraLaki > 0) {
        mahjubRows.push({
          heirLabel: 'Saudara Laki-laki',
          count: input.saudaraLaki,
          fractionLabel: 'Mahjub',
          status: 'mahjub',
          reason: `Terhalang (Mahjub Hirman) karena ada ${blockedBy}`,
          totalAmountIdr: 0,
          perPersonIdr: 0,
        });
      }
      if (input.saudaraPerempuan > 0) {
        mahjubRows.push({
          heirLabel: 'Saudara Perempuan',
          count: input.saudaraPerempuan,
          fractionLabel: 'Mahjub',
          status: 'mahjub',
          reason: `Terhalang (Mahjub Hirman) karena ada ${blockedBy}`,
          totalAmountIdr: 0,
          perPersonIdr: 0,
        });
      }
    } else if (input.saudaraLaki > 0) {
      fixedParts.push({
        heirLabel:
          input.saudaraPerempuan > 0
            ? 'Saudara Laki-laki & Perempuan (2:1)'
            : 'Saudara Laki-laki',
        count: totalSiblings,
        fractionLabel: 'Ashabah (Sisa)',
        shareRatio: 0,
        isAsabah: true,
        reason: 'Kalalah — Saudara mengambil sisa harta setelah ahli waris fardhu',
      });
    } else if (input.saudaraPerempuan > 0) {
      if (input.anakPerempuan > 0) {
        fixedParts.push({
          heirLabel: 'Saudara Perempuan (Ma’al Ghair)',
          count: input.saudaraPerempuan,
          fractionLabel: 'Ashabah',
          shareRatio: 0,
          isAsabah: true,
          reason: 'Ashabah ma’al-Ghair bersama anak perempuan',
        });
      } else {
        const ratio = input.saudaraPerempuan === 1 ? 1 / 2 : 2 / 3;
        fixedParts.push({
          heirLabel: 'Saudara Perempuan',
          count: input.saudaraPerempuan,
          fractionLabel: input.saudaraPerempuan === 1 ? '1/2' : '2/3',
          shareRatio: ratio,
          reason:
            input.saudaraPerempuan === 1
              ? '1/2 kalalah karena saudara perempuan tunggal'
              : '2/3 kalalah dibagi rata',
        });
      }
    }
  }

  const totalFixedSum = fixedParts.reduce((sum, p) => sum + p.shareRatio, 0);
  const asabahTargets = fixedParts.filter((p) => p.isAsabah);

  let awlApplied = false;
  let raddApplied = false;
  const shares: WarisShareRow[] = [];

  if (totalFixedSum > 1.0001) {
    // 'Awl case
    awlApplied = true;
    for (const part of fixedParts) {
      const ratio = part.shareRatio / totalFixedSum;
      const amt = Math.round(tirkahBersih * ratio);
      shares.push({
        heirLabel: part.heirLabel,
        count: part.count,
        fractionLabel: `${part.fractionLabel} (‘Awl)`,
        status: 'mendapat',
        reason: part.reason,
        totalAmountIdr: amt,
        perPersonIdr: part.count > 0 ? Math.round(amt / part.count) : amt,
      });
    }
  } else {
    const remainderRatio = Math.max(0, 1 - totalFixedSum);

    if (asabahTargets.length === 0 && remainderRatio > 0.0001 && fixedParts.length > 0) {
      // Radd to non-spouse blood heirs (standard Jumhur/Syafi'i radd)
      raddApplied = true;
      const nonSpouseFixed = fixedParts.filter((p) => p.heirLabel !== 'Suami' && p.heirLabel !== 'Istri');
      const nonSpouseSum = nonSpouseFixed.reduce((s, p) => s + p.shareRatio, 0);
      for (const part of fixedParts) {
        const isSpouse = part.heirLabel === 'Suami' || part.heirLabel === 'Istri';
        const effectiveRatio =
          !isSpouse && nonSpouseSum > 0
            ? part.shareRatio + (part.shareRatio / nonSpouseSum) * remainderRatio
            : part.shareRatio;
        const amt = Math.round(tirkahBersih * effectiveRatio);
        shares.push({
          heirLabel: part.heirLabel,
          count: part.count,
          fractionLabel: isSpouse ? part.fractionLabel : `${part.fractionLabel} (+Radd)`,
          status: 'mendapat',
          reason: part.reason,
          totalAmountIdr: amt,
          perPersonIdr: part.count > 0 ? Math.round(amt / part.count) : amt,
        });
      }
    } else {
      // Normal case with possible Ashabah
      for (const part of fixedParts) {
        if (part.heirLabel === 'Anak Laki-laki & Perempuan (2:1)') {
          const totalAmt = Math.round(tirkahBersih * remainderRatio);
          const totalUnits = input.anakLaki * 2 + input.anakPerempuan;
          const unitVal = totalUnits > 0 ? totalAmt / totalUnits : 0;
          shares.push({
            heirLabel: 'Anak Laki-laki',
            count: input.anakLaki,
            fractionLabel: 'Ashabah (2 bagian)',
            status: 'mendapat',
            reason: 'Menerima 2× bagian anak perempuan dari sisa harta',
            totalAmountIdr: Math.round(unitVal * 2 * input.anakLaki),
            perPersonIdr: Math.round(unitVal * 2),
          });
          shares.push({
            heirLabel: 'Anak Perempuan',
            count: input.anakPerempuan,
            fractionLabel: 'Ashabah (1 bagian)',
            status: 'mendapat',
            reason: 'Menerima 1 bagian bersama anak laki-laki',
            totalAmountIdr: Math.round(unitVal * input.anakPerempuan),
            perPersonIdr: Math.round(unitVal),
          });
          continue;
        }

        if (part.heirLabel === 'Saudara Laki-laki & Perempuan (2:1)') {
          const totalAmt = Math.round(tirkahBersih * remainderRatio);
          const totalUnits = input.saudaraLaki * 2 + input.saudaraPerempuan;
          const unitVal = totalUnits > 0 ? totalAmt / totalUnits : 0;
          shares.push({
            heirLabel: 'Saudara Laki-laki',
            count: input.saudaraLaki,
            fractionLabel: 'Ashabah (2 bagian)',
            status: 'mendapat',
            reason: 'Menerima 2× bagian saudara perempuan dari sisa harta',
            totalAmountIdr: Math.round(unitVal * 2 * input.saudaraLaki),
            perPersonIdr: Math.round(unitVal * 2),
          });
          shares.push({
            heirLabel: 'Saudara Perempuan',
            count: input.saudaraPerempuan,
            fractionLabel: 'Ashabah (1 bagian)',
            status: 'mendapat',
            reason: 'Menerima 1 bagian bersama saudara laki-laki',
            totalAmountIdr: Math.round(unitVal * input.saudaraPerempuan),
            perPersonIdr: Math.round(unitVal),
          });
          continue;
        }

        const asabahPortion =
          part.isAsabah && asabahTargets.length > 0 ? remainderRatio / asabahTargets.length : 0;
        const effectiveRatio = part.shareRatio + asabahPortion;
        const amt = Math.round(tirkahBersih * effectiveRatio);
        shares.push({
          heirLabel: part.heirLabel,
          count: part.count,
          fractionLabel: part.fractionLabel,
          status: 'mendapat',
          reason: part.reason,
          totalAmountIdr: amt,
          perPersonIdr: part.count > 0 ? Math.round(amt / part.count) : amt,
        });
      }
    }
  }

  return {
    tirkahBersih,
    wasiatDiterapkan,
    awlApplied,
    raddApplied,
    shares: [...shares, ...mahjubRows],
  };
}

const WARIS_HISTORY_KEY = 'nashira.waris.history.v1';

interface WarisHistoryItem {
  id: string;
  tirkah: number;
  summary: string;
  savedAt: string;
}

function loadWarisHistory(): WarisHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(WARIS_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as WarisHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function WarisView() {
  const [totalHarta, setTotalHarta] = useState(500000000);
  const [hutang, setHutang] = useState(20000000);
  const [wasiat, setWasiat] = useState(0);

  const [suami, setSuami] = useState(false);
  const [istriCount, setIstriCount] = useState(1);
  const [anakLaki, setAnakLaki] = useState(1);
  const [anakPerempuan, setAnakPerempuan] = useState(1);
  const [ayah, setAyah] = useState(true);
  const [ibu, setIbu] = useState(true);
  const [kakek, setKakek] = useState(false);
  const [nenek, setNenek] = useState(false);
  const [saudaraLaki, setSaudaraLaki] = useState(0);
  const [saudaraPerempuan, setSaudaraPerempuan] = useState(0);

  const [history, setHistory] = useState<WarisHistoryItem[]>(loadWarisHistory);

  const result = useMemo(
    () =>
      calculateSyafiiWaris({
        totalHarta,
        hutang,
        wasiat,
        suami,
        istriCount: suami ? 0 : istriCount,
        anakLaki,
        anakPerempuan,
        ayah,
        ibu,
        kakek,
        nenek,
        saudaraLaki,
        saudaraPerempuan,
      }),
    [anakLaki, anakPerempuan, ayah, hutang, ibu, istriCount, kakek, nenek, saudaraLaki, saudaraPerempuan, suami, totalHarta, wasiat]
  );

  const saveHistory = () => {
    const activeNames = result.shares
      .filter((s) => s.status === 'mendapat')
      .map((s) => `${s.heirLabel} (${s.fractionLabel})`)
      .join(', ');
    const entry: WarisHistoryItem = {
      id: `wr_${Date.now()}`,
      tirkah: result.tirkahBersih,
      summary: activeNames || 'Tidak ada ahli waris terpilih',
      savedAt: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 12);
    setHistory(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(WARIS_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
        Perhitungan pembagian harta warisan Islam lengkap dengan hukum Hijab (Mahjub), Ashabah, ‘Awl, dan Radd.
      </p>

      {/* Harta Inputs */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3 text-xs"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="font-semibold">Total Harta Peninggalan (Rp)</span>
            <input
              type="number"
              min={0}
              value={totalHarta}
              onChange={(e) => setTotalHarta(Math.max(0, Number(e.target.value) || 0))}
              className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold">Hutang &amp; Biaya Tajhiz (Rp)</span>
            <input
              type="number"
              min={0}
              value={hutang}
              onChange={(e) => setHutang(Math.max(0, Number(e.target.value) || 0))}
              className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-semibold">Wasiat Maks. 1/3 (Rp)</span>
            <input
              type="number"
              min={0}
              value={wasiat}
              onChange={(e) => setWasiat(Math.max(0, Number(e.target.value) || 0))}
              className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>
        </div>

        <div
          className="rounded-2xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <span className="font-semibold">Harta Bersih Siap Dibagi (Tirkah):</span>
          <span className="text-base font-extrabold tabular-nums">{formatRupiah(result.tirkahBersih)}</span>
        </div>
      </section>

      {/* Heir Selector Grid */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3 text-xs"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="font-bold text-sm">Ahli Waris yang Masih Hidup</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !suami;
              setSuami(next);
              if (next) setIstriCount(0);
            }}
            className="min-h-[42px] px-3 rounded-2xl border font-semibold cursor-pointer"
            style={{
              backgroundColor: suami ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
              borderColor: suami ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              color: suami ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
            }}
          >
            Suami: {suami ? 'Ada' : 'Tidak'}
          </button>

          <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}>
            <span className="font-semibold">Istri</span>
            <input
              type="number"
              min={0}
              max={4}
              disabled={suami}
              value={suami ? 0 : istriCount}
              onChange={(e) => setIstriCount(Math.min(4, Math.max(0, Number(e.target.value) || 0)))}
              className="w-12 min-h-[30px] px-1.5 rounded-lg border text-center font-bold tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>

          <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}>
            <span className="font-semibold">Anak Lk</span>
            <input
              type="number"
              min={0}
              value={anakLaki}
              onChange={(e) => setAnakLaki(Math.max(0, Number(e.target.value) || 0))}
              className="w-12 min-h-[30px] px-1.5 rounded-lg border text-center font-bold tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>

          <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}>
            <span className="font-semibold">Anak Pr</span>
            <input
              type="number"
              min={0}
              value={anakPerempuan}
              onChange={(e) => setAnakPerempuan(Math.max(0, Number(e.target.value) || 0))}
              className="w-12 min-h-[30px] px-1.5 rounded-lg border text-center font-bold tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>

          {[
            { label: 'Ayah', val: ayah, toggle: () => setAyah((v) => !v) },
            { label: 'Ibu', val: ibu, toggle: () => setIbu((v) => !v) },
            { label: 'Kakek', val: kakek, toggle: () => setKakek((v) => !v) },
            { label: 'Nenek', val: nenek, toggle: () => setNenek((v) => !v) },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.toggle}
              className="min-h-[42px] px-3 rounded-2xl border font-semibold cursor-pointer"
              style={{
                backgroundColor: item.val ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
                borderColor: item.val ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: item.val ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {item.label}: {item.val ? 'Ada' : 'Tidak'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}>
            <span className="font-semibold">Saudara Laki-laki Kandung</span>
            <input
              type="number"
              min={0}
              value={saudaraLaki}
              onChange={(e) => setSaudaraLaki(Math.max(0, Number(e.target.value) || 0))}
              className="w-14 min-h-[30px] px-1.5 rounded-lg border text-center font-bold tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>
          <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl border" style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}>
            <span className="font-semibold">Saudara Perempuan Kandung</span>
            <input
              type="number"
              min={0}
              value={saudaraPerempuan}
              onChange={(e) => setSaudaraPerempuan(Math.max(0, Number(e.target.value) || 0))}
              className="w-14 min-h-[30px] px-1.5 rounded-lg border text-center font-bold tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </label>
        </div>
      </section>

      {/* Hasil Perhitungan Waris */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Scale className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
            <span>Rincian Pembagian Faraid</span>
          </div>
          <button
            type="button"
            onClick={saveHistory}
            className="nashira-tap min-h-[36px] px-3.5 rounded-full text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
          >
            Simpan Hitungan
          </button>
        </div>

        {(result.awlApplied || result.raddApplied) && (
          <div
            className="rounded-2xl border px-3.5 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-primary)',
            }}
          >
            {result.awlApplied
              ? 'Penyesuaian ‘Awl diterapkan secara proporsional karena jumlah pecahan fardhu melebihi 1.'
              : 'Penyesuaian Radd diterapkan: sisa harta dikembalikan proporsional kepada ahli waris nasab.'}
          </div>
        )}

        <div className="space-y-2">
          {result.shares.map((row) => (
            <div
              key={row.heirLabel}
              className="rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-2"
              style={{
                backgroundColor:
                  row.status === 'mahjub'
                    ? 'var(--nashira-surface-container-low)'
                    : 'rgb(calc(var(--nashira-primary-container-r)*0.25 + var(--nashira-surface-r)*0.75), calc(var(--nashira-primary-container-g)*0.25 + var(--nashira-surface-g)*0.75), calc(var(--nashira-primary-container-b)*0.25 + var(--nashira-surface-b)*0.75))',
                borderColor: 'var(--nashira-outline)',
                opacity: row.status === 'mahjub' ? 0.72 : 1,
              }}
            >
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs sm:text-sm font-bold">
                  {row.heirLabel} {row.count > 1 ? `(${row.count} orang)` : ''} ·{' '}
                  <span style={{ color: 'var(--nashira-primary)' }}>{row.fractionLabel}</span>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {row.reason}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-extrabold tabular-nums">
                  {row.status === 'mahjub' ? 'Rp 0' : formatRupiah(row.totalAmountIdr)}
                </div>
                {row.count > 1 && row.status === 'mendapat' && (
                  <div className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                    @ {formatRupiah(row.perPersonIdr)} / orang
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Mandatory Disclaimer */}
        <div
          role="note"
          className="rounded-2xl border p-3.5 flex items-start gap-2.5 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--nashira-surface-container-low)',
            borderColor: 'var(--nashira-primary)',
          }}
        >
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
          <span>{WARIS_MANDATORY_DISCLAIMER}</span>
        </div>
      </section>

      {history.length > 0 && (
        <section
          className="rounded-3xl border p-4 space-y-2"
          style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <History className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
            <span>Riwayat Perhitungan Waris</span>
          </div>
          {history.map((h) => (
            <div
              key={h.id}
              className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <span className="truncate">{h.summary}</span>
              <span className="font-bold tabular-nums shrink-0">{formatRupiah(h.tirkah)}</span>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

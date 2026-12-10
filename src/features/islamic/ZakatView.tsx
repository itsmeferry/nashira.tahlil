import { useMemo, useState } from 'react';
import { Calculator, HeartHandshake, History, Trash2 } from 'lucide-react';

export type ZakatCategoryId =
  | 'perdagangan'
  | 'pertanian'
  | 'emas-perak'
  | 'peternakan'
  | 'tambak'
  | 'perusahaan'
  | 'profesi'
  | 'properti';

export interface ZakatHistoryEntry {
  id: string;
  categoryLabel: string;
  amountIdr: number;
  summary: string;
  wajib: boolean;
  savedAt: string;
}

const ZAKAT_HISTORY_KEY = 'nashira.zakat.history.v1';

function loadZakatHistory(): ZakatHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ZAKAT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as ZakatHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function calculateZakatResult(params: {
  tab: ZakatCategoryId;
  goldPricePerGram: number;
  silverPricePerGram?: number;
  // Perdagangan
  modalUsaha?: number;
  keuntungan?: number;
  piutangLancar?: number;
  hutangJatuhTempo?: number;
  // Pertanian
  hasilPanenKg?: number;
  jenisIrigasi?: 'hujan' | 'buatan';
  hargaHasilPerKg?: number;
  // Emas & Perak
  beratEmasGram?: number;
  beratPerakGram?: number;
  // Peternakan
  jumlahKambing?: number;
  jumlahSapi?: number;
  hargaPerEkorKambing?: number;
  hargaPerEkorSapi?: number;
  // Tambak
  nilaiPanenTambak?: number;
  biayaOperasionalTambak?: number;
  // Perusahaan
  asetLancar?: number;
  kewajibanJangkaPendek?: number;
  // Profesi
  gajiBulanan?: number;
  penghasilanLain?: number;
  pengeluaranPokok?: number;
  periodeProfesi?: 'bulanan' | 'tahunan';
  // Properti
  pendapatanSewaTahun?: number;
  biayaPerawatanProperti?: number;
}): {
  wajib: boolean;
  nisabDesc: string;
  dasarPerhitungan: number;
  zakatRupiah: number;
  note: string;
} {
  const nisab85Emas = 85 * Math.max(1000, params.goldPricePerGram);
  const nisabPerak = 595 * Math.max(100, params.silverPricePerGram ?? 18000);

  switch (params.tab) {
    case 'perdagangan': {
      const bersih = Math.max(
        0,
        (params.modalUsaha ?? 0) +
          (params.keuntungan ?? 0) +
          (params.piutangLancar ?? 0) -
          (params.hutangJatuhTempo ?? 0)
      );
      const wajib = bersih >= nisab85Emas;
      return {
        wajib,
        nisabDesc: `Nisab setara 85 gr emas (${formatRupiah(nisab85Emas)}) · Haul 1 tahun · Kadar 2,5%`,
        dasarPerhitungan: bersih,
        zakatRupiah: wajib ? Math.round(bersih * 0.025) : 0,
        note: wajib
          ? 'Harta perdagangan bersih mencapai nisab.'
          : 'Belum mencapai nisab 85 gram emas (dapat disalurkan sebagai infaq/sedekah).',
      };
    }

    case 'pertanian': {
      const kg = Math.max(0, params.hasilPanenKg ?? 0);
      const nisabKg = 653;
      const rate = params.jenisIrigasi === 'hujan' ? 0.1 : 0.05;
      const wajib = kg >= nisabKg;
      const nilaiPanen = kg * Math.max(0, params.hargaHasilPerKg ?? 12000);
      return {
        wajib,
        nisabDesc: `Nisab 653 kg gabah/makanan pokok · Tanpa haul (setiap panen) · Kadar ${rate * 100}%`,
        dasarPerhitungan: nilaiPanen,
        zakatRupiah: wajib ? Math.round(nilaiPanen * rate) : 0,
        note: wajib
          ? `Setara ${(kg * rate).toFixed(1)} kg hasil panen atau nilai rupiahnya.`
          : `Hasil panen (${kg} kg) belum mencapai nisab 653 kg.`,
      };
    }

    case 'emas-perak': {
      const emasGr = Math.max(0, params.beratEmasGram ?? 0);
      const perakGr = Math.max(0, params.beratPerakGram ?? 0);
      const wajibEmas = emasGr >= 85;
      const wajibPerak = perakGr >= 595;
      const zakatEmas = wajibEmas ? emasGr * params.goldPricePerGram * 0.025 : 0;
      const zakatPerak = wajibPerak ? perakGr * (params.silverPricePerGram ?? 18000) * 0.025 : 0;
      return {
        wajib: wajibEmas || wajibPerak,
        nisabDesc: `Nisab emas 85 gr (${formatRupiah(nisab85Emas)}) atau perak 595 gr (${formatRupiah(nisabPerak)}) · Haul 1 tahun · Kadar 2,5%`,
        dasarPerhitungan:
          emasGr * params.goldPricePerGram + perakGr * (params.silverPricePerGram ?? 18000),
        zakatRupiah: Math.round(zakatEmas + zakatPerak),
        note:
          wajibEmas || wajibPerak
            ? 'Emas/perak simpanan (di luar perhiasan wajar yang dipakai) telah mencapai nisab.'
            : 'Belum mencapai batas minimal 85 gram emas atau 595 gram perak.',
      };
    }

    case 'peternakan': {
      const kambing = Math.max(0, Math.floor(params.jumlahKambing ?? 0));
      const sapi = Math.max(0, Math.floor(params.jumlahSapi ?? 0));
      const ekorKambingZakat =
        kambing < 40 ? 0 : kambing <= 120 ? 1 : kambing <= 200 ? 2 : kambing <= 399 ? 3 : Math.floor(kambing / 100);
      const nilaiSapiUnit = Math.max(0, params.hargaPerEkorSapi ?? 18000000);
      const ekorSapiZakat = sapi < 30 ? 0 : Math.floor(sapi / 30);
      const wajib = ekorKambingZakat > 0 || ekorSapiZakat > 0;
      const zakatRupiah =
        ekorKambingZakat * (params.hargaPerEkorKambing ?? 3000000) +
        ekorSapiZakat * nilaiSapiUnit;
      return {
        wajib,
        nisabDesc: 'Nisab kambing/domba mulai 40 ekor; sapi/kerbau mulai 30 ekor (digembalakan 1 tahun).',
        dasarPerhitungan:
          kambing * (params.hargaPerEkorKambing ?? 3000000) + sapi * nilaiSapiUnit,
        zakatRupiah,
        note: wajib
          ? `Kewajiban: ${ekorKambingZakat} ekor kambing dan ${ekorSapiZakat} ekor sapi umur 1–2 tahun (atau nilainya).`
          : 'Jumlah ternak belum mencapai nisab (40 kambing atau 30 sapi).',
      };
    }

    case 'tambak': {
      const bersih = Math.max(
        0,
        (params.nilaiPanenTambak ?? 0) - (params.biayaOperasionalTambak ?? 0)
      );
      const wajib = bersih >= nisab85Emas;
      return {
        wajib,
        nisabDesc: `Dianalogikan zakat perdagangan/hasil usaha (nisab 85 gr emas = ${formatRupiah(nisab85Emas)}) · Kadar 2,5%`,
        dasarPerhitungan: bersih,
        zakatRupiah: wajib ? Math.round(bersih * 0.025) : 0,
        note: wajib
          ? 'Hasil bersih budidaya tambak mencapai nisab.'
          : 'Pendapatan bersih tambak belum mencapai nisab.',
      };
    }

    case 'perusahaan': {
      const bersih = Math.max(
        0,
        (params.asetLancar ?? 0) - (params.kewajibanJangkaPendek ?? 0)
      );
      const wajib = bersih >= nisab85Emas;
      return {
        wajib,
        nisabDesc: `Nisab aset lancar bersih perusahaan 85 gr emas (${formatRupiah(nisab85Emas)}) · Haul 1 tahun · Kadar 2,5%`,
        dasarPerhitungan: bersih,
        zakatRupiah: wajib ? Math.round(bersih * 0.025) : 0,
        note: wajib
          ? 'Ekuitas kerja bersih perusahaan wajib dizakati 2,5%.'
          : 'Aset lancar bersih belum mencapai nisab.',
      };
    }

    case 'profesi': {
      const faktorPeriode = params.periodeProfesi === 'tahunan' ? 12 : 1;
      const nisabPeriodik =
        params.periodeProfesi === 'tahunan' ? nisab85Emas : Math.round(nisab85Emas / 12);
      const bersih = Math.max(
        0,
        ((params.gajiBulanan ?? 0) +
          (params.penghasilanLain ?? 0) -
          (params.pengeluaranPokok ?? 0)) *
          (params.periodeProfesi === 'tahunan' ? 1 : 1)
      );
      const wajib = bersih >= nisabPeriodik;
      return {
        wajib,
        nisabDesc:
          faktorPeriode === 12
            ? `Nisab tahunan 85 gr emas (${formatRupiah(nisab85Emas)}) · Kadar 2,5%`
            : `Nisab bulanan (85 gr emas ÷ 12 = ${formatRupiah(nisabPeriodik)}) · Kadar 2,5%`,
        dasarPerhitungan: bersih,
        zakatRupiah: wajib ? Math.round(bersih * 0.025) : 0,
        note: wajib
          ? 'Penghasilan bersih telah melewati batas nisab zakat profesi.'
          : 'Penghasilan bersih belum mencapai batas nisab zakat profesi.',
      };
    }

    case 'properti': {
      const bersih = Math.max(
        0,
        (params.pendapatanSewaTahun ?? 0) - (params.biayaPerawatanProperti ?? 0)
      );
      const wajib = bersih >= nisab85Emas;
      return {
        wajib,
        nisabDesc: `Hasil sewa bersih/hasil properti disetarakan nisab 85 gr emas (${formatRupiah(nisab85Emas)}) · Kadar 2,5%`,
        dasarPerhitungan: bersih,
        zakatRupiah: wajib ? Math.round(bersih * 0.025) : 0,
        note: wajib
          ? 'Pendapatan sewa/penjualan properti investasi bersih wajib zakat 2,5%.'
          : 'Pendapatan properti bersih belum mencapai nisab 85 gr emas.',
      };
    }
  }
}

const ZAKAT_TABS: Array<{ id: ZakatCategoryId; label: string }> = [
  { id: 'perdagangan', label: 'Perdagangan' },
  { id: 'pertanian', label: 'Pertanian (Tani)' },
  { id: 'emas-perak', label: 'Emas & Mal' },
  { id: 'peternakan', label: 'Ternak' },
  { id: 'tambak', label: 'Tambak' },
  { id: 'perusahaan', label: 'Perusahaan' },
  { id: 'profesi', label: 'Profesi' },
  { id: 'properti', label: 'Properti' },
];

const EIGHT_ASNAF = [
  '1. Fakir — Tidak memiliki harta maupun usaha memadai.',
  '2. Miskin — Memiliki penghasilan namun belum mencukupi kebutuhan dasar.',
  '3. Amil — Pengurus pengumpul & penyalur zakat resmi.',
  '4. Muallaf — Saudara yang baru memeluk Islam untuk menguatkan hatinya.',
  '5. Riqab — Pembebasan hamba sahaya atau korban jeratan perbudakan modern.',
  '6. Gharimin — Orang yang terlilit utang untuk kebutuhan halal & kemaslahatan.',
  '7. Fi Sabilillah — Pejuang dakwah, pendidikan Islam, & kemaslahatan umat.',
  '8. Ibnu Sabil — Musafir yang kehabisan bekal dalam perjalanan ketaatan.',
];

interface ZakatViewProps {
  initialMode?: 'calculator' | 'info';
}

export function ZakatView({ initialMode = 'calculator' }: ZakatViewProps) {
  const [viewMode, setViewMode] = useState<'calculator' | 'info'>(initialMode);
  const [tab, setTab] = useState<ZakatCategoryId>('perdagangan');
  const [goldPrice, setGoldPrice] = useState(1500000);
  const [history, setHistory] = useState<ZakatHistoryEntry[]>(loadZakatHistory);

  // Form states across 8 zakat calculators
  const [modalUsaha, setModalUsaha] = useState(150000000);
  const [keuntungan, setKeuntungan] = useState(40000000);
  const [piutang, setPiutang] = useState(0);
  const [hutangDagang, setHutangDagang] = useState(20000000);

  const [panenKg, setPanenKg] = useState(1200);
  const [irigasi, setIrigasi] = useState<'hujan' | 'buatan'>('buatan');
  const [hargaKg, setHargaKg] = useState(12000);

  const [emasGr, setEmasGr] = useState(100);
  const [perakGr, setPerakGr] = useState(0);

  const [kambing, setKambing] = useState(45);
  const [sapi, setSapi] = useState(0);

  const [panenTambak, setPanenTambak] = useState(160000000);
  const [biayaTambak, setBiayaTambak] = useState(25000000);

  const [asetLancar, setAsetLancar] = useState(300000000);
  const [kewajibanPendek, setKewajibanPendek] = useState(50000000);

  const [gaji, setGaji] = useState(12000000);
  const [bonus, setBonus] = useState(0);
  const [kebutuhanPokok, setKebutuhanPokok] = useState(0);
  const [periodeProfesi, setPeriodeProfesi] = useState<'bulanan' | 'tahunan'>('bulanan');

  const [sewaProperti, setSewaProperti] = useState(180000000);
  const [biayaProperti, setBiayaProperti] = useState(20000000);

  const calc = useMemo(
    () =>
      calculateZakatResult({
        tab,
        goldPricePerGram: goldPrice,
        modalUsaha,
        keuntungan,
        piutangLancar: piutang,
        hutangJatuhTempo: hutangDagang,
        hasilPanenKg: panenKg,
        jenisIrigasi: irigasi,
        hargaHasilPerKg: hargaKg,
        beratEmasGram: emasGr,
        beratPerakGram: perakGr,
        jumlahKambing: kambing,
        jumlahSapi: sapi,
        nilaiPanenTambak: panenTambak,
        biayaOperasionalTambak: biayaTambak,
        asetLancar,
        kewajibanJangkaPendek: kewajibanPendek,
        gajiBulanan: gaji,
        penghasilanLain: bonus,
        pengeluaranPokok: kebutuhanPokok,
        periodeProfesi,
        pendapatanSewaTahun: sewaProperti,
        biayaPerawatanProperti: biayaProperti,
      }),
    [
      asetLancar,
      biayaProperti,
      biayaTambak,
      bonus,
      emasGr,
      gaji,
      goldPrice,
      hargaKg,
      hutangDagang,
      irigasi,
      kambing,
      kebutuhanPokok,
      keuntungan,
      kewajibanPendek,
      modalUsaha,
      panenKg,
      panenTambak,
      perakGr,
      periodeProfesi,
      piutang,
      sapi,
      sewaProperti,
      tab,
    ]
  );

  const saveCalcHistory = () => {
    const label = ZAKAT_TABS.find((t) => t.id === tab)?.label ?? tab;
    const entry: ZakatHistoryEntry = {
      id: `zk_${Date.now()}`,
      categoryLabel: `Zakat ${label}`,
      amountIdr: calc.zakatRupiah,
      summary: calc.note,
      wajib: calc.wajib,
      savedAt: new Date().toISOString(),
    };
    const next = [entry, ...history].slice(0, 15);
    setHistory(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ZAKAT_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">Zakat &amp; Sedekah</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            Kalkulator 8 jenis zakat (termasuk Zakat Tani &amp; Ternak serta Zakat Emas / Mal) berdasarkan harga emas terkini.
          </p>
        </div>

        <div
          className="inline-grid grid-cols-2 rounded-full p-1 border"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <button
            type="button"
            onClick={() => setViewMode('calculator')}
            className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: viewMode === 'calculator' ? 'var(--nashira-primary)' : 'transparent',
              color: viewMode === 'calculator' ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
            }}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Kalkulator (8)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('info')}
            className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: viewMode === 'info' ? 'var(--nashira-primary)' : 'transparent',
              color: viewMode === 'info' ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
            }}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Panduan 8 Asnaf</span>
          </button>
        </div>
      </div>

      {viewMode === 'info' ? (
        <div className="space-y-4">
          <div
            className="rounded-3xl border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <h3 className="text-base font-bold">Perbedaan Zakat, Infaq &amp; Sedekah</h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              <strong>Zakat</strong> adalah kewajiban syar’i dengan nisab dan kadar tertentu (2,5%–10%) bagi delapan golongan penerima (asnaf).{' '}
              <strong>Infaq</strong> dan <strong>Sedekah</strong> bersifat sukarela tanpa batas nisab minimal untuk menolong sesama, masjid, maupun keluarga yang membutuhkan.
            </p>
            <button
              type="button"
              onClick={() => setViewMode('calculator')}
              className="nashira-tap min-h-[40px] px-4 rounded-full text-xs font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
            >
              Hitung Zakat Saya Sekarang →
            </button>
          </div>

          <div
            className="rounded-3xl border p-5 space-y-2.5"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <h3 className="text-sm font-bold">8 Asnaf Mustahik Zakat (QS. At-Taubah: 60)</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {EIGHT_ASNAF.map((row) => (
                <li key={row}>{row}</li>
              ))}
            </ul>
            <div
              className="rounded-2xl border p-3 text-[11px] leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              Salurkan zakat secara langsung kepada mustahik sekitar atau melalui LAZISNU / BAZNAS resmi di wilayah Anda.
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Editable Gold Price */}
          <div
            className="rounded-2xl border p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div>
              <span className="font-bold">Acuan Harga Emas / gram:</span>{' '}
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                (Nisab 85g = {formatRupiah(85 * goldPrice)})
              </span>
            </div>
            <input
              type="number"
              min={500000}
              step={50000}
              value={goldPrice}
              onChange={(e) => setGoldPrice(Math.max(1000, Number(e.target.value) || 0))}
              aria-label="Harga emas per gram rupiah"
              className="w-40 min-h-[36px] px-3 rounded-xl border font-bold tabular-nums text-right"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
          </div>

          {/* 8 Category Tabs */}
          <div className="flex flex-wrap gap-1.5">
            {ZAKAT_TABS.map((tItem) => {
              const active = tab === tItem.id;
              return (
                <button
                  key={tItem.id}
                  type="button"
                  onClick={() => setTab(tItem.id)}
                  className="min-h-[36px] px-3 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface-container)',
                    borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {tItem.label}
                </button>
              );
            })}
          </div>

          {/* Concise Rules Summary + Dynamic Inputs */}
          <div
            className="rounded-3xl border p-4 sm:p-5 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div
              className="rounded-2xl border p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              <strong>Ketentuan:</strong> {calc.nisabDesc}
            </div>

            {tab === 'perdagangan' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Modal Usaha Berputar (Rp)" value={modalUsaha} onChange={setModalUsaha} />
                <NumField label="Keuntungan Bersih (Rp)" value={keuntungan} onChange={setKeuntungan} />
                <NumField label="Piutang Lancar (Rp)" value={piutang} onChange={setPiutang} />
                <NumField label="Hutang Jatuh Tempo (Rp)" value={hutangDagang} onChange={setHutangDagang} />
              </div>
            )}

            {tab === 'pertanian' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <NumField label="Berat Hasil Panen (Kg)" value={panenKg} onChange={setPanenKg} />
                <NumField label="Harga Jual / Kg (Rp)" value={hargaKg} onChange={setHargaKg} />
                <label className="block space-y-1">
                  <span className="font-semibold">Jenis Pengairan</span>
                  <select
                    value={irigasi}
                    onChange={(e) => setIrigasi(e.target.value as 'hujan' | 'buatan')}
                    className="w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold"
                    style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                  >
                    <option value="buatan">Irigasi Berbiaya (5%)</option>
                    <option value="hujan">Tadah Hujan (10%)</option>
                  </select>
                </label>
              </div>
            )}

            {tab === 'emas-perak' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Berat Emas Simpanan (gram)" value={emasGr} onChange={setEmasGr} />
                <NumField label="Berat Perak Simpanan (gram)" value={perakGr} onChange={setPerakGr} />
              </div>
            )}

            {tab === 'peternakan' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Jumlah Kambing / Domba (ekor)" value={kambing} onChange={setKambing} />
                <NumField label="Jumlah Sapi / Kerbau (ekor)" value={sapi} onChange={setSapi} />
              </div>
            )}

            {tab === 'tambak' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Nilai Penjualan Panen Tambak (Rp)" value={panenTambak} onChange={setPanenTambak} />
                <NumField label="Biaya Operasional & Pakan (Rp)" value={biayaTambak} onChange={setBiayaTambak} />
              </div>
            )}

            {tab === 'perusahaan' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Total Aset Lancar Perusahaan (Rp)" value={asetLancar} onChange={setAsetLancar} />
                <NumField label="Kewajiban Jangka Pendek (Rp)" value={kewajibanPendek} onChange={setKewajibanPendek} />
              </div>
            )}

            {tab === 'profesi' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Penghasilan Utama (Rp)" value={gaji} onChange={setGaji} />
                <NumField label="Penghasilan Tambahan / Bonus (Rp)" value={bonus} onChange={setBonus} />
                <NumField label="Kebutuhan Pokok & Cicilan Wajib (Rp)" value={kebutuhanPokok} onChange={setKebutuhanPokok} />
                <label className="block space-y-1">
                  <span className="font-semibold">Periode Hitung</span>
                  <select
                    value={periodeProfesi}
                    onChange={(e) => setPeriodeProfesi(e.target.value as 'bulanan' | 'tahunan')}
                    className="w-full min-h-[40px] px-3 rounded-xl border text-xs font-semibold"
                    style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                  >
                    <option value="bulanan">Bulanan</option>
                    <option value="tahunan">Tahunan (12 Bulan)</option>
                  </select>
                </label>
              </div>
            )}

            {tab === 'properti' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <NumField label="Pendapatan Sewa / Hasil Properti (Rp)" value={sewaProperti} onChange={setSewaProperti} />
                <NumField label="Biaya Perawatan & Pajak Tahunan (Rp)" value={biayaProperti} onChange={setBiayaProperti} />
              </div>
            )}

            {/* Result Card */}
            <div
              className="rounded-2xl border p-4 space-y-2"
              style={{
                backgroundColor: calc.wajib
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                borderColor: calc.wajib ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: calc.wajib
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider">
                  {calc.wajib ? 'Wajib Zakat' : 'Belum Wajib Zakat'}
                </span>
                <span className="text-xs tabular-nums">
                  Dasar Harta: {formatRupiah(calc.dasarPerhitungan)}
                </span>
              </div>
              <div className="text-2xl font-extrabold tabular-nums">
                {formatRupiah(calc.zakatRupiah)}
              </div>
              <p className="text-xs leading-relaxed opacity-90">{calc.note}</p>

              <button
                type="button"
                onClick={saveCalcHistory}
                className="nashira-tap min-h-[38px] px-4 rounded-full text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                Simpan ke Riwayat Lokal
              </button>
            </div>
          </div>

          {history.length > 0 && (
            <section
              className="rounded-3xl border p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <History className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
                  <span>Riwayat Hitung Zakat ({history.length})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHistory([]);
                    if (typeof window !== 'undefined') {
                      window.localStorage.removeItem(ZAKAT_HISTORY_KEY);
                    }
                  }}
                  className="text-xs inline-flex items-center gap-1 cursor-pointer"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Bersihkan</span>
                </button>
              </div>
              <div className="space-y-1.5">
                {history.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">{h.categoryLabel}</div>
                      <div className="text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                        {h.summary}
                      </div>
                    </div>
                    <span className="font-bold tabular-nums shrink-0">
                      {formatRupiah(h.amountIdr)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <span className="font-semibold">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      />
    </label>
  );
}

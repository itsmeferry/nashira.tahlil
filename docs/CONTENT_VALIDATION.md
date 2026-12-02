# Kebijakan Validasi Konten Keagamaan NASHIRA

Dokumen ini memastikan integritas, akurasi, dan keabsahan seluruh teks keagamaan pada empat koleksi bacaan (`mc`, `yasin`, `tahlil`, `doa`).

## 1. Aturan Keamanan & Sumber Konten
- **Kejelasan Rujukan & Tinjauan Manusia**: Seluruh teks Al-Qur'an, doa Arab, transliterasi Latin, terjemahan, maupun susunan amaliyah tahlil wajib mencantumkan sumber rujukan yang jelas serta melalui tinjauan penanggung jawab sebelum dipromosikan ke status `approved` atau `published`.
- **Pemisahan Teks Baku vs Adat Lokal**: Bagian kebiasaan lokal (misalnya variasi pengantar tawassul, ulangan dzikir tertentu, atau naskah pembawa acara warga) ditandai terpisah dari ayat Al-Qur'an dan doa ma'tsur melalui `sectionType` (`quran`, `established_prayer`, `customary_local`, `mc_stage`).
- **Templat Skema Struktural**: Berkas `content/*/template.json` tetap dipertahankan sebagai templat dasar berstatus `draft` / `pending` untuk pengujian kontrak skema JSON.

## 2. Status Pengisian Korpus Bacaan (`0.0.5-beta`)
Korpus aktif aplikasi (`src/data/mcDoaData.ts`, `src/data/yasinData.ts`, `src/data/tahlilData.ts`) kini telah diisi secara utuh dan lengkap pada status **`review_required`** (menunggu peninjauan urutan akhir oleh Pemilik):

| Kategori | Jumlah | Sumber Rujukan | Status |
|---|---|---|---|
| **Pembawa Acara (`mc`)** | 10 tahap | Pedoman MC Tahlil Warga NASHIRA | `review_required` (naskah lengkap) |
| **Surah Yasin (`yasin`)** | 83 ayat (1–83) | Mushaf Utsmani Standar Indonesia & Terjemahan Kemenag RI | `review_required` (Arab berharakat, Latin, Terjemahan) |
| **Bacaan Tahlil (`tahlil`)** | 12 bagian | Susunan Tahlil Tradisi Amaliyah Indonesia / Majmu’ Syarif | `review_required` (Arab berharakat, Latin, Terjemahan, hitungan dzikir) |
| **Doa Penutup (`doa`)** | 7 bagian | Rangkaian Doa Tahlil & Doa Arwah Indonesia | `review_required` (Arab berharakat, Latin, Terjemahan) |

## 3. Alur Status Konten
`draft` → `review_required` → `approved` → `published` → `superseded`

Sebuah record konten **tidak boleh** berstatus `approved` atau `published` selama salah satu dari lima pemeriksaan di bawah ini masih `pending`:
1. `validation.arabic` — Kecocokan huruf Arab dan batas ayat/bagian terhadap mushaf/kitab rujukan.
2. `validation.harakat` — Kelengkapan syakal/harakat serta tidak adanya pemotongan glif (*diacritic clipping*).
3. `validation.latin` — Konsistensi kaidah transliterasi Latin dan keterbacaan jamaah.
4. `validation.translation` — Kesesuaian terjemahan Bahasa Indonesia dengan sumber resmi (mis. Terjemahan Kemenag RI).
5. `validation.sequence` — Persetujuan urutan oleh Pemilik / peninjau komunitas (`pending` → `verified` saat penandatanganan akhir).

## 4. Jejak Audit
Setiap record wajib mencatat `source.name`, `source.reference`, `source.edition`, `validation.reviewer`, `validation.reviewedAt`, dan `contentVersion`.

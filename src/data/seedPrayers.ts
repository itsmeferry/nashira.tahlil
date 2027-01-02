import type { PrayerReactionCounts, PrayerRequestItem } from '../services/prayerRoomUtils';
import type { AvatarFrameId } from '../components/profile/avatarFrames';

export interface SeedCommentEntry {
  id: string;
  authorId: string;
  authorName: string;
  authorFrameId: AvatarFrameId;
  isVerified: boolean;
  content: string;
  createdAtMs: number;
  isDummy?: boolean;
  seedSource?: string;
}

export const DUMMY_PRAYER_SEED_SOURCE = 'nashira-dummy';

const NOW = Date.now();
const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

function makeDayKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function makeReactionCounts(
  aamiin: number,
  doa: number,
  berkah: number
): PrayerReactionCounts {
  return { aamiin, doa, berkah };
}

function makeComment(
  prayerId: string,
  idx: number,
  authorName: string,
  content: string,
  createdAtMs: number,
  authorFrameId: AvatarFrameId = 'none',
  isVerified = false
): SeedCommentEntry {
  return {
    id: `${prayerId}_c${idx}`,
    authorId: `seed_cmt_u_${idx}_${prayerId.slice(-2)}`,
    authorName,
    authorFrameId,
    isVerified,
    content,
    createdAtMs,
    isDummy: true,
    seedSource: DUMMY_PRAYER_SEED_SOURCE,
  };
}

/**
 * Curated polite comment threads for seed prayers.
 * Every seed prayer's commentCount is derived strictly from this map so counts always match opened threads.
 */
export const SEED_PRAYER_COMMENTS: Record<string, ReadonlyArray<SeedCommentEntry>> = {
  seed_doa_01: [
    makeComment('seed_doa_01', 1, 'Hj. Maryam', 'Aamiin ya Rabbal Alamin. Al-Fatihah dikirim untuk beliau.', NOW - 19 * MIN, 'emerald-minimal'),
    makeComment('seed_doa_01', 2, 'Ustadz Hasan', 'Semoga dilapangkan alam kuburnya dan ditempatkan bersama orang-orang shalih.', NOW - 14 * MIN, 'khatam-majelis'),
    makeComment('seed_doa_01', 3, 'Ratna Dewi', 'Al-Fatihah… turut mendoakan dari Sidoarjo.', NOW - 7 * MIN),
  ],
  seed_doa_02: [
    makeComment('seed_doa_02', 1, 'dr. Arif Nugroho', 'Semoga lekas sembuh dan diberi kekuatan bagi keluarga yang mendampingi.', NOW - 64 * MIN, 'emerald-minimal'),
    makeComment('seed_doa_02', 2, 'Siti Fatimah', 'Syafakallah syifaan ajilan, semoga segera pulih sempurna 🤲', NOW - 51 * MIN),
    makeComment('seed_doa_02', 3, 'Darmawan', 'Aamiin ya Allah, semoga diangkat segala penyakit beliau.', NOW - 38 * MIN, 'istiqomah-dzikir'),
    makeComment('seed_doa_02', 4, 'Nadia Putri', 'InsyaAllah mustajab, tetap semangat merawat ayahanda.', NOW - 21 * MIN),
  ],
  seed_doa_03: [
    makeComment('seed_doa_03', 1, 'Firdaus Maulana', 'Semoga dipermudah & berkah seluruh proses skripsinya.', NOW - 115 * MIN),
    makeComment('seed_doa_03', 2, 'Zahra Aini', 'Aamiin ya Rabbal Alamin 🤲 semoga lulus dengan hasil terbaik.', NOW - 92 * MIN, 'cahaya-tilawah'),
  ],
  seed_doa_04: [
    makeComment('seed_doa_04', 1, 'Agus Salim', 'Fi amanillah, semoga selamat sampai tujuan tanpa halangan.', NOW - 205 * MIN),
    makeComment('seed_doa_04', 2, 'Sri Wahyuni', 'Aamiin, hati-hati di jalan dan perbanyak istirahat bila lelah.', NOW - 170 * MIN),
  ],
  seed_doa_05: [
    makeComment('seed_doa_05', 1, 'H. Lukman', 'Al-Fatihah dikirim untuk Almarhum H. Sutrisno.', NOW - 4 * HOUR - 35 * MIN, 'khatam-majelis'),
    makeComment('seed_doa_05', 2, 'Endah Lestari', 'Semoga amal ibadah beliau diterima di sisi Allah SWT.', NOW - 4 * HOUR - 10 * MIN),
    makeComment('seed_doa_05', 3, 'Ridwan Kamiluddin', 'Aamiin ya Rabbal Alamin, semoga keluarga diberi kesabaran.', NOW - 3 * HOUR - 45 * MIN),
  ],
  seed_doa_06: [
    makeComment('seed_doa_06', 1, 'Umi Kalsum', 'Aamiin ya Allah, semoga dibukakan pintu rezeki dari arah tak disangka.', NOW - 6 * HOUR, 'cahaya-tilawah'),
    makeComment('seed_doa_06', 2, 'Bambang Tri', 'Semoga dipermudah & berkah dalam setiap ikhtiarnya.', NOW - 5 * HOUR - 35 * MIN),
    makeComment('seed_doa_06', 3, 'Lestari Wulan', 'InsyaAllah mustajab, terus bersabar dan tawakal.', NOW - 5 * HOUR - 5 * MIN),
  ],
  seed_doa_07: [
    makeComment('seed_doa_07', 1, 'H. Syamsudin', 'Aamiin, semoga majelis warga selalu guyub dan membawa keberkahan.', NOW - 7 * HOUR - 20 * MIN, 'emerald-minimal'),
    makeComment('seed_doa_07', 2, 'Aisyah Rahma', 'Alhamdulillah, doa baik untuk seluruh pengurus majelis.', NOW - 6 * HOUR - 45 * MIN),
  ],
  seed_doa_08: [
    makeComment('seed_doa_08', 1, 'Bunda Salma', 'Semoga lekas sembuh adiknya dan kembali ceria.', NOW - 9 * HOUR - 30 * MIN),
    makeComment('seed_doa_08', 2, 'Taufik Hidayat', 'Aamiin ya Rabbal Alamin 🤲 semoga segera sehat wal afiat.', NOW - 8 * HOUR - 55 * MIN),
    makeComment('seed_doa_08', 3, 'Kartika Sari', 'Syafakallah, semoga malam ini bisa tidur nyenyak.', NOW - 8 * HOUR - 10 * MIN),
  ],
  seed_doa_09: [
    makeComment('seed_doa_09', 1, 'Ilham Saputra', 'Aamiin, semoga seluruh warga terdampak selalu dilindungi Allah.', NOW - 11 * HOUR - 30 * MIN, 'istiqomah-dzikir'),
    makeComment('seed_doa_09', 2, 'Rahmawati', 'Semoga banjir cepat surut dan cuaca kembali teduh.', NOW - 10 * HOUR - 50 * MIN),
  ],
  seed_doa_10: [
    makeComment('seed_doa_10', 1, 'H. Abdullah', 'Al-Fatihah dikirim untuk Almarhumah Winarsih binti Wagimun Ali.', NOW - 14 * HOUR - 25 * MIN, 'khatam-majelis'),
    makeComment('seed_doa_10', 2, 'Fitriani', 'Aamiin ya Allah, semoga beliau tenang di sisi-Nya.', NOW - 13 * HOUR - 40 * MIN),
    makeComment('seed_doa_10', 3, 'Wahyudi', 'Turut mendoakan semoga husnul khatimah dan dilapangkan kuburnya.', NOW - 12 * HOUR - 55 * MIN),
  ],
  seed_doa_11: [
    makeComment('seed_doa_11', 1, 'Dimas Arya', 'Barakallahu lakuma, semoga lancar sampai hari H.', NOW - 17 * HOUR - 20 * MIN),
    makeComment('seed_doa_11', 2, 'Intan Permata', 'Aamiin ya Rabbal Alamin, semoga sakinah mawaddah warahmah.', NOW - 16 * HOUR - 45 * MIN, 'emerald-minimal'),
    makeComment('seed_doa_11', 3, 'H. Munawar', 'Semoga diberkahi rumah tangganya dunia dan akhirat.', NOW - 16 * HOUR - 5 * MIN),
  ],
  seed_doa_12: [
    makeComment('seed_doa_12', 1, 'Anisa Nur', 'Semoga ibunda selalu sehat dan panjang umur dalam ketaatan.', NOW - 20 * HOUR - 15 * MIN),
    makeComment('seed_doa_12', 2, 'Yusuf Efendi', 'Aamiin ya Rabbal Alamin 🤲', NOW - 19 * HOUR - 40 * MIN),
  ],
  seed_doa_13: [
    makeComment('seed_doa_13', 1, 'Iqbal Hakim', 'Aamiin, semoga Allah selalu menjaga semangat tilawah kita.', NOW - 23 * HOUR - 15 * MIN, 'cahaya-tilawah'),
  ],
  seed_doa_14: [
    makeComment('seed_doa_14', 1, 'Maya Puspita', 'Semoga suami selalu dalam lindungan Allah di perantauan.', NOW - 27 * HOUR - 15 * MIN),
    makeComment('seed_doa_14', 2, 'Samsul Arifin', 'Aamiin ya Allah, berkah untuk seluruh keluarga.', NOW - 26 * HOUR - 30 * MIN),
  ],
  seed_doa_15: [
    makeComment('seed_doa_15', 1, 'Hj. Rohmah', 'InsyaAllah mustajab dan segera dimudahkan ke Tanah Suci.', NOW - 31 * HOUR - 10 * MIN, 'khatam-majelis'),
    makeComment('seed_doa_15', 2, 'Faisal Akbar', 'Aamiin, semoga menjadi tamu Allah yang mabrur.', NOW - 30 * HOUR - 25 * MIN),
    makeComment('seed_doa_15', 3, 'Dina Marlina', 'Semoga dipermudah & berkah rezekinya sekeluarga.', NOW - 29 * HOUR - 45 * MIN),
    makeComment('seed_doa_15', 4, 'H. Zainal', 'Aamiin ya Rabbal Alamin 🤲 ikut mengaminkan.', NOW - 28 * HOUR - 50 * MIN),
  ],
  seed_doa_16: [
    makeComment('seed_doa_16', 1, 'Rofiqi', 'Al-Fatihah dikirim untuk almarhum kakek tercinta.', NOW - 34 * HOUR - 20 * MIN),
    makeComment('seed_doa_16', 2, 'Suryani', 'Aamiin ya Allah, semoga diampuni segala khilaf beliau.', NOW - 33 * HOUR - 40 * MIN),
  ],
  seed_doa_17: [
    makeComment('seed_doa_17', 1, 'Eko Prasetyo', 'Semoga lekas sembuh dan hasil pemeriksaannya baik.', NOW - 37 * HOUR - 15 * MIN),
    makeComment('seed_doa_17', 2, 'Nurjanah', 'Aamiin ya Rabbal Alamin 🤲', NOW - 36 * HOUR - 30 * MIN),
    makeComment('seed_doa_17', 3, 'H. Darwis', 'Tetap tenang dan perbanyak dzikir, InsyaAllah ada kesembuhan.', NOW - 35 * HOUR - 50 * MIN, 'istiqomah-dzikir'),
  ],
  seed_doa_18: [
    makeComment('seed_doa_18', 1, 'Putri Amelia', 'Semoga dipermudah & berkah usaha kuliner yang baru dibuka.', NOW - 40 * HOUR - 10 * MIN),
    makeComment('seed_doa_18', 2, 'Rudi Hartono', 'Aamiin, semoga selalu ramai dan membawa manfaat untuk karyawan.', NOW - 39 * HOUR - 25 * MIN),
  ],
  seed_doa_19: [
    makeComment('seed_doa_19', 1, 'Kholilurrahman', 'Semoga selamat sampai Makkah dan pulang sebagai haji mabrur.', NOW - 43 * HOUR - 20 * MIN, 'khatam-majelis'),
    makeComment('seed_doa_19', 2, 'Halimah', 'Aamiin ya Rabbal Alamin, titip doa dari tanah air.', NOW - 42 * HOUR - 45 * MIN),
  ],
  seed_doa_20: [
    makeComment('seed_doa_20', 1, 'Siti Zubaidah', 'Al-Fatihah dikirim untuk beliau.', NOW - 46 * HOUR - 30 * MIN),
  ],
  seed_doa_21: [
    makeComment('seed_doa_21', 1, 'Bagus Setiawan', 'InsyaAllah mustajab, semoga diberi pekerjaan yang paling berkah.', NOW - 49 * HOUR - 10 * MIN),
    makeComment('seed_doa_21', 2, 'Novianti', 'Aamiin, jangan patah semangat, rezeki tak pernah tertukar.', NOW - 48 * HOUR - 30 * MIN),
    makeComment('seed_doa_21', 3, 'Zaki Mubarak', 'Semoga wawancara besok diberi kelancaran dan ketenangan.', NOW - 47 * HOUR - 55 * MIN),
  ],
  seed_doa_22: [
    makeComment('seed_doa_22', 1, 'drg. Melati', 'Semoga proses persalinan lancar, ibu dan bayi sehat selalu.', NOW - 52 * HOUR - 20 * MIN, 'emerald-minimal'),
    makeComment('seed_doa_22', 2, 'Hasanuddin', 'Aamiin ya Rabbal Alamin 🤲 semoga lahir anak yang shalih/shalihah.', NOW - 51 * HOUR - 40 * MIN),
  ],
  seed_doa_23: [
    makeComment('seed_doa_23', 1, 'Siti Khadijah', 'Semoga dipermudah & berkah dalam membimbing santri TPQ.', NOW - 55 * HOUR - 15 * MIN),
    makeComment('seed_doa_23', 2, 'Abdul Aziz', 'Aamiin, semoga menjadi amal jariyah tanpa putus.', NOW - 54 * HOUR - 30 * MIN, 'cahaya-tilawah'),
  ],
  seed_doa_24: [
    makeComment('seed_doa_24', 1, 'Tania Kusuma', 'Semoga lekas sembuh dan kuat menjalani masa fisioterapi.', NOW - 58 * HOUR - 15 * MIN),
    makeComment('seed_doa_24', 2, 'Fadliansyah', 'Aamiin ya Allah, Allah angkat rasa sakitnya.', NOW - 57 * HOUR - 40 * MIN),
  ],
  seed_doa_25: [
    makeComment('seed_doa_25', 1, 'H. Mukhlis', 'Al-Fatihah dikirim untuk almarhumah nenek.', NOW - 61 * HOUR - 25 * MIN),
    makeComment('seed_doa_25', 2, 'Rina Marliani', 'Aamiin, semoga diterangkan kuburnya.', NOW - 60 * HOUR - 40 * MIN),
  ],
  seed_doa_26: [
    makeComment('seed_doa_26', 1, 'Aldi Kurniawan', 'Semoga perjalanan laut selalu aman dan tenang ombaknya.', NOW - 64 * HOUR - 20 * MIN),
    makeComment('seed_doa_26', 2, 'Sulastri', 'Aamiin ya Rabbal Alamin 🤲', NOW - 63 * HOUR - 35 * MIN),
  ],
  seed_doa_27: [
    makeComment('seed_doa_27', 1, 'Wiwik Handayani', 'Semoga segera diberi keturunan yang penyejuk mata.', NOW - 67 * HOUR - 20 * MIN),
    makeComment('seed_doa_27', 2, 'Imam Ghazali', 'InsyaAllah mustajab, terus saling menguatkan dalam doa.', NOW - 66 * HOUR - 40 * MIN, 'istiqomah-dzikir'),
    makeComment('seed_doa_27', 3, 'Salsa Bila', 'Aamiin ya Allah, ikut mengaminkan dengan tulus.', NOW - 66 * HOUR - 5 * MIN),
  ],
  seed_doa_28: [
    makeComment('seed_doa_28', 1, 'Fatimah Zahra', 'Aamiin ya Rabbal Alamin, semoga ukhuwah kita selalu terjaga.', NOW - 70 * HOUR - 15 * MIN),
    makeComment('seed_doa_28', 2, 'Rahmat Hidayat', 'Semoga hati kita dibersihkan dari iri dan dengki.', NOW - 69 * HOUR - 40 * MIN, 'emerald-minimal'),
  ],
  seed_doa_29: [
    makeComment('seed_doa_29', 1, 'Hendra Kusuma', 'Aamiin, semoga diberi ketenangan hati dan jalan keluar terbaik.', NOW - 73 * HOUR - 10 * MIN),
    makeComment('seed_doa_29', 2, 'Fitria Rahma', 'Semoga dipermudah & berkah urusannya.', NOW - 72 * HOUR - 30 * MIN),
  ],
  seed_doa_30: [
    makeComment('seed_doa_30', 1, 'Hj. Salmiati', 'Al-Fatihah dikirim untuk almarhum Bapak Suryadi.', NOW - 76 * HOUR - 15 * MIN),
    makeComment('seed_doa_30', 2, 'Muhammad Rizki', 'Aamiin ya Rabbal Alamin, semoga husnul khatimah.', NOW - 75 * HOUR - 35 * MIN),
  ],
  seed_doa_31: [
    makeComment('seed_doa_31', 1, 'Siti Aminah', 'Semoga lekas sembuh mata beliau dan kembali jelas melihat.', NOW - 79 * HOUR - 20 * MIN),
    makeComment('seed_doa_31', 2, 'Budi Utomo', 'Aamiin, semoga operasinya lancar tanpa komplikasi.', NOW - 78 * HOUR - 40 * MIN),
  ],
  seed_doa_32: [
    makeComment('seed_doa_32', 1, 'Hj. Khadijah', 'Aamiin, semoga istiqamah tilawahnya sekeluarga.', NOW - 82 * HOUR - 20 * MIN, 'cahaya-tilawah'),
    makeComment('seed_doa_32', 2, 'Fauzan Azima', 'Semoga setiap huruf Al-Qur’an menjadi cahaya di rumah.', NOW - 81 * HOUR - 35 * MIN),
  ],
};

interface RawSeedPrayer {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorFrameId: AvatarFrameId;
  isVerified: boolean;
  isAnonymous: boolean;
  locationLabel: string;
  category: PrayerRequestItem['category'];
  deceasedName?: string;
  content: string;
  reactions: PrayerReactionCounts;
  offsetMs: number;
}

const RAW_SEED_PRAYERS: ReadonlyArray<RawSeedPrayer> = [
  {
    id: 'seed_doa_01', authorId: 'seed_user_01', authorName: 'Ahmad Fauzi', authorUsername: 'ahmadfauzi', authorFrameId: 'emerald-minimal', isVerified: false, isAnonymous: false, locationLabel: 'Kota Malang', category: 'al-fatihah', deceasedName: 'Almarhumah Hj. Siti Aminah binti Rahman',
    content: 'Mohon keikhlasannya untuk membacakan Surah Al-Fatihah bagi Almarhumah Hj. Siti Aminah binti Rahman. Semoga diampuni segala khilafnya, dilapangkan kuburnya, dan ditempatkan di sisi terbaik Allah SWT. Aamiin.',
    reactions: makeReactionCounts(18, 6, 4), offsetMs: 25 * MIN,
  },
  {
    id: 'seed_doa_02', authorId: 'seed_user_02', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Surabaya', category: 'kesembuhan',
    content: 'Mohon doa kesembuhan untuk ayahanda kami yang sedang dirawat di rumah sakit. Semoga Allah SWT mengangkat penyakitnya, menguatkan hatinya, dan mengembalikan kesehatan beliau dengan sempurna. Aamiin.',
    reactions: makeReactionCounts(24, 12, 6), offsetMs: 1 * HOUR + 15 * MIN,
  },
  {
    id: 'seed_doa_03', authorId: 'seed_user_03', authorName: 'Nurul Hidayah', authorFrameId: 'cahaya-tilawah', isVerified: false, isAnonymous: false, locationLabel: 'Yogyakarta', category: 'hajat',
    content: 'Mohon doanya agar dimudahkan urusan ujian akhir dan proses skripsi bulan ini, serta diberikan ilmu yang bermanfaat bagi keluarga dan umat. Aamiin.',
    reactions: makeReactionCounts(11, 5, 3), offsetMs: 2 * HOUR + 10 * MIN,
  },
  {
    id: 'seed_doa_04', authorId: 'seed_user_04', authorName: 'Budi Santoso', authorFrameId: 'istiqomah-dzikir', isVerified: false, isAnonymous: false, locationLabel: 'Bandung', category: 'keselamatan',
    content: 'Mohon doa keselamatan dan kelancaran untuk keluarga besar kami yang sedang menempuh perjalanan pulang kampung malam ini. Semoga Allah menjaga setiap langkah dalam rahmat-Nya. Aamiin.',
    reactions: makeReactionCounts(13, 6, 4), offsetMs: 3 * HOUR + 40 * MIN,
  },
  {
    id: 'seed_doa_05', authorId: 'seed_user_05', authorName: 'Rina Kurniawati', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Semarang', category: 'al-fatihah', deceasedName: 'Almarhum H. Sutrisno bin Karsono',
    content: 'Mohon hadiah Surah Al-Fatihah untuk Almarhum H. Sutrisno bin Karsono dalam peringatan 40 hari wafatnya. Semoga amal ibadah beliau diterima dan diberi tempat terbaik di Jannah. Aamiin.',
    reactions: makeReactionCounts(22, 8, 5), offsetMs: 5 * HOUR,
  },
  {
    id: 'seed_doa_06', authorId: 'seed_user_06', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Jakarta Selatan', category: 'hajat',
    content: 'Mohon titip doa agar Allah SWT membukakan pintu rezeki yang halal dan berkah, melunasi amanah yang sedang kami pikul, serta menenangkan hati sekeluarga. Aamiin.',
    reactions: makeReactionCounts(29, 13, 9), offsetMs: 6 * HOUR + 20 * MIN,
  },
  {
    id: 'seed_doa_07', authorId: 'seed_user_07', authorName: 'Ustadz Salman Hakim', authorFrameId: 'khatam-majelis', isVerified: false, isAnonymous: false, locationLabel: 'Surakarta', category: 'lainnya',
    content: 'Semoga majelis dzikir dan tahlil di lingkungan kita semua senantiasa istiqamah, guyub rukun, serta menjadi wasilah turunnya keberkahan bagi warga sekitar. Aamiin.',
    reactions: makeReactionCounts(17, 7, 7), offsetMs: 8 * HOUR,
  },
  {
    id: 'seed_doa_08', authorId: 'seed_user_08', authorName: 'Dewi Rahmawati', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Makassar', category: 'kesembuhan',
    content: 'Mohon doakan anak kami yang sedang pemulihan pasca demam agar segera pulih ceria kembali dan selalu berada dalam lindungan Allah SWT. Aamiin.',
    reactions: makeReactionCounts(16, 7, 4), offsetMs: 10 * HOUR,
  },
  {
    id: 'seed_doa_09', authorId: 'seed_user_09', authorName: 'Hendra Wijaya', authorFrameId: 'emerald-minimal', isVerified: false, isAnonymous: false, locationLabel: 'Medan', category: 'keselamatan',
    content: 'Mohon doa keselamatan bagi saudara-saudara kita yang sedang dilanda cuaca ekstrem dan banjir. Semoga segera diberi ketabahan, keamanan, serta perlindungan oleh Allah SWT. Aamiin.',
    reactions: makeReactionCounts(26, 11, 7), offsetMs: 12 * HOUR,
  },
  {
    id: 'seed_doa_10', authorId: 'seed_user_10', authorName: 'Syarifah Aulia', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Banjarmasin', category: 'al-fatihah', deceasedName: 'Almarhumah Winarsih binti Wagimun Ali',
    content: 'Mohon keikhlasan doa dan bacaan Surah Al-Fatihah untuk Almarhumah Winarsih binti Wagimun Ali. Semoga beliau diterima iman Islamnya dan dilapangkan alam kuburnya. Aamiin.',
    reactions: makeReactionCounts(24, 9, 6), offsetMs: 15 * HOUR,
  },
  {
    id: 'seed_doa_11', authorId: 'seed_user_11', authorName: 'Rizky Pratama', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Palembang', category: 'hajat',
    content: 'Mohon doa kelancaran menjelang akad nikah bulan depan. Semoga Allah menjadikan rumah tangga kami sakinah, mawaddah, warahmah, serta dikaruniai keturunan shalih dan shalihah. Aamiin.',
    reactions: makeReactionCounts(25, 10, 11), offsetMs: 18 * HOUR,
  },
  {
    id: 'seed_doa_12', authorId: 'seed_user_12', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Mataram', category: 'kesembuhan',
    content: 'Mohon titip doa kesembuhan untuk ibunda tercinta yang mulai sering lelah. Semoga Allah panjangkan usianya dalam ketaatan dan kesehatan yang baik. Aamiin.',
    reactions: makeReactionCounts(19, 8, 6), offsetMs: 21 * HOUR,
  },
  {
    id: 'seed_doa_13', authorId: 'seed_user_13', authorName: 'Fajar Ramadhan', authorFrameId: 'istiqomah-dzikir', isVerified: false, isAnonymous: false, locationLabel: 'Padang', category: 'lainnya',
    content: 'Mohon doanya agar kami tetap istiqamah membaca Al-Qur’an setiap hari meski di tengah kesibukan kerja, serta diberi kelapangan hati dalam setiap ujian. Aamiin.',
    reactions: makeReactionCounts(15, 7, 7), offsetMs: 24 * HOUR,
  },
  {
    id: 'seed_doa_14', authorId: 'seed_user_14', authorName: 'Laila Sari', authorFrameId: 'cahaya-tilawah', isVerified: false, isAnonymous: false, locationLabel: 'Pontianak', category: 'keselamatan',
    content: 'Mohon doa keselamatan dan keberkahan untuk suami yang sedang bertugas jauh di luar kota. Semoga Allah selalu melindungi dan mempertemukan kembali dalam keadaan sehat. Aamiin.',
    reactions: makeReactionCounts(13, 5, 4), offsetMs: 28 * HOUR,
  },
  {
    id: 'seed_doa_15', authorId: 'seed_user_15', authorName: 'H. Yusuf Mansyuruddin', authorFrameId: 'khatam-majelis', isVerified: false, isAnonymous: false, locationLabel: 'Denpasar', category: 'hajat',
    content: 'Mohon doa restu agar niat kami sekeluarga untuk menunaikan ibadah umrah tahun ini diberi kemudahan dan kelancaran rezeki dari Allah SWT. Aamiin.',
    reactions: makeReactionCounts(31, 14, 13), offsetMs: 32 * HOUR,
  },
  {
    id: 'seed_doa_16', authorId: 'seed_user_16', authorName: 'Danang Pratomo', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Sidoarjo', category: 'al-fatihah', deceasedName: 'Almarhum Mbah Karjo bin Marto',
    content: 'Mohon hadiah Surah Al-Fatihah untuk almarhum kakek kami Mbah Karjo bin Marto pada haul ke-3 beliau. Semoga tenang di sisi Allah dan menjadi penghuni surga-Nya. Aamiin.',
    reactions: makeReactionCounts(14, 6, 4), offsetMs: 35 * HOUR,
  },
  {
    id: 'seed_doa_17', authorId: 'seed_user_17', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Bogor', category: 'kesembuhan',
    content: 'Mohon doakan hasil pemeriksaan medis istri saya minggu ini menunjukkan kabar baik. Semoga Allah memberi ketenangan dan kesembuhan terbaik untuknya. Aamiin.',
    reactions: makeReactionCounts(21, 9, 5), offsetMs: 38 * HOUR,
  },
  {
    id: 'seed_doa_18', authorId: 'seed_user_18', authorName: 'Wulan Dari', authorFrameId: 'emerald-minimal', isVerified: false, isAnonymous: false, locationLabel: 'Cirebon', category: 'hajat',
    content: 'Mohon doa keberkahan atas ikhtiar usaha warung makan kecil keluarga kami. Semoga diberi kelancaran, pelanggan yang baik, dan rezeki yang membawa berkah. Aamiin.',
    reactions: makeReactionCounts(18, 6, 8), offsetMs: 41 * HOUR,
  },
  {
    id: 'seed_doa_19', authorId: 'seed_user_19', authorName: 'H. Abdul Rohim', authorFrameId: 'khatam-majelis', isVerified: false, isAnonymous: false, locationLabel: 'Gresik', category: 'keselamatan',
    content: 'Mohon doa keselamatan bagi rombongan jamaah yang bersiap mengikuti manasik dan perjalanan ibadah ke Tanah Suci. Semoga sehat, aman, dan mabrur. Aamiin.',
    reactions: makeReactionCounts(20, 8, 9), offsetMs: 44 * HOUR,
  },
  {
    id: 'seed_doa_20', authorId: 'seed_user_20', authorName: 'Maya Kartika', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Kediri', category: 'al-fatihah', deceasedName: 'Almarhumah Ibu Sumiati binti H. Nasir',
    content: 'Mohon bacakan Al-Fatihah untuk Almarhumah Ibu Sumiati binti H. Nasir. Semoga seluruh kebaikan beliau semasa hidup mengalirkan pahala tanpa putus. Aamiin.',
    reactions: makeReactionCounts(15, 7, 3), offsetMs: 47 * HOUR,
  },
  {
    id: 'seed_doa_21', authorId: 'seed_user_21', authorName: 'Farhan Alamsyah', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Tangerang', category: 'hajat',
    content: 'InsyaAllah besok ada wawancara kerja penting setelah beberapa bulan berikhtiar. Mohon doa agar lisan diberi ketenangan dan diterima di tempat terbaik yang berkah. Aamiin.',
    reactions: makeReactionCounts(22, 10, 5), offsetMs: 50 * HOUR,
  },
  {
    id: 'seed_doa_22', authorId: 'seed_user_22', authorName: 'Siti Aisyah', authorFrameId: 'cahaya-tilawah', isVerified: false, isAnonymous: false, locationLabel: 'Bekasi', category: 'keselamatan',
    content: 'Mohon doa kelancaran dan keselamatan menjelang persalinan anak kedua kami pekan depan. Semoga ibu dan buah hati sehat selamat tanpa kekurangan suatu apa pun. Aamiin.',
    reactions: makeReactionCounts(28, 12, 10), offsetMs: 53 * HOUR,
  },
  {
    id: 'seed_doa_23', authorId: 'seed_user_23', authorName: 'Ustadzah Halimah', authorFrameId: 'khatam-majelis', isVerified: false, isAnonymous: false, locationLabel: 'Pekanbaru', category: 'lainnya',
    content: 'Mohon doakan anak-anak santri TPQ di mushola kami agar semakin semangat mengaji, berbakti kepada orang tua, dan tumbuh menjadi generasi Qur’ani. Aamiin.',
    reactions: makeReactionCounts(23, 8, 11), offsetMs: 56 * HOUR,
  },
  {
    id: 'seed_doa_24', authorId: 'seed_user_24', authorName: 'Andi Wijaya', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Balikpapan', category: 'kesembuhan',
    content: 'Mohon doa kesembuhan untuk kakak kami yang sedang menjalani terapi pemulihan pasca cedera kaki. Semoga segera kuat berjalan kembali. Aamiin.',
    reactions: makeReactionCounts(14, 7, 3), offsetMs: 59 * HOUR,
  },
  {
    id: 'seed_doa_25', authorId: 'seed_user_25', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Lampung', category: 'al-fatihah', deceasedName: 'Almarhumah Hj. Ramlah binti Ismail',
    content: 'Mohon keikhlasan pembaca untuk menghadiahkan Surah Al-Fatihah bagi Almarhumah Hj. Ramlah binti Ismail. Semoga beliau diberi rahmat dan ampunan seluas-luasnya. Aamiin.',
    reactions: makeReactionCounts(19, 8, 5), offsetMs: 62 * HOUR,
  },
  {
    id: 'seed_doa_26', authorId: 'seed_user_26', authorName: 'Rama Saputra', authorFrameId: 'istiqomah-dzikir', isVerified: false, isAnonymous: false, locationLabel: 'Manado', category: 'keselamatan',
    content: 'Mohon doa keselamatan untuk ayah saya yang bertugas melaut mencari nafkah hari ini. Semoga ombak tenang dan selalu kembali pulang dengan selamat serta berkah. Aamiin.',
    reactions: makeReactionCounts(17, 9, 4), offsetMs: 65 * HOUR,
  },
  {
    id: 'seed_doa_27', authorId: 'seed_user_27', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Depok', category: 'hajat',
    content: 'Sudah lima tahun kami menanti hadirnya buah hati. Mohon ketulusan doa dari sahabat NASHIRA agar Allah menganugerahkan keturunan yang shalih dan shalihah di waktu terbaik-Nya. Aamiin.',
    reactions: makeReactionCounts(35, 16, 12), offsetMs: 68 * HOUR,
  },
  {
    id: 'seed_doa_28', authorId: 'seed_user_28', authorName: 'Gilang Ramadhan', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Banda Aceh', category: 'lainnya',
    content: 'Semoga Allah SWT senantiasa menjaga persaudaraan dan kedamaian umat di seluruh pelosok Nusantara, serta menjauhkan kita semua dari sifat iri dan dengki. Aamiin.',
    reactions: makeReactionCounts(15, 5, 6), offsetMs: 71 * HOUR,
  },
  {
    id: 'seed_doa_29', authorId: 'seed_user_29', authorName: 'Hamba Allah', authorFrameId: 'none', isVerified: false, isAnonymous: true, locationLabel: 'Jambi', category: 'lainnya',
    content: 'Mohon titip doa agar Allah melembutkan hati saya dalam menghadapi ujian keluarga ini, memberi kebijaksanaan dalam bersikap, dan menuntun kami ke jalan yang Engkau ridhai. Aamiin.',
    reactions: makeReactionCounts(18, 9, 5), offsetMs: 74 * HOUR,
  },
  {
    id: 'seed_doa_30', authorId: 'seed_user_30', authorName: 'Yuni Astuti', authorFrameId: 'emerald-minimal', isVerified: false, isAnonymous: false, locationLabel: 'Purwokerto', category: 'al-fatihah', deceasedName: 'Almarhum Bapak Suryadi bin Prawiro',
    content: 'Mohon kirimkan Surah Al-Fatihah untuk Almarhum Bapak Suryadi bin Prawiro yang sangat kami rindukan. Semoga beliau mendapat tempat terbaik di sisi Allah SWT. Aamiin.',
    reactions: makeReactionCounts(21, 7, 5), offsetMs: 77 * HOUR,
  },
  {
    id: 'seed_doa_31', authorId: 'seed_user_31', authorName: 'Sulaiman Hakim', authorFrameId: 'none', isVerified: false, isAnonymous: false, locationLabel: 'Samarinda', category: 'kesembuhan',
    content: 'Mohon doa kelancaran operasi katarak ibu mertua kami besok pagi. Semoga Allah mudahkan tindakan dokter dan pulihkan penglihatan beliau kembali jernih. Aamiin.',
    reactions: makeReactionCounts(16, 8, 4), offsetMs: 80 * HOUR,
  },
  {
    id: 'seed_doa_32', authorId: 'seed_user_32', authorName: 'Nabila Azzahra', authorFrameId: 'cahaya-tilawah', isVerified: false, isAnonymous: false, locationLabel: 'Ternate', category: 'hajat',
    content: 'Mohon doa semoga target khatam Al-Qur’an bersama keluarga tahun ini dimudahkan, serta setiap hurufnya membawa cahaya dan perlindungan di rumah kami. Aamiin.',
    reactions: makeReactionCounts(20, 6, 9), offsetMs: 84 * HOUR,
  },
];

const EXTENDED_REACTION_KEYS = [
  'syukur',
  'masyaallah',
  'alfatihah',
  'dzikir',
  'mantap',
  'semangat',
  'haru',
] as const;

function enrichSeedReactions(
  base: PrayerReactionCounts,
  category: PrayerRequestItem['category'],
  index: number
): PrayerReactionCounts {
  const counts: PrayerReactionCounts = { ...base };
  // Add varied, context-appropriate custom webp_96 reactions deterministically
  const primaryExt =
    category === 'al-fatihah'
      ? 'alfatihah'
      : category === 'kesembuhan'
        ? 'semangat'
        : category === 'keselamatan'
          ? 'masyaallah'
          : 'syukur';
  const secondaryExt =
    category === 'al-fatihah'
      ? 'haru'
      : EXTENDED_REACTION_KEYS[(index * 3 + 1) % EXTENDED_REACTION_KEYS.length];

  counts[primaryExt] = 2 + ((index * 5) % 9);
  if (index % 2 === 0 && secondaryExt !== primaryExt) {
    counts[secondaryExt] = 1 + ((index * 3) % 5);
  }
  if (index % 3 === 0) {
    counts.dzikir = 1 + (index % 4);
  }
  if (index % 4 === 1) {
    counts.mantap = 1 + (index % 3);
  }
  return counts;
}

/**
 * Deterministic pseudo-random generator (mulberry32). Seeding it from the
 * calendar date makes the daily seed picks feel random while every user sees
 * the same two prayers on the same day, stable across refreshes.
 */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEED_EPOCH_LOCAL_MS = new Date(2026, 11, 1).getTime();

function dayIndexFor(startOfDayMs: number): number {
  return Math.round((startOfDayMs - SEED_EPOCH_LOCAL_MS) / (24 * HOUR));
}

/**
 * Daily picks are built as one deterministic sequence from the epoch: each
 * day draws two prayers at random (seeded by the date) while rejecting any
 * prayer used in the previous 15 days, so near repeats never happen while
 * the pool is large enough. Same date always yields the same pair.
 */
const dailyPickCache = new Map<number, [number, number]>();
let dailyPickCacheStart = 0;

function buildDailyPicks(fromDay: number, toDay: number): void {
  if (fromDay < dailyPickCacheStart) {
    dailyPickCache.clear();
    dailyPickCacheStart = fromDay;
  }
  const recent: number[] = [];
  for (let d = dailyPickCacheStart; d <= toDay; d += 1) {
    const cached = dailyPickCache.get(d);
    if (cached) {
      recent.push(cached[0], cached[1]);
      continue;
    }
    const rand = mulberry32(((d + 0x9e3779b9) * 2654435761) >>> 0);
    const order = Array.from({ length: RAW_SEED_PRAYERS.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const recentSet = new Set(recent.slice(-30)); // previous 15 days x 2, pool of 32
    const picks = order.filter((idx) => !recentSet.has(idx)).slice(0, 2);
    const pair: [number, number] = [picks[0], picks[1]];
    dailyPickCache.set(d, pair);
    recent.push(pair[0], pair[1]);
  }
}

/** The two seed prayers (morning + evening) chosen for an absolute day index. */
export function pickDailySeedPrayers(dayIndex: number): [RawSeedPrayer, RawSeedPrayer] {
  buildDailyPicks(Math.min(0, dayIndex), dayIndex);
  const pair = dailyPickCache.get(dayIndex) ?? [0, 1];
  return [RAW_SEED_PRAYERS[pair[0]], RAW_SEED_PRAYERS[pair[1]]];
}

function slugUsername(authorName: string, authorId: string): string {
  const slug = authorName
    .toLowerCase()
    .replace(/^(h\.|hj\.|ustadz|ustadzah|dr\.)\s+/g, '')
    .replace(/[^a-z0-9]+/g, '');
  const suffix = authorId.replace(/\D/g, '');
  return slug ? `${slug}${suffix}` : `jamaah${suffix}`;
}

/**
 * Generator producing exactly 2 Titip Doa posts per day (morning & evening
 * slots), picked at random from the pool but deterministic per calendar
 * date, so the community feed stays lively and every user sees the same
 * daily entries. A slot only appears once its scheduled time has arrived:
 * today's evening post is not shown in the morning, and tomorrow's posts
 * never show early. Every entry is complete like a real prayer: name,
 * username, city, category, content, entry time, aamiin and reactions.
 */
export function generateDailyDummyPrayers(
  referenceDate: Date = new Date(),
  days: number = 16
): PrayerRequestItem[] {
  const totalDays = Math.max(1, Math.floor(days));
  const refMs = referenceDate.getTime();
  const DAY_MS = 24 * HOUR;
  const startOfDay = new Date(refMs);
  startOfDay.setHours(0, 0, 0, 0);
  const startOfDayMs = startOfDay.getTime();
  const todayIndex = dayIndexFor(startOfDayMs);

  const items: PrayerRequestItem[] = [];
  for (let dayOffset = 0; dayOffset < totalDays; dayOffset += 1) {
    const dayIndex = todayIndex - dayOffset;
    const pair = pickDailySeedPrayers(dayIndex);
    for (let slot = 0; slot < 2; slot += 1) {
      const raw = pair[slot];
      const isEveningSlot = slot === 1;
      // Slot time inside the morning/evening window, random per date+slot.
      const slotRand = mulberry32(((dayIndex + 1) * 2 + slot) >>> 0)();
      const slotMinuteOffset = isEveningSlot
        ? 18 * 60 + 10 + Math.floor(slotRand * 210)
        : 7 * 60 + 15 + Math.floor(slotRand * 200);
      const ts = startOfDayMs - dayOffset * DAY_MS + slotMinuteOffset * MIN;
      // Slot has not arrived yet: it enters the timeline at its scheduled time.
      if (ts > refMs) continue;

      const id = `${raw.id}_d${dayIndex}_${isEveningSlot ? 'pm' : 'am'}`;
      const reactions = enrichSeedReactions(
        raw.reactions,
        raw.category,
        Math.abs(dayIndex * 2 + slot)
      );
      const coreAmen = reactions.aamiin + reactions.doa + reactions.berkah;
      const realCommentCount = (SEED_PRAYER_COMMENTS[raw.id] ?? []).length;

      items.push({
        id,
        authorId: raw.authorId,
        authorName: raw.authorName,
        authorUsername:
          raw.authorUsername ??
          (raw.isAnonymous ? undefined : slugUsername(raw.authorName, raw.authorId)),
        authorFrameId: raw.authorFrameId,
        isVerified: raw.isVerified,
        isAnonymous: raw.isAnonymous,
        locationLabel: raw.locationLabel,
        category: raw.category,
        deceasedName: raw.deceasedName,
        content: raw.content,
        amenCount: coreAmen,
        commentCount: realCommentCount,
        reactionCounts: reactions,
        status: 'active',
        dayKey: makeDayKey(ts),
        createdAtMs: ts,
        updatedAtMs: ts,
        isSeed: true,
        isDummy: true,
        seedSource: DUMMY_PRAYER_SEED_SOURCE,
      });
    }
  }

  return items;
}

/**
 * Epoch baseline for cumulative daily Titip Doa growth (2 new prayers added every day).
 */
export const DUMMY_PRAYER_GROWTH_EPOCH_MS = Date.UTC(2026, 11, 1, 0, 0, 0);

export function computeCumulativeDummyPrayerDays(referenceDate: Date = new Date(), minDays = 16): number {
  const DAY_MS = 24 * HOUR;
  const elapsedDays = Math.floor((referenceDate.getTime() - DUMMY_PRAYER_GROWTH_EPOCH_MS) / DAY_MS);
  return Math.max(minDays, minDays + Math.max(0, elapsedDays));
}

/**
 * Cumulative seed prayers on the shared timeline with real Firestore prayers
 * (starts at 32 / 16 days and grows automatically by +2 new posts every day).
 */
export const SEED_PRAYERS: ReadonlyArray<PrayerRequestItem> = generateDailyDummyPrayers(
  new Date(NOW),
  computeCumulativeDummyPrayerDays(new Date(NOW), 16)
);

export function isSeedPrayerId(id: string): boolean {
  return id.startsWith('seed_doa_');
}

/** Base pool id behind a dated seed entry id, for comment-thread lookup. */
export function seedPrayerBaseId(id: string): string {
  return id.replace(/_d-?\d+_(am|pm)$/, '');
}

/**
 * Card comment count must equal the opened thread: curated seed comments
 * plus the user's own local replies (text and stickers alike) stored for
 * that dated seed entry. Without the local part the card undercounts
 * after reload, e.g. card 2 while Balasan & Doa shows 4.
 */
export function withSeedThreadCommentCounts(
  items: ReadonlyArray<PrayerRequestItem>,
  localCommentCountFor: (prayerId: string) => number
): PrayerRequestItem[] {
  return items.map((item) => {
    if (!isSeedPrayerId(item.id)) return item;
    const baseCount = (SEED_PRAYER_COMMENTS[seedPrayerBaseId(item.id)] ?? []).length;
    const localCount = Math.max(0, Math.floor(localCommentCountFor(item.id)) || 0);
    return { ...item, commentCount: baseCount + localCount };
  });
}

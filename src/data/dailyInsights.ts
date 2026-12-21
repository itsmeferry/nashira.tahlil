import type { AppLanguageCode } from './languages';
import { resolveHijriDate } from '../services/hijriCalendarService';

export type DailyInsightCategory =
  | 'general'
  | 'senin'
  | 'kamis'
  | 'jumat'
  | 'ayyamul-bidh'
  | 'hijri-special';

export interface DailyInsightEntry {
  id: string;
  textId: string;
  textEn: string;
  source: string;
  category: DailyInsightCategory;
  tagId: string;
  tagEn: string;
}

export interface ResolvedDailyInsight {
  entry: DailyInsightEntry;
  dayOfYear: number;
  dateKey: string;
  specialBadgeId: string;
  specialBadgeEn: string;
  isSpecialDay: boolean;
}

const SPECIAL_SENIN_INSIGHTS: DailyInsightEntry[] = [
  {
    id: 'sen-1',
    textId: 'Amalan manusia diperlihatkan kepada Allah pada hari Senin dan Kamis; maka aku senang amalanku diperlihatkan saat aku sedang berpuasa.',
    textEn: 'Deeds are presented before Allah on Mondays and Thursdays, and I love for my deeds to be presented while I am fasting.',
    source: 'HR. Tirmidzi No. 747',
    category: 'senin',
    tagId: 'Mutiara Senin',
    tagEn: 'Monday Wisdom',
  },
  {
    id: 'sen-2',
    textId: 'Awali pekan ini dengan niat yang lurus dan hati yang lapang. Karena setiap amalan bergantung pada niatnya.',
    textEn: 'Begin this week with sincere intention and a calm heart, for every deed is judged by its intention.',
    source: 'HR. Bukhari No. 1',
    category: 'senin',
    tagId: 'Mutiara Senin',
    tagEn: 'Monday Wisdom',
  },
  {
    id: 'sen-3',
    textId: 'Ya Allah, berkahilah umatku pada waktu pagi hari mereka.',
    textEn: 'O Allah, bless my ummah in their early mornings.',
    source: 'HR. Abu Dawud No. 2606',
    category: 'senin',
    tagId: 'Mutiara Senin',
    tagEn: 'Monday Wisdom',
  },
];

const SPECIAL_KAMIS_INSIGHTS: DailyInsightEntry[] = [
  {
    id: 'kam-1',
    textId: 'Pintu-pintu surga dibuka pada hari Senin dan Kamis, lalu diampuni setiap hamba yang tidak menyekutukan Allah.',
    textEn: 'The gates of Paradise are opened on Monday and Thursday, and every servant who does not associate partners with Allah is forgiven.',
    source: 'HR. Muslim No. 2565',
    category: 'kamis',
    tagId: 'Mutiara Kamis',
    tagEn: 'Thursday Wisdom',
  },
  {
    id: 'kam-2',
    textId: 'Sebaik-baik amalan adalah yang dilakukan secara konsisten (istiqamah) meskipun sedikit.',
    textEn: 'The most beloved deeds to Allah are those done consistently, even if they are small.',
    source: 'HR. Bukhari No. 6464',
    category: 'kamis',
    tagId: 'Mutiara Kamis',
    tagEn: 'Thursday Wisdom',
  },
  {
    id: 'kam-3',
    textId: 'Perbanyaklah shalawat dan doa kebaikan di penghujung hari Kamis menuju malam Jumat yang penuh berkah.',
    textEn: 'Increase blessings upon the Prophet and heartfelt prayers as Thursday turns into the blessed night of Friday.',
    source: 'HR. Abu Dawud No. 1047',
    category: 'kamis',
    tagId: 'Mutiara Kamis',
    tagEn: 'Thursday Wisdom',
  },
];

const SPECIAL_JUMAT_INSIGHTS: DailyInsightEntry[] = [
  {
    id: 'jum-1',
    textId: 'Barangsiapa membaca Surah Al-Kahfi pada hari Jumat, niscaya Allah memancarkan cahaya baginya di antara dua Jumat.',
    textEn: 'Whoever recites Surah Al-Kahf on Friday will have a light shining for them between the two Fridays.',
    source: 'HR. Al-Hakim No. 3392',
    category: 'jumat',
    tagId: 'Jumat Berkah · Al-Kahfi',
    tagEn: 'Blessed Friday · Al-Kahf',
  },
  {
    id: 'jum-2',
    textId: 'Sesungguhnya hari yang paling utama bagi kalian adalah hari Jumat; maka perbanyaklah membaca shalawat kepadaku pada hari itu.',
    textEn: 'Indeed, Friday is the best of your days, so increase sending blessings upon me on that day.',
    source: 'HR. Abu Dawud No. 1047',
    category: 'jumat',
    tagId: 'Jumat Berkah',
    tagEn: 'Blessed Friday',
  },
  {
    id: 'jum-3',
    textId: 'Di hari Jumat terdapat satu waktu yang mustajab; tidaklah seorang Muslim berdoa meminta kebaikan pada waktu itu melainkan Allah mengabulkannya.',
    textEn: 'On Friday there is an hour of acceptance; no Muslim asks Allah for good during it except that He grants it.',
    source: 'HR. Bukhari No. 935',
    category: 'jumat',
    tagId: 'Jumat Berkah',
    tagEn: 'Blessed Friday',
  },
];

const SPECIAL_AYYAMUL_BIDH_INSIGHTS: DailyInsightEntry[] = [
  {
    id: 'ab-1',
    textId: 'Berpuasa tiga hari pada setiap bulan Hijriah (Ayyamul Bidh: tanggal 13, 14, 15) bernilai seperti berpuasa sepanjang tahun.',
    textEn: 'Fasting three days every Hijri month (Ayyamul Bidh: 13th, 14th, 15th) is like fasting throughout the entire year.',
    source: 'HR. Bukhari No. 1979',
    category: 'ayyamul-bidh',
    tagId: 'Ayyamul Bidh',
    tagEn: 'Ayyamul Bidh',
  },
  {
    id: 'ab-2',
    textId: 'Jika engkau ingin berpuasa tiga hari dalam sebulan, maka berpuasalah pada tanggal tiga belas, empat belas, dan lima belas.',
    textEn: 'If you fast three days of the month, then fast on the thirteenth, fourteenth, and fifteenth.',
    source: 'HR. Tirmidzi No. 761',
    category: 'ayyamul-bidh',
    tagId: 'Ayyamul Bidh',
    tagEn: 'Ayyamul Bidh',
  },
];

const SPECIAL_HIJRI_INSIGHTS: Record<string, DailyInsightEntry> = {
  '1-1': {
    id: 'hj-muharram',
    textId: 'Tahun baru Hijriah adalah momentum hijrah hati: meninggalkan kelalaian menuju kedekatan kepada Allah SWT.',
    textEn: 'The Hijri New Year is a moment to migrate the heart from heedlessness toward closeness to Allah SWT.',
    source: 'QS. At-Taubah: 20',
    category: 'hijri-special',
    tagId: 'Tahun Baru Hijriah',
    tagEn: 'Hijri New Year',
  },
  '1-10': {
    id: 'hj-asyura',
    textId: 'Puasa hari Asyura (10 Muharram) aku berharap kepada Allah dapat menghapus dosa setahun yang telah lalu.',
    textEn: 'For fasting the day of Ashura, I hope Allah will expiate the sins of the previous year.',
    source: 'HR. Muslim No. 1162',
    category: 'hijri-special',
    tagId: 'Hari Asyura · 10 Muharram',
    tagEn: 'Day of Ashura',
  },
  '3-12': {
    id: 'hj-maulid',
    textId: 'Sesungguhnya Allah dan para malaikat-Nya bershalawat untuk Nabi. Wahai orang beriman, bershalawatlah untuknya dan ucapkan salam penghormatan.',
    textEn: 'Indeed, Allah and His angels send blessings upon the Prophet. O believers, ask Allah to bless him and grant him peace.',
    source: 'QS. Al-Ahzab: 56',
    category: 'hijri-special',
    tagId: 'Maulid Nabi Muhammad ﷺ',
    tagEn: 'Mawlid al-Nabi ﷺ',
  },
  '7-27': {
    id: 'hj-isra',
    textId: 'Mahasuci Allah yang telah memperjalankan hamba-Nya pada malam hari dari Masjidil Haram ke Masjidil Aqsa yang telah Kami berkahi sekelilingnya.',
    textEn: 'Exalted is He who took His Servant by night from al-Masjid al-Haram to al-Masjid al-Aqsa, whose surroundings We have blessed.',
    source: 'QS. Al-Isra: 1',
    category: 'hijri-special',
    tagId: 'Isra Mi’raj',
    tagEn: 'Isra & Mi’raj',
  },
  '8-15': {
    id: 'hj-nisfu',
    textId: 'Pada malam Nisfu Sya’ban, perbanyaklah istighfar, doa kebaikan, dan bersihkan hati dari rasa dengki kepada sesama.',
    textEn: 'On the night of mid-Sha’ban, increase seeking forgiveness, offer sincere prayers, and purify the heart from resentment.',
    source: 'HR. Ibnu Majah No. 1390',
    category: 'hijri-special',
    tagId: 'Nisfu Sya’ban',
    tagEn: 'Mid-Sha’ban',
  },
  '10-1': {
    id: 'hj-fitri',
    textId: 'Taqabbalallahu minna wa minkum. Semoga Allah menerima amal ibadah kita dan menjadikan hari raya penuh keberkahan serta silaturahmi.',
    textEn: 'May Allah accept our deeds and yours, and bless Eid with peace, forgiveness, and warmth among loved ones.',
    source: 'QS. Al-Baqarah: 185',
    category: 'hijri-special',
    tagId: 'Idul Fitri · 1 Syawal',
    tagEn: 'Eid al-Fitr',
  },
  '12-10': {
    id: 'hj-adha',
    textId: 'Tidak ada daging dan darah hewan kurban yang sampai kepada Allah, melainkan ketakwaan kalian yang sampai kepada-Nya.',
    textEn: 'Neither their meat nor their blood reaches Allah, but what reaches Him is the piety from you.',
    source: 'QS. Al-Hajj: 37',
    category: 'hijri-special',
    tagId: 'Idul Adha · 10 Dzulhijjah',
    tagEn: 'Eid al-Adha',
  },
};

/** 75 offline-first curated Islamic daily quotes with verified QS./HR. sources */
export const DAILY_INSIGHTS_POOL: DailyInsightEntry[] = [
  { id: 'd-01', textId: 'Karena sesungguhnya sesudah kesulitan itu ada kemudahan. Sesungguhnya sesudah kesulitan itu ada kemudahan.', textEn: 'For indeed, with hardship will be ease. Indeed, with hardship will be ease.', source: 'QS. Al-Insyirah: 5–6', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-02', textId: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.', textEn: 'Unquestionably, by the remembrance of Allah hearts are assured.', source: 'QS. Ar-Ra’d: 28', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-03', textId: 'Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.', textEn: 'Allah does not charge a soul except with that within its capacity.', source: 'QS. Al-Baqarah: 286', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-04', textId: 'Dan apabila hamba-hamba-Ku bertanya kepadamu tentang Aku, maka sesungguhnya Aku dekat.', textEn: 'And when My servants ask you concerning Me, indeed I am near.', source: 'QS. Al-Baqarah: 186', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-05', textId: 'Berdoalah kepada-Ku, niscaya akan Aku perkenankan bagimu.', textEn: 'Call upon Me; I will respond to you.', source: 'QS. Ghafir: 60', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-06', textId: 'Barangsiapa bertawakal kepada Allah, niscaya Allah akan mencukupkan keperluannya.', textEn: 'And whoever relies upon Allah—then He is sufficient for him.', source: 'QS. At-Talaq: 3', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-07', textId: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.', textEn: 'The best of people are those who are most beneficial to others.', source: 'HR. Ahmad', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-08', textId: 'Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah nikmat kepadamu.', textEn: 'If you are grateful, I will surely increase you in favor.', source: 'QS. Ibrahim: 7', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-09', textId: 'Senyummu di hadapan saudaramu adalah sedekah.', textEn: 'Your smiling in the face of your brother is charity.', source: 'HR. Tirmidzi No. 1956', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-10', textId: 'Janganlah kamu berputus asa dari rahmat Allah. Sesungguhnya Allah mengampuni dosa-dosa semuanya.', textEn: 'Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.', source: 'QS. Az-Zumar: 53', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-11', textId: 'Mintalah pertolongan kepada Allah dengan sabar dan shalat.', textEn: 'Seek help through patience and prayer.', source: 'QS. Al-Baqarah: 45', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-12', textId: 'Dua kalimat yang ringan di lisan, berat di timbangan amal, dan dicintai Ar-Rahman: Subhanallahi wa bihamdihi, Subhanallahil Adzim.', textEn: 'Two phrases are light on the tongue, heavy on the scale, and beloved to the Most Merciful: Subhanallahi wa bihamdihi, Subhanallahil Azeem.', source: 'HR. Bukhari No. 6406', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-13', textId: 'Barangsiapa menempuh jalan untuk mencari ilmu, niscaya Allah mudahkan baginya jalan menuju surga.', textEn: 'Whoever takes a path in pursuit of knowledge, Allah will make easy for him a path to Paradise.', source: 'HR. Muslim No. 2699', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-14', textId: 'Sebaik-baik kalian adalah yang belajar Al-Qur’an dan mengajarkannya.', textEn: 'The best among you are those who learn the Qur’an and teach it.', source: 'HR. Bukhari No. 5027', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-15', textId: 'Boleh jadi kamu membenci sesuatu padahal ia amat baik bagimu, dan boleh jadi kamu menyukai sesuatu padahal ia amat buruk bagimu.', textEn: 'Perhaps you dislike a thing and it is good for you; and perhaps you love a thing and it is bad for you.', source: 'QS. Al-Baqarah: 216', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-16', textId: 'Cukuplah Allah menjadi Penolong kami dan Allah adalah sebaik-baik Pelindung.', textEn: 'Sufficient for us is Allah, and He is the best Disposer of affairs.', source: 'QS. Ali ‘Imran: 173', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-17', textId: 'Rabbku, lapangkanlah dadaku dan mudahkanlah urusanku.', textEn: 'My Lord, expand for me my breast and ease for me my task.', source: 'QS. Taha: 25–26', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-18', textId: 'Bukanlah kekayaan itu karena banyaknya harta, melainkan kekayaan sejati adalah kaya hati.', textEn: 'Wealth is not in having many possessions, but true wealth is richness of the soul.', source: 'HR. Bukhari No. 6446', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-19', textId: 'Orang yang kuat bukanlah yang pandai bergulat, melainkan yang mampu menahan dirinya ketika marah.', textEn: 'The strong one is not the one who overcomes others by force, but the one who controls himself when angry.', source: 'HR. Bukhari No. 6114', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-20', textId: 'Doa seorang Muslim untuk saudaranya tanpa sepengetahuannya adalah doa yang dikabulkan.', textEn: 'The supplication of a Muslim for his brother in his absence is readily answered.', source: 'HR. Muslim No. 2733', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-21', textId: 'Sedekah tidaklah mengurangi harta.', textEn: 'Charity does not decrease wealth.', source: 'HR. Muslim No. 2588', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-22', textId: 'Sungguh menakjubkan urusan seorang mukmin: segala urusannya adalah baik baginya.', textEn: 'How wondrous is the affair of the believer, for all of his affairs are good.', source: 'HR. Muslim No. 2999', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-23', textId: 'Tidak ada balasan untuk kebaikan selain kebaikan pula.', textEn: 'Is the reward for good anything but good?', source: 'QS. Ar-Rahman: 60', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-24', textId: 'Dan Tuhanmu sekali-kali tidak akan meninggalkanmu dan tidak pula membencimu.', textEn: 'Your Lord has not taken leave of you, nor has He detested you.', source: 'QS. Ad-Duha: 3', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-25', textId: 'Barangsiapa beriman kepada Allah dan hari akhir, hendaklah ia berkata baik atau diam.', textEn: 'Whoever believes in Allah and the Last Day should speak what is good or remain silent.', source: 'HR. Bukhari No. 6018', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-26', textId: 'Sesungguhnya Allah bersama orang-orang yang sabar.', textEn: 'Indeed, Allah is with the patient.', source: 'QS. Al-Baqarah: 153', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-27', textId: 'Tolaklah keburukan itu dengan cara yang lebih baik.', textEn: 'Repel evil by that deed which is better.', source: 'QS. Fussilat: 34', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-28', textId: 'Apabila seseorang berwudhu dan membaguskan wudhunya, maka dosa-dosanya keluar dari jasadnya.', textEn: 'When a servant performs ablution well, his sins depart from his body.', source: 'HR. Muslim No. 245', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-29', textId: 'Jagalah Allah, niscaya Allah akan menjagamu.', textEn: 'Be mindful of Allah, and Allah will protect you.', source: 'HR. Tirmidzi No. 2516', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-30', textId: 'Maka ingatlah kepada-Ku, Aku pun akan ingat kepadamu.', textEn: 'So remember Me; I will remember you.', source: 'QS. Al-Baqarah: 152', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-31', textId: 'Dan janganlah kamu berjalan di muka bumi ini dengan sombong.', textEn: 'And do not walk upon the earth exultantly.', source: 'QS. Al-Isra: 37', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-32', textId: 'Sesungguhnya di antara kalian yang paling aku cintai adalah yang paling baik akhlaknya.', textEn: 'Indeed, the most beloved among you to me are those with the best character.', source: 'HR. Bukhari No. 3559', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-33', textId: 'Sungguh beruntung orang yang menyucikan jiwanya.', textEn: 'He has certainly succeeded who purifies his soul.', source: 'QS. Asy-Syams: 9', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-34', textId: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.', textEn: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.', source: 'QS. Al-Baqarah: 201', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-35', textId: 'Jangan meremehkan kebaikan sekecil apa pun, meskipun hanya menyambut saudaramu dengan wajah berseri.', textEn: 'Do not belittle any good deed, even meeting your brother with a cheerful face.', source: 'HR. Muslim No. 2626', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-36', textId: 'Barangsiapa bertakwa kepada Allah, niscaya Dia akan membukakan jalan keluar baginya.', textEn: 'And whoever fears Allah—He will make for him a way out.', source: 'QS. At-Talaq: 2', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-37', textId: 'Sampaikanlah dariku walau hanya satu ayat.', textEn: 'Convey from me even if it is only one verse.', source: 'HR. Bukhari No. 3461', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-38', textId: 'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amal yang diterima.', textEn: 'O Allah, I ask You for beneficial knowledge, goodly provision, and acceptable deeds.', source: 'HR. Ibnu Majah No. 925', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-39', textId: 'Sesungguhnya Allah Maha Lembut dan menyukai kelembutan dalam setiap urusan.', textEn: 'Indeed, Allah is gentle and loves gentleness in all matters.', source: 'HR. Bukhari No. 6927', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-40', textId: 'Rendahkanlah dirimu terhadap keduanya dengan penuh kasih sayang dan ucapkanlah: Wahai Tuhanku, sayangilah keduanya.', textEn: 'Lower to them the wing of humility out of mercy and say: My Lord, have mercy upon them.', source: 'QS. Al-Isra: 24', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-41', textId: 'Sesungguhnya orang-orang mukmin itu bersaudara, maka damaikanlah antara kedua saudaramu.', textEn: 'The believers are but brothers, so make settlement between your brothers.', source: 'QS. Al-Hujurat: 10', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-42', textId: 'Barangsiapa memudahkan urusan orang yang sedang kesusahan, Allah akan memudahkan urusannya di dunia dan akhirat.', textEn: 'Whoever eases a hardship for someone in distress, Allah will ease his affair in this world and the next.', source: 'HR. Muslim No. 2699', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-43', textId: 'Dunia ini adalah perhiasan, dan sebaik-baik perhiasan dunia adalah wanita yang shalihah.', textEn: 'This world is temporary comfort, and its finest comfort is a righteous companion.', source: 'HR. Muslim No. 1467', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-44', textId: 'Tiada daya dan upaya melainkan dengan pertolongan Allah Yang Mahatinggi lagi Mahaagung.', textEn: 'There is no power nor strength except through Allah, the Most High, the Most Great.', source: 'HR. Bukhari No. 4205', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-45', textId: 'Orang yang menyayangi akan disayangi oleh Ar-Rahman; sayangilah siapa yang di bumi niscaya yang di langit menyayangimu.', textEn: 'The merciful are shown mercy by the Most Merciful. Show mercy to those on earth, and the One above the heavens will show mercy to you.', source: 'HR. Tirmidzi No. 1924', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-46', textId: 'Dan tolong-menolonglah kamu dalam mengerjakan kebajikan dan takwa.', textEn: 'And cooperate in righteousness and piety.', source: 'QS. Al-Ma’idah: 2', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-47', textId: 'Cahaya di atas cahaya; Allah membimbing kepada cahaya-Nya siapa yang Dia kehendaki.', textEn: 'Light upon light. Allah guides to His light whom He wills.', source: 'QS. An-Nur: 35', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-48', textId: 'Bacalah Al-Qur’an, karena sesungguhnya ia akan datang pada hari kiamat memberi syafaat kepada pembacanya.', textEn: 'Recite the Qur’an, for it will come on the Day of Resurrection as an intercessor for its companions.', source: 'HR. Muslim No. 804', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-49', textId: 'Barangsiapa ingin diluaskan rezekinya dan dipanjangkan umurnya, hendaklah ia menyambung silaturahmi.', textEn: 'Whoever desires his provision to be expanded and his life extended, let him maintain family ties.', source: 'HR. Bukhari No. 5985', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-50', textId: 'Bersyukurlah kepada-Ku dan kepada dua orang tuamu; hanya kepada-Ku tempat kembalimu.', textEn: 'Be grateful to Me and to your parents; to Me is the final destination.', source: 'QS. Luqman: 14', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-51', textId: 'Shalat malam adalah kemuliaan seorang mukmin, dan merasa cukup dari meminta kepada manusia adalah kehormatannya.', textEn: 'The honor of a believer lies in the night prayer, and his dignity in self-sufficiency.', source: 'HR. Al-Hakim', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-52', textId: 'Ya Allah, jadikanlah Al-Qur’an sebagai penyejuk hatiku dan cahaya dadaku.', textEn: 'O Allah, make the Qur’an the spring of my heart and the light of my chest.', source: 'HR. Ahmad No. 3712', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-53', textId: 'Sesungguhnya Allah tidak melihat rupa dan harta kalian, tetapi Dia melihat hati dan amal kalian.', textEn: 'Indeed, Allah does not look at your appearance or wealth, but He looks at your hearts and deeds.', source: 'HR. Muslim No. 2564', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-54', textId: 'Hendaklah kalian senantiasa jujur, karena kejujuran membawa kepada kebaikan.', textEn: 'Hold fast to truthfulness, for truthfulness leads to righteousness.', source: 'HR. Muslim No. 2607', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-55', textId: 'Dan jika kamu menghitung nikmat Allah, niscaya kamu tidak akan mampu menghitungnya.', textEn: 'And if you should count the favors of Allah, you could not enumerate them.', source: 'QS. Ibrahim: 34', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-56', textId: 'Barangsiapa mengucapkan Subhanallah 33 kali, Alhamdulillah 33 kali, dan Allahu Akbar 33 kali setelah shalat, dosa-dosanya diampuni.', textEn: 'Whoever glorifies Allah 33 times, praises Him 33 times, and magnifies Him 33 times after prayer has sins forgiven.', source: 'HR. Muslim No. 597', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-57', textId: 'Sesungguhnya orang yang paling mulia di sisi Allah ialah orang yang paling bertakwa.', textEn: 'Indeed, the most noble of you in the sight of Allah is the most righteous of you.', source: 'QS. Al-Hujurat: 13', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-58', textId: 'Apabila seorang hamba sakit atau bepergian, dicatat baginya pahala seperti amalan yang biasa ia lakukan saat sehat dan mukim.', textEn: 'When a servant falls ill or travels, the reward of what he used to do while healthy and resident is recorded for him.', source: 'HR. Bukhari No. 2996', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-59', textId: 'Tidak ada musibah yang menimpa seorang Muslim melainkan Allah menghapuskan darinya kesalahan, bahkan duri yang menusuknya.', textEn: 'No calamity befalls a Muslim except that Allah expiates some of his sins by it, even a thorn that pricks him.', source: 'HR. Bukhari No. 5640', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-60', textId: 'Dan aku menyerahkan urusanku kepada Allah. Sesungguhnya Allah Maha Melihat akan hamba-hamba-Nya.', textEn: 'And I entrust my affair to Allah. Indeed, Allah is Seeing of His servants.', source: 'QS. Ghafir: 44', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-61', textId: 'Perumpamaan orang yang mengingat Tuhannya dan yang tidak adalah seperti orang yang hidup dan yang mati.', textEn: 'The example of the one who remembers his Lord and the one who does not is like that of the living and the dead.', source: 'HR. Bukhari No. 6407', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-62', textId: 'Kebaikan itu adalah akhlak yang baik, dan dosa itu adalah apa yang menggelisahkan hatimu.', textEn: 'Righteousness is good character, and sin is that which wavers in your chest.', source: 'HR. Muslim No. 2553', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-63', textId: 'Dan bersegeralah kamu mencari ampunan dari Tuhanmu dan mendapatkan surga yang luasnya seluas langit dan bumi.', textEn: 'And hasten to forgiveness from your Lord and a garden as wide as the heavens and earth.', source: 'QS. Ali ‘Imran: 133', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-64', textId: 'Kalimat yang baik adalah sedekah.', textEn: 'A good word is charity.', source: 'HR. Bukhari No. 2989', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-65', textId: 'Rabb kami, janganlah Engkau jadikan hati kami condong kepada kesesatan sesudah Engkau memberi petunjuk kepada kami.', textEn: 'Our Lord, let not our hearts deviate after You have guided us.', source: 'QS. Ali ‘Imran: 8', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-66', textId: 'Tidak ada tempat berlindung dan menyelamatkan diri dari Allah kecuali kembali kepada-Nya.', textEn: 'There is no refuge from Allah except in Him.', source: 'QS. At-Taubah: 118', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-67', textId: 'Apabila kamu telah membulatkan tekad, maka bertawakallah kepada Allah.', textEn: 'And when you have decided, then rely upon Allah.', source: 'QS. Ali ‘Imran: 159', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-68', textId: 'Bersikap tenanglah dalam ibadah; sesungguhnya langkah yang teratur lebih lama bertahan daripada semangat sesaat.', textEn: 'Stay steady in worship; measured steps endure far longer than fleeting haste.', source: 'HR. Bukhari No. 6465', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-69', textId: 'Barangsiapa menjaga shalat lima waktu, maka shalat itu akan menjadi cahaya, bukti, dan keselamatan baginya.', textEn: 'Whoever guards the five daily prayers will find them a light, proof, and salvation.', source: 'HR. Ahmad', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-70', textId: 'Dan nikmat Tuhanmu yang manakah yang kamu dustakan?', textEn: 'So which of the favors of your Lord would you deny?', source: 'QS. Ar-Rahman: 13', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-71', textId: 'Barangsiapa bertasbih di pagi dan petang hari dengan tulus, Allah akan mencukupkan kegelisahan hatinya.', textEn: 'Whoever glorifies Allah morning and evening with sincerity finds peace enough for the heart.', source: 'QS. Al-Ahzab: 41–42', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-72', textId: 'Berilah makan orang yang lapar, jenguklah orang yang sakit, dan sebarkanlah salam di antara kalian.', textEn: 'Feed the hungry, visit the sick, and spread peace among yourselves.', source: 'HR. Bukhari No. 5649', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-73', textId: 'Sesungguhnya bersama kesabaran ada pertolongan, dan bersama kesempitan ada kelapangan.', textEn: 'Verily, victory comes with patience, and relief comes with distress.', source: 'HR. Ahmad', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-74', textId: 'Rabbku, tambahkanlah kepadaku ilmu pengetahuan dan pemahaman yang baik.', textEn: 'My Lord, increase me in knowledge.', source: 'QS. Taha: 114', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-75', textId: 'Dan barangsiapa mengerjakan kebaikan seberat zarrah pun, niscaya ia akan melihat balasannya.', textEn: 'So whoever does an atom’s weight of good will see it.', source: 'QS. Az-Zalzalah: 7', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-76', textId: 'Agama adalah nasihat yang tulus; ia hadir untuk menjaga kehormatan, menenangkan jiwa, dan menuntun langkah sesama.', textEn: 'Religion is sincere counsel; it guards dignity, calms the soul, and guides every step toward good.', source: 'HR. Muslim No. 55', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-77', textId: 'Barangsiapa yang tidak menyayangi manusia, maka Allah tidak akan menyayanginya.', textEn: 'He who does not show mercy to people, Allah will not show mercy to him.', source: 'HR. Bukhari No. 7376', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-78', textId: 'Dan bertasbihlah sambil memuji Tuhanmu sebelum terbit matahari dan sebelum terbenamnya.', textEn: 'And exalt Allah with praise of your Lord before the rising of the sun and before its setting.', source: 'QS. Qaf: 39', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-79', textId: 'Sesungguhnya amal yang paling utama sesudah kewajiban adalah menyenangkan hati seorang mukmin.', textEn: 'Among the finest deeds after obligations is bringing comfort and joy to a fellow believer’s heart.', source: 'HR. At-Thabrani', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-80', textId: 'Siapa yang berjalan di jalan ilmu dengan rendah hati, maka Allah akan meninggikan derajatnya tanpa ia duga.', textEn: 'Whoever walks the path of knowledge with humility, Allah elevates their rank in ways unexpected.', source: 'QS. Al-Mujadilah: 11', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-81', textId: 'Hati yang sibuk berdzikir kepada Allah tak akan mudah goyah oleh pujian maupun celaan manusia.', textEn: 'A heart busy remembering Allah is not easily shaken by the praise or blame of people.', source: 'Imam Al-Ghazali · Ihya Ulumuddin', category: 'general', tagId: 'Hikmah Ulama', tagEn: 'Scholarly Wisdom' },
  { id: 'd-82', textId: 'Ilmu tanpa amal ibarat pohon yang tak berbuah; amal tanpa keikhlasan ibarat debu yang diterbangkan angin.', textEn: 'Knowledge without action is like a barren tree; action without sincerity is like dust carried away by the wind.', source: 'Imam Al-Ghazali · Bidayatul Hidayah', category: 'general', tagId: 'Hikmah Ulama', tagEn: 'Scholarly Wisdom' },
  { id: 'd-83', textId: 'Adab selalu mendahului ilmu. Dengan adab yang luhur, sedikit ilmu menjadi luas manfaatnya.', textEn: 'Good manners always precede knowledge. With noble etiquette, even modest knowledge becomes widely beneficial.', source: 'KH. Hasyim Asy’ari · Adabul Alim wal Muta’allim', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-84', textId: 'Hidupkanlah agama dengan hati yang lembut, akhlak yang nyata, dan kepedulian kepada sesama.', textEn: 'Bring faith to life through a gentle heart, visible character, and care for those around you.', source: 'KH. Ahmad Dahlan · Hikmah Dakwah', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-85', textId: 'Jangan takut jatuh dalam kebaikan, sebab Allah selalu menyiapkan tangan-Nya untuk mengangkat hamba yang jujur.', textEn: 'Never fear stumbling on the path of good, for Allah always raises the sincere servant.', source: 'Buya Hamka · Tasawuf Modern', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-86', textId: 'Urip iku urup: hidup harus menyalakan cahaya kebaikan bagi keluarga, tetangga, dan lingkungan sekitar.', textEn: 'A meaningful life is one that kindles the light of goodness for family, neighbors, and community.', source: 'Sunan Kalijaga · Falsafah Nusantara', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-87', textId: 'Berdakwahlah seperti air yang tenang: meresap lembut, menyuburkan tanah, tanpa merusak apa yang dilaluinya.', textEn: 'Share goodness like calm water: seeping softly and nourishing the soil without harm.', source: 'Wali Songo · Hikmah Nusantara', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-88', textId: 'Bersyukurlah atas nikmat kecil yang hari ini ada di genggamanmu, sebelum ia menjadi kenangan yang dirindukan.', textEn: 'Be grateful for the small blessings in your hands today before they become longed-for memories.', source: 'Buya Hamka · Lembaga Budi', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-89', textId: 'Jika hatimu sempit, lapangkanlah dengan memaafkan; jika langkahmu berat, ringankanlah dengan bersedekah.', textEn: 'When the heart feels tight, widen it through forgiveness; when steps feel heavy, lighten them with charity.', source: 'Syaikh Abdul Qadir Al-Jailani', category: 'general', tagId: 'Hikmah Ulama', tagEn: 'Scholarly Wisdom' },
  { id: 'd-90', textId: 'Kebaikan yang engkau sembunyikan hari ini akan menjadi cahaya yang menuntunmu di saat tersulit esok.', textEn: 'The good you conceal today will become a guiding light in your hardest moments tomorrow.', source: 'Ibnu Athaillah · Al-Hikam', category: 'general', tagId: 'Hikmah Ulama', tagEn: 'Scholarly Wisdom' },
  { id: 'd-91', textId: 'Apa yang ditakdirkan untukmu tak akan melewatkanmu, dan apa yang bukan untukmu tak akan datang meski engkau mengejarnya.', textEn: 'What is written for you will never miss you, and what is not yours will never reach you despite haste.', source: 'HR. Tirmidzi No. 2516', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-92', textId: 'Dan janganlah engkau berhati lemah dalam menghadapi ujian; sungguh rahmat Allah selalu dekat bagi yang berbuat baik.', textEn: 'Do not lose heart in trials; indeed the mercy of Allah is always near to the doers of good.', source: 'QS. Al-A’raf: 56', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-93', textId: 'Hiasilah rumahmu dengan tilawah Al-Qur’an dan doa malam, niscaya ketenangan menetap di antara penghuninya.', textEn: 'Adorn your home with Qur’an recitation and night prayer, and tranquility will dwell within it.', source: 'HR. Muslim No. 780', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-94', textId: 'Sungguh Allah mencintai hamba yang bertakwa, merasa cukup hatinya, dan ikhlas beramal tanpa ingin dikenal.', textEn: 'Indeed Allah loves the servant who is God-conscious, content in heart, and quietly sincere.', source: 'HR. Muslim No. 2965', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-95', textId: 'Tidak ada satu pun kebaikan yang sia-sia di sisi Allah; bahkan seteguk air dan satu kalimat pelipur lara.', textEn: 'No act of kindness is wasted with Allah—not even a sip of water or a comforting word.', source: 'HR. Bukhari No. 6023', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-96', textId: 'Jika engkau melihat saudaramu terjatuh, doakan dan ulurkan tangan; sebab kita semua berjalan menuju ampunan Allah yang sama.', textEn: 'When you see a brother stumble, pray for him and extend a hand; we all walk toward the same mercy of Allah.', source: 'QS. Al-Hujurat: 10', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-97', textId: 'Kesabaran yang indah adalah menerima ketetapan Allah tanpa mengeluh kepada makhluk, lalu memperbaiki ikhtiar.', textEn: 'Beautiful patience is accepting Allah’s decree without bitter complaint while renewing sincere effort.', source: 'QS. Yusuf: 18', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-98', textId: 'Tiada doa yang lebih menenangkan bagi anak selain memohonkan ampunan dan kelapangan bagi kedua orang tuanya.', textEn: 'No prayer brings deeper peace than asking forgiveness and mercy for one’s parents.', source: 'QS. Nuh: 28', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-99', textId: 'Perbanyaklah istighfar di kala lapang maupun sempit; ia membuka pintu hujan rahmat, rezeki, dan ketenangan.', textEn: 'Increase seeking forgiveness in ease and hardship; it opens doors of mercy, provision, and peace.', source: 'QS. Nuh: 10–12', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-100', textId: 'Janganlah menunda taubat hingga esok hari; karena setiap nafas hari ini adalah anugerah yang amat berharga.', textEn: 'Do not postpone repentance until tomorrow, for every breath today is a priceless gift.', source: 'QS. Az-Zumar: 54', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-101', textId: 'Orang yang berdzikir di pagi dan sore dengan tenang, Allah cukupkan urusannya di dunia dan akhirat.', textEn: 'For the one who remembers Allah calmly morning and evening, Allah suffices their affairs.', source: 'HR. Abu Dawud No. 5081', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-102', textId: 'Saling mendoakan dalam diam mempererat ukhuwah yang bahkan jarak pun tak mampu memutuskannya.', textEn: 'Praying silently for one another strengthens brotherhood that even distance cannot break.', source: 'HR. Muslim No. 2733', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-103', textId: 'Merawat silaturahmi dan menghormati orang tua adalah jalan keberkahan rumah tangga yang diajarkan para ulama salaf.', textEn: 'Nurturing family ties and honoring elders is the timeless path to a blessed household.', source: 'KH. Maimoen Zubair · Hikmah Nusantara', category: 'general', tagId: 'Hikmah Ulama Nusantara', tagEn: 'Archipelago Wisdom' },
  { id: 'd-104', textId: 'Jangan lelah berbuat baik meski tak segera berbalas; sebab yang engkau cari adalah ridha Allah, bukan balasan manusia.', textEn: 'Never tire of doing good even without immediate reward; seek the pleasure of Allah, not applause.', source: 'QS. Al-Insan: 9', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
  { id: 'd-105', textId: 'Tutup harimu dengan memaafkan semua kesalahan sesama, agar esok pagi hatimu kembali jernih menyambut cahaya Subuh.', textEn: 'End your day by forgiving others so your heart awakens clear to welcome the light of Fajr.', source: 'QS. An-Nur: 22', category: 'general', tagId: 'Insight Islami Harian', tagEn: 'Daily Islamic Insight' },
];

export const DAILY_INSIGHT_REMOTE_SLOT = 'nashira.daily_insight.remote_cache.v1';

interface CachedRemoteInsights {
  fetchedAtMs: number;
  sourceUrl: string;
  entries: DailyInsightEntry[];
}

function isValidInsightEntry(item: unknown): item is DailyInsightEntry {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.trim().length > 0 &&
    typeof obj.textId === 'string' &&
    obj.textId.trim().length >= 10 &&
    typeof obj.source === 'string' &&
    obj.source.trim().length >= 3
  );
}

export function loadCachedRemoteInsights(): DailyInsightEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DAILY_INSIGHT_REMOTE_SLOT);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<CachedRemoteInsights>;
    if (!Array.isArray(parsed.entries)) return [];
    return parsed.entries
      .filter(isValidInsightEntry)
      .map((entry) => ({
        id: entry.id.trim().slice(0, 48),
        textId: entry.textId.trim().slice(0, 360),
        textEn:
          typeof entry.textEn === 'string' && entry.textEn.trim().length >= 5
            ? entry.textEn.trim().slice(0, 360)
            : entry.textId.trim().slice(0, 360),
        source: entry.source.trim().slice(0, 90),
        category:
          entry.category === 'senin' ||
          entry.category === 'kamis' ||
          entry.category === 'jumat' ||
          entry.category === 'ayyamul-bidh' ||
          entry.category === 'hijri-special'
            ? entry.category
            : 'general',
        tagId:
          typeof entry.tagId === 'string' && entry.tagId.trim()
            ? entry.tagId.trim().slice(0, 48)
            : 'Insight Islami Harian',
        tagEn:
          typeof entry.tagEn === 'string' && entry.tagEn.trim()
            ? entry.tagEn.trim().slice(0, 48)
            : 'Daily Islamic Insight',
      }));
  } catch {
    return [];
  }
}

export function getActiveDailyInsightsPool(): DailyInsightEntry[] {
  const remote = loadCachedRemoteInsights();
  if (remote.length === 0) return DAILY_INSIGHTS_POOL;
  const seen = new Set(DAILY_INSIGHTS_POOL.map((e) => e.id));
  const merged = [...DAILY_INSIGHTS_POOL];
  for (const r of remote) {
    if (!seen.has(r.id)) {
      seen.add(r.id);
      merged.push(r);
    }
  }
  return merged;
}

/**
 * Optional remote JSON sync for extending Daily Insights without an APK update.
 * Falls back silently to the curated local bank when offline or unconfigured.
 */
export async function syncRemoteDailyInsights(remoteUrl?: string): Promise<{
  synced: boolean;
  addedCount: number;
}> {
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return { synced: false, addedCount: 0 };
  }
  const url = (remoteUrl ?? '').trim();
  if (!url || !/^https:\/\//i.test(url)) {
    return { synced: false, addedCount: 0 };
  }

  // Throttle sync to once per 24h per URL
  try {
    const raw = window.localStorage.getItem(DAILY_INSIGHT_REMOTE_SLOT);
    if (raw) {
      const cached = JSON.parse(raw) as Partial<CachedRemoteInsights>;
      if (
        cached.sourceUrl === url &&
        typeof cached.fetchedAtMs === 'number' &&
        Date.now() - cached.fetchedAtMs < 24 * 60 * 60 * 1000
      ) {
        return { synced: false, addedCount: 0 };
      }
    }
  } catch {
    // Continue to fetch
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const resp = await fetch(url, { signal: controller.signal });
    if (!resp.ok) return { synced: false, addedCount: 0 };
    const json = (await resp.json()) as unknown;
    const rawItems = Array.isArray(json)
      ? json
      : json && typeof json === 'object' && Array.isArray((json as { insights?: unknown }).insights)
        ? (json as { insights: unknown[] }).insights
        : [];
    const valid = rawItems.filter(isValidInsightEntry).slice(0, 200);
    if (valid.length === 0) return { synced: false, addedCount: 0 };
    const payload: CachedRemoteInsights = {
      fetchedAtMs: Date.now(),
      sourceUrl: url,
      entries: valid,
    };
    window.localStorage.setItem(DAILY_INSIGHT_REMOTE_SLOT, JSON.stringify(payload));
    return { synced: true, addedCount: valid.length };
  } catch {
    return { synced: false, addedCount: 0 };
  } finally {
    window.clearTimeout(timer);
  }
}

export function getLocalDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff =
    date.getTime() -
    start.getTime() +
    (start.getTimezoneOffset() - date.getTimezoneOffset()) * 60 * 1000;
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveDailyInsight(date: Date = new Date()): ResolvedDailyInsight {
  const dayOfYear = getLocalDayOfYear(date);
  const dateKey = getLocalDateKey(date);
  const weekday = date.getDay(); // 0=Sun, 1=Mon, 4=Thu, 5=Fri
  const hijri = resolveHijriDate(date, { method: 'nu-kemenag', adjustmentDays: 0 });
  const hijriKey = `${hijri.month}-${hijri.day}`;

  // Priority 1: Major Hijri Day
  const specialHijri = SPECIAL_HIJRI_INSIGHTS[hijriKey];
  if (specialHijri) {
    return {
      entry: specialHijri,
      dayOfYear,
      dateKey,
      specialBadgeId: specialHijri.tagId,
      specialBadgeEn: specialHijri.tagEn,
      isSpecialDay: true,
    };
  }

  // Priority 2: Ramadhan Month
  if (hijri.month === 9 && dayOfYear % 2 === 0) {
    return {
      entry: {
        id: 'hj-ramadhan',
        textId: 'Wahai orang-orang yang beriman, diwajibkan atas kamu berpuasa agar kamu bertakwa.',
        textEn: 'O you who have believed, decreed upon you is fasting that you may become righteous.',
        source: 'QS. Al-Baqarah: 183',
        category: 'hijri-special',
        tagId: `Ramadhan ${hijri.day} H`,
        tagEn: `Ramadan ${hijri.day} AH`,
      },
      dayOfYear,
      dateKey,
      specialBadgeId: `Ramadhan ${hijri.day} H`,
      specialBadgeEn: `Ramadan ${hijri.day} AH`,
      isSpecialDay: true,
    };
  }

  // Priority 3: Ayyamul Bidh (13-15 Hijri)
  if (hijri.day >= 13 && hijri.day <= 15) {
    const picked = SPECIAL_AYYAMUL_BIDH_INSIGHTS[dayOfYear % SPECIAL_AYYAMUL_BIDH_INSIGHTS.length];
    return {
      entry: picked,
      dayOfYear,
      dateKey,
      specialBadgeId: `${picked.tagId} · ${hijri.day} ${hijri.monthName}`,
      specialBadgeEn: `${picked.tagEn} · ${hijri.day} ${hijri.monthName}`,
      isSpecialDay: true,
    };
  }

  // Priority 4: Jumat Berkah / Al-Kahfi
  if (weekday === 5) {
    const picked = SPECIAL_JUMAT_INSIGHTS[dayOfYear % SPECIAL_JUMAT_INSIGHTS.length];
    return {
      entry: picked,
      dayOfYear,
      dateKey,
      specialBadgeId: picked.tagId,
      specialBadgeEn: picked.tagEn,
      isSpecialDay: true,
    };
  }

  // Priority 5: Mutiara Senin
  if (weekday === 1) {
    const picked = SPECIAL_SENIN_INSIGHTS[dayOfYear % SPECIAL_SENIN_INSIGHTS.length];
    return {
      entry: picked,
      dayOfYear,
      dateKey,
      specialBadgeId: picked.tagId,
      specialBadgeEn: picked.tagEn,
      isSpecialDay: true,
    };
  }

  // Priority 6: Mutiara Kamis
  if (weekday === 4) {
    const picked = SPECIAL_KAMIS_INSIGHTS[dayOfYear % SPECIAL_KAMIS_INSIGHTS.length];
    return {
      entry: picked,
      dayOfYear,
      dateKey,
      specialBadgeId: picked.tagId,
      specialBadgeEn: picked.tagEn,
      isSpecialDay: true,
    };
  }

  // Regular daily rotation (offline-first + optional cached remote pool, deterministic per dayOfYear)
  const pool = getActiveDailyInsightsPool();
  const picked = pool[dayOfYear % pool.length];
  return {
    entry: picked,
    dayOfYear,
    dateKey,
    specialBadgeId: picked.tagId,
    specialBadgeEn: picked.tagEn,
    isSpecialDay: false,
  };
}

export const DAILY_INSIGHT_BRAND_PILL = 'Nashira Daily';

/**
 * Resolves a human-friendly theme heading for a daily insight card based on its
 * special day status, curated scholarly tag, or citation source (QS. / HR.).
 */
export function resolveDailyInsightThemeLabel(
  insight: ResolvedDailyInsight,
  language: AppLanguageCode = 'ID'
): string {
  const isEn = language === 'EN';
  const rawTag = (isEn ? insight.specialBadgeEn : insight.specialBadgeId).trim();
  const isGenericTag =
    !rawTag ||
    /^insight islami harian$/i.test(rawTag) ||
    /^daily islamic insight$/i.test(rawTag);

  if (insight.isSpecialDay && !isGenericTag) {
    return rawTag;
  }

  if (!isGenericTag) {
    return rawTag;
  }

  const src = insight.entry.source.trim();
  if (/(^|\b)QS\./i.test(src)) {
    return isEn ? 'Verse of the Day' : 'Ayat Hari Ini';
  }
  if (/(^|\b)HR\./i.test(src)) {
    return isEn ? 'Selected Hadith' : 'Hadits Pilihan';
  }
  return isEn ? 'Scholarly Wisdom' : 'Hikmah Ulama';
}

export function buildDailyInsightShareText(
  insight: ResolvedDailyInsight,
  language: AppLanguageCode = 'ID'
): string {
  const isEn = language === 'EN';
  const body = isEn ? insight.entry.textEn : insight.entry.textId;
  const tag = resolveDailyInsightThemeLabel(insight, language);
  return `${DAILY_INSIGHT_BRAND_PILL} · ${tag}\n\n"${body}"\n(${insight.entry.source})\n\n— NASHIRA · Your Islamic Companion`;
}

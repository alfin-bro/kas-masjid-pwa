import { reactive } from 'vue';
import { day, shiftMonth, getCycleFriday, getWeekRangeFromFriday, getMonthLabel, fmt, terbilang, nearestCityName } from '../utils/format';

export const FUND = { ops: 'Kas Operasional', bangun: 'Kas Pembangunan', taklim: 'Kas Majelis Taklim' };
export const FUND_HOME = { ops: 'Kas Operasional', bangun: 'Kas Pembangunan' };
export const FUND_SHORT = { ops: 'Operasional', bangun: 'Pembangunan', taklim: 'Majelis Taklim' };
export const GRP = { bapak: 'Bapak-bapak', ibu: 'Ibu-ibu', umum: 'Umum' };
export const EV_KINDS = { Kajian: 'Kajian', Sosial: 'Sosial', Pendidikan: 'Pendidikan' };
export const OPEN = { ops: 8450000, bangun: 128000000, taklim: 2650000 };
export const TARGET = 350000000;

export const CAT = {
  in: ['Infaq Jumat', 'Infaq Kotak Amal', 'Infaq Majelis Taklim', 'Donasi Transfer', 'Wakaf Pembangunan', 'Zakat & Fidyah', 'Lainnya'],
  out: ['Listrik & Air', 'Kebersihan', 'Honor Petugas', 'Honor Ustadz/ah', 'Konsumsi Kajian', 'Material Bangunan', 'Upah Tukang', 'Perlengkapan', 'Santunan Sosial', 'Lainnya']
};

export const POSTER_PRESETS = [
  { key: 'bapak', label: 'Masjid', src: '/assets/kajian-bapak.jpg' },
  { key: 'ibu', label: 'Serambi', src: '/assets/kajian-ibu.jpg' },
  { key: 'sosial', label: 'Jum’at', src: '/assets/jumat-berkah.jpg' },
  { key: 'hero', label: 'Halaman', src: '/assets/masjid-hero.jpg' }
];

export function defaultEventPoster(group) {
  if (group === 'ibu') return '/assets/kajian-ibu.jpg';
  if (group === 'umum') return '/assets/jumat-berkah.jpg';
  return '/assets/kajian-bapak.jpg';
}

export function getEventPoster(e) {
  if (e?.poster) return e.poster;
  return defaultEventPoster(e?.group);
}

export const DONATION = {
  ops: {
    nmid: 'ID1026348901245',
    merchant: 'MASJID BABUL JANNAH · OPS',
    seed: 299031,
    banks: [
      { code: 'BSI', name: 'Bank Syariah Indonesia', number: '7189 0452 10', holder: 'DKM Masjid Babul Jannah (Operasional)' },
      { code: 'Mandiri', name: 'Bank Mandiri', number: '1560 0148 9203 4', holder: 'DKM Masjid Babul Jannah' }
    ]
  },
  bangun: {
    nmid: 'ID1026348909876',
    merchant: 'MASJID BABUL JANNAH · PEMBANGUNAN',
    seed: 299099,
    banks: [
      { code: 'BSI', name: 'Bank Syariah Indonesia', number: '7189 0452 99', holder: 'Panitia Pembangunan Masjid Babul Jannah' },
      { code: 'BCA Syariah', name: 'Bank BCA Syariah', number: '0420 0891 55', holder: 'Panitia Pembangunan Masjid Babul Jannah' }
    ]
  },
  taklim: {
    nmid: 'ID1026348905512',
    merchant: 'MAJELIS TAKLIM BABUL JANNAH',
    seed: 299077,
    banks: [
      { code: 'BSI', name: 'Bank Syariah Indonesia', number: '7189 0452 55', holder: 'Majelis Taklim Ibu-ibu Babul Jannah' }
    ]
  }
};

export const FRIDAY_OFFICERS = {
  khotib: 'Ust. H. Ahmad Fauzi, Lc.',
  imam: 'Ust. Ridwan Hakim',
  muadzin: 'Bpk. Syamsul Bahri',
  theme: 'Menjaga Amanah & Keberkahan Harta di Jalan Allah'
};

export const HADITHS = [
  { text: 'Sedekah tidak akan mengurangi harta. Tidak ada orang yang memberi maaf melainkan Allah akan menambah kemuliaannya.', source: 'HR. Muslim no. 2588' },
  { text: 'Amalan yang paling dicintai oleh Allah adalah amalan yang kontinu walaupun sedikit.', source: 'HR. Bukhari no. 6465 & Muslim' },
  { text: 'Barang siapa membangun masjid karena Allah, niscaya Allah akan membangunkan baginya rumah yang semisal di surga.', source: 'HR. Bukhari no. 450 & Muslim' },
  { text: 'Sebaik-baik kalian adalah orang yang mempelajari Al-Qur’an dan mengajarkannya.', source: 'HR. Bukhari no. 5027' },
  { text: 'Barang siapa menempuh jalan untuk mencari ilmu, maka Allah akan mudahkan baginya jalan menuju surga.', source: 'HR. Muslim no. 2699' },
  { text: 'Berikanlah kabar gembira kepada orang-orang yang berjalan menuju masjid dalam kegelapan dengan cahaya yang sempurna di hari kiamat.', source: 'HR. Abu Dawud no. 561' },
  { text: 'Sesungguhnya Allah tidak melihat rupa dan harta kalian, tetapi Dia melihat hati dan amal perbuatan kalian.', source: 'HR. Muslim no. 2564' },
  { text: 'Sungguh menakjubkan urusan seorang mukmin. Semua urusannya baik: jika mendapat nikmat ia bersyukur, jika tertimpa musibah ia bersabar.', source: 'HR. Muslim no. 2999' }
];

export const DAILY_CHECKS = [
  { id: 'shalat', label: 'Shalat 5 waktu' },
  { id: 'ngaji', label: 'Ngaji / tilawah' },
  { id: 'sedekah', label: 'Sedekah hari ini' },
  { id: 'dzikir', label: 'Dzikir harian' }
];

export const STAFF_POSITION_PRESETS = [
  'Ketua DKM',
  'Sekretaris',
  'Bendahara Operasional',
  'Bendahara Pembangunan',
  'Bendahara MT',
  'Media & Dakwah',
  'Ketua TPQ',
  'Ketua Majelis Taklim',
  'Ketua Panitia Kurban',
  'Bagian Konsumsi',
  'Marbot'
];

export const JUMAT_MENU_CATS = [
  { key: 'makanan', label: 'Makanan' },
  { key: 'cemilan', label: 'Cemilan' },
  { key: 'minuman', label: 'Minuman' }
];

export const DKM_ROSTER = [
  ['Ketua DKM', 'H. Ahmad Subhan'],
  ['Sekretaris', 'Ust. Ridwan Hakim'],
  ['Bendahara Operasional', 'Adi Prastiyo'],
  ['Bendahara Pembangunan', 'H. Hendra Wijaya'],
  ['Bendahara Majelis Taklim', 'Hj. Siti Aminah'],
  ['Media & Dakwah', 'Muhammad Fajar'],
  ['Koordinator TPQ', 'Ustzh. Nur Hasanah']
];

export const QURBAN_PACKAGES = [
  { id: 'sapi-patungan', title: 'Patungan Sapi (1/7)', price: 3250000, weight: 'Bobot hidup ± 320–350 kg', slots: 28, filled: 19, desc: 'Sudah termasuk biaya pemotongan, pengemasan higienis besek bambu, dan distribusi ke warga Mustika Park Place & dhuafa sekitar Setu.' },
  { id: 'sapi-utuh', title: 'Sapi Utuh (1 Ekor)', price: 22500000, weight: 'Bobot hidup ± 340–380 kg', slots: 5, filled: 3, desc: 'Sapi pilihan bersertifikat sehat dinas peternakan, disaksikan langsung saat penyembelihan.' },
  { id: 'kambing-std', title: 'Kambing / Domba Standar', price: 2850000, weight: 'Bobot hidup ± 28–32 kg', slots: 30, filled: 14, desc: 'Memenuhi syarat umur & kesehatan syar’i, hak shohibul qurban 1/3 bagian siap antar.' },
  { id: 'kambing-super', title: 'Kambing / Domba Super', price: 3600000, weight: 'Bobot hidup ± 36–42 kg', slots: 15, filled: 6, desc: 'Ukuran premium untuk keluarga besar, laporan dokumentasi penyembelihan dikirim via WhatsApp.' }
];

export const TPQ_CLASSES = [
  { level: 'Kelas Iqro 1–3', age: 'Usia 5–7 tahun', schedule: 'Senin – Jumat, 16.00 – 17.00 WIB', focus: 'Pengenalan huruf hijaiyah, makhroj dasar & doa harian' },
  { level: 'Kelas Iqro 4–6 & Tajwid', age: 'Usia 7–10 tahun', schedule: 'Senin – Jumat, 16.00 – 17.15 WIB', focus: 'Kelancaran membaca, hukum nun/mim sukun & praktik wudhu-shalat' },
  { level: 'Kelas Al-Qur’an & Tahfidz', age: 'Usia 9–14 tahun', schedule: 'Senin – Jumat, 16.15 – 17.30 WIB', focus: 'Tahsin tilawah, hafalan Juz 30 (Juz Amma) & adab Islami' }
];

// ============================================================
// Konstanta 3 Fitur Baru (Kabar Warga, Layanan Marbot/Aset, Jumat Berkah)
// [MOCK / LOCAL STATE - Siap disambungkan ke REST API / Supabase]
// ============================================================
export const ANNOUNCEMENT_CATS = {
  sakit: { label: 'Kabar Sakit', badgeClass: 'is-cat-sakit' },
  duka: { label: 'Berita Duka', badgeClass: 'is-cat-duka' },
  sosial: { label: 'Info Sosial', badgeClass: 'is-cat-sosial' }
};

export const QUICK_PRAYERS = [
  'Syafakallah, semoga lekas sembuh',
  'Innalillahi, semoga husnul khatimah',
  'Semoga dimudahkan urusannya'
];

export const FACILITY_LOCATIONS = {
  wudhu: 'Tempat Wudhu',
  ruang_utama: 'Ruang Utama',
  toilet: 'Toilet',
  parkiran: 'Parkiran'
};

export const FACILITY_STATUS = {
  dilaporkan: { label: 'Dilaporkan', badgeClass: 'is-st-reported' },
  diproses: { label: 'Diproses', badgeClass: 'is-st-progress' },
  selesai: { label: 'Selesai', badgeClass: 'is-st-done' }
};

// Built-in 5 Official Roles — each with a UNIQUE Access Code!
// Only Master can view/change codes or switch into any role.
export const BUILTIN_ROLES = [
  { id: 'bendahara_ops', code: 'OPS-2026', name: 'Bendahara Operasional Masjid', desc: 'Khusus kelola kas operasional & maklumat Jum’at', icon: 'wallet', scope: 'ops', perms: ['kas_ops'], builtin: true },
  { id: 'bendahara_bangun', code: 'BGN-2026', name: 'Bendahara Pembangunan Masjid', desc: 'Khusus kelola kas pembangunan & progres target', icon: 'building', scope: 'bangun', perms: ['kas_bangun'], builtin: true },
  { id: 'bendahara_taklim', code: 'MTI-2026', name: 'Bendahara MT', desc: 'Khusus kelola kas & laporan keuangan Majelis Taklim', icon: 'heart-handshake', scope: 'taklim', perms: ['kas_taklim'], builtin: true },
  { id: 'media', code: 'MED-2026', name: 'Bagian Media & Dakwah', desc: 'Artikel Mutiara Hati, jadwal kajian, event & poster 4:5', icon: 'megaphone', scope: null, perms: ['kegiatan', 'artikel'], builtin: true },
  { id: 'master', code: 'MASTER-BJ', name: 'Master (Super Admin)', desc: 'Akses penuh seluruh kas, agenda, artikel & kelola kode role', icon: 'shield', scope: 'all', perms: ['kas_all', 'kegiatan', 'artikel', 'roles'], builtin: true }
];

const mkTx = (id, dateStr, fund, type, cat, title, amount, donor = '', method = 'Tunai') => ({
  id, date: dateStr, fund, type, cat, title, amount, donor, method, void: false
});
const mkEv = (id, ahead, group, kind, title, speaker, time, place, desc = '', poster = '') => ({
  id, date: day(ahead), group, kind, title, speaker, time, place, desc, poster
});

const DEFAULT_DATA = {
  tx: [
    mkTx(101, day(0), 'ops', 'in', 'Infaq Kotak Amal', 'Kotak Amal Shubuh pekan ini', 333000, 'Jamaah Shubuh', 'Tunai'),
    mkTx(102, day(0), 'bangun', 'in', 'Donasi Transfer', 'Donasi semen & bata', 2500000, 'Hamba Allah', 'Transfer'),
    mkTx(103, day(0), 'taklim', 'in', 'Infaq Majelis Taklim', 'Infaq kajian rutin Ibu-ibu', 485000, 'Jamaah Ibu-ibu', 'Tunai'),
    mkTx(104, day(-1), 'ops', 'out', 'Kebersihan', 'Pembersih lantai', 23000, '', 'Tunai'),
    mkTx(105, day(-1), 'taklim', 'out', 'Konsumsi Kajian', 'Snack & air mineral majelis', 165000, '', 'Tunai'),
    mkTx(106, day(-2), 'ops', 'out', 'Perlengkapan', 'Air mineral, pewangi dan tisu', 33000, '', 'Tunai'),
    mkTx(107, day(-4), 'ops', 'in', 'Infaq Jumat', 'Pemasukan kotak amal hari Jum\'at', 232000, 'Jamaah Jum\'at', 'Tunai'),
    mkTx(108, day(-4), 'ops', 'out', 'Honor Petugas', 'Operasional Jum\'at', 350000, '', 'Tunai'),
    mkTx(109, day(-5), 'bangun', 'out', 'Material Bangunan', 'Semen 40 sak', 2680000, '', 'Transfer'),
    mkTx(110, day(-8), 'taklim', 'in', 'Infaq Majelis Taklim', 'Infaq tahsin pekan lalu', 540000, 'Ibu-ibu MPP', 'Tunai'),
    mkTx(111, day(-8), 'taklim', 'out', 'Honor Ustadz/ah', 'Bisyarah Ustadzah kajian', 300000, '', 'Tunai'),
    mkTx(112, day(-10), 'ops', 'in', 'Infaq Jumat', 'Infaq shalat Jum\'at pekan lalu', 3240000, 'Jamaah Jum\'at', 'Tunai'),
    mkTx(113, day(-11), 'ops', 'out', 'Listrik & Air', 'Tagihan listrik masjid', 1145000, '', 'Transfer'),
    mkTx(114, day(-12), 'bangun', 'out', 'Upah Tukang', 'Upah tukang sepekan', 4200000, '', 'Tunai'),
    mkTx(115, day(-16), 'bangun', 'in', 'Wakaf Pembangunan', 'Wakaf keramik lantai 2', 7500000, 'Keluarga Bpk. Hendra', 'Transfer'),
    mkTx(116, day(-18), 'ops', 'in', 'Infaq Jumat', 'Infaq shalat Jum\'at', 2975000, 'Jamaah Jum\'at', 'QRIS'),
    mkTx(117, day(-19), 'ops', 'out', 'Honor Petugas', 'Honor marbot bulanan', 1800000, '', 'Transfer'),
    mkTx(118, day(-24), 'ops', 'in', 'Infaq Jumat', 'Infaq shalat Jum\'at', 2840000, 'Jamaah Jum\'at', 'Tunai'),
    mkTx(119, day(-25), 'taklim', 'in', 'Infaq Majelis Taklim', 'Infaq bulanan Majelis Taklim', 920000, 'Jamaah Ibu-ibu', 'Transfer'),
    mkTx(120, shiftMonth(1, 22), 'ops', 'in', 'Infaq Jumat', 'Rekap infaq Jumat bulan lalu', 9650000, 'Jamaah Jumat', 'Tunai'),
    mkTx(121, shiftMonth(1, 18), 'bangun', 'in', 'Wakaf Pembangunan', 'Wakaf besi & pasir', 6400000, 'Hamba Allah', 'Transfer'),
    mkTx(122, shiftMonth(1, 16), 'taklim', 'in', 'Infaq Majelis Taklim', 'Rekap infaq Majelis Taklim', 1450000, 'Jamaah Ibu-ibu', 'Tunai'),
    mkTx(123, shiftMonth(1, 14), 'ops', 'out', 'Listrik & Air', 'Listrik, air & honor', 3120000, '', 'Transfer'),
    mkTx(124, shiftMonth(1, 12), 'taklim', 'out', 'Santunan Sosial', 'Santunan dhuafa Majelis Taklim', 750000, '', 'Tunai'),
    mkTx(125, shiftMonth(1, 10), 'bangun', 'out', 'Material Bangunan', 'Pembelian bata ringan', 4850000, '', 'Transfer'),
    mkTx(126, shiftMonth(2, 20), 'ops', 'in', 'Infaq Jumat', 'Rekap infaq 2 bulan lalu', 8900000, 'Jamaah Jumat', 'Tunai'),
    mkTx(127, shiftMonth(2, 16), 'bangun', 'in', 'Donasi Transfer', 'Donasi atap kanopi', 5200000, 'Keluarga Bpk. Rizal', 'Transfer'),
    mkTx(128, shiftMonth(2, 12), 'ops', 'out', 'Honor Petugas', 'Operasional & marbot', 2950000, '', 'Transfer'),
    mkTx(129, shiftMonth(3, 19), 'ops', 'in', 'Infaq Jumat', 'Rekap infaq 3 bulan lalu', 8400000, 'Jamaah Jumat', 'Tunai'),
    mkTx(130, shiftMonth(3, 15), 'bangun', 'in', 'Wakaf Pembangunan', 'Wakaf jendela aluminium', 4900000, 'Hamba Allah', 'QRIS'),
    mkTx(131, shiftMonth(5, 12), 'bangun', 'in', 'Wakaf Pembangunan', 'Donasi awal lantai 2', 6200000, 'Hamba Allah', 'Transfer'),
    mkTx(132, shiftMonth(10, 15), 'bangun', 'in', 'Wakaf Pembangunan', 'Wakaf Ramadhan Q1', 14800000, 'Jamaah Ramadhan', 'Transfer'),
    mkTx(133, shiftMonth(14, 15), 'ops', 'in', 'Infaq Jumat', 'Rekap infaq tahun lalu', 24500000, 'Jamaah Jumat', 'Tunai'),
    mkTx(134, shiftMonth(14, 10), 'ops', 'out', 'Honor Petugas', 'Operasional tahun lalu', 13200000, '', 'Transfer')
  ],
  ev: [
    mkEv(201, 1, 'bapak', 'Kajian', 'Fiqih shalat berjamaah & adab saf', 'Ust. Ahmad Fauzi, Lc.', 'Ba’da Maghrib', 'Ruang Utama', 'Membahas adab makmum masbuq, meluruskan shaf, dan keutamaan shalat berjamaah di masjid. Terbuka untuk jamaah Bapak-bapak.', '/assets/kajian-bapak.jpg'),
    mkEv(202, 2, 'ibu', 'Kajian', 'Adab dan harmonisasi keluarga sakinah', 'Ustzh. Siti Aminah', '09.00 WIB', 'Serambi Timur', 'Kajian rutin Majlis Taklim Ibu-ibu membahas membangun ketenangan rumah tangga sesuai teladan Rasulullah. Disarankan membawa catatan.', '/assets/kajian-ibu.jpg'),
    mkEv(203, 3, 'umum', 'Sosial', 'Jum’at Berkah: berbagi 150 paket makan', 'Bidang Sosial & Relawan DKM', 'Ba’da Jum’at', 'Halaman Masjid', 'Program rutin berbagi nasi box dan kurma untuk jamaah Jum’at, pengemudi ojek daring, dan warga sekitar Mustika Park Place.', '/assets/jumat-berkah.jpg'),
    mkEv(204, 4, 'bapak', 'Sosial', 'Kerja bakti & eco-mosque halaman masjid', 'Koordinator DKM', '07.00 WIB', 'Halaman Masjid', 'Gotong royong membersihkan area parkir, tempat wudhu, dan penghijauan taman masjid. Tersedia sarapan hangat bersama jamaah.', '/assets/masjid-hero.jpg'),
    mkEv(205, 5, 'ibu', 'Pendidikan', 'Kelas Tahsin & Tadarus Al-Qur’an (BBAQ)', 'Ustzh. Nur Hasanah', '16.00 WIB', 'Ruang TPQ', 'Perbaikan makharijul huruf dan tajwid Juz 30 secara berkelompok. Harap membawa mushaf Al-Qur’an masing-masing.', '/assets/kajian-ibu.jpg'),
    mkEv(206, 6, 'umum', 'Sosial', 'Santunan anak yatim & paket sembako dhuafa', 'Baitul Maal Babul Jannah', '08.30 WIB', 'Serambi Utama', 'Penyaluran santunan bulanan dan paket sembako hasil infaq jamaah kepada anak yatim serta keluarga prasejahtera sekitar Setu.', '/assets/jumat-berkah.jpg'),
    mkEv(207, 8, 'bapak', 'Pendidikan', 'Pelatihan pengurusan jenazah (Fardhu Kifayah)', 'Ust. Ridwan Hakim', '08.00 WIB', 'Ruang Utama', 'Praktik langsung memandikan, mengkafani, dan menshalatkan jenazah sesuai sunnah agar setiap blok memiliki kader terlatih.', '/assets/kajian-bapak.jpg'),
    mkEv(208, 9, 'ibu', 'Kajian', 'Fiqih wanita & amalan harian muslimah', 'Ustzh. Rahmawati, M.Ag.', '09.30 WIB', 'Serambi Timur', 'Pembahasan praktis fiqih bersuci, shalat, dan menjaga istiqamah amalan sunnah di tengah aktivitas rumah tangga.', '/assets/kajian-ibu.jpg'),
    mkEv(209, 10, 'umum', 'Pendidikan', 'Kajian remaja masjid & tadabbur Qur’an', 'Pemuda Masjid Babul Jannah', '15.30 WIB', 'Serambi Barat', 'Forum santai pemuda dan remaja sekitar Mustika Park Place untuk membangun ukhuwah, literasi Qur’an, dan persiapan Ramadhan.', '/assets/masjid-hero.jpg')
  ],
  posts: [
    {
      id: 301,
      title: 'Menjaga istiqamah ibadah di tengah kesibukan kerja',
      date: day(-3),
      author: 'Bidang Dakwah DKM',
      tag: 'Mutiara Hati',
      cover: '/assets/kajian-bapak.jpg',
      likes: 24,
      body: 'Kesibukan harian sering kali membuat waktu ibadah terasa sempit. Padahal keberkahan waktu lahir ketika kita mendahulukan hak Allah sebelum urusan dunia.\n\nMulailah dari langkah kecil yang konsisten: menjaga shalat berjamaah di awal waktu, meluangkan 10 menit membaca satu halaman Al-Qur’an seusai Subuh, dan membiasakan sedekah harian semampunya.\n\nAmalan yang sedikit namun terus-menerus jauh lebih dicintai Allah dibandingkan semangat sesaat yang mudah terputus.'
    },
    {
      id: 302,
      title: 'Transparansi amanah kas masjid sebagai pilar kepercayaan umat',
      date: day(-9),
      author: 'Pengurus DKM Babul Jannah',
      tag: 'Info DKM',
      cover: '/assets/masjid-hero.jpg',
      likes: 19,
      body: 'Setiap rupiah yang dititipkan jamaah melalui kotak amal, infaq Jumat, maupun wakaf pembangunan adalah amanah besar yang kelak dipertanggungjawabkan.\n\nMelalui buku kas digital terbuka ini, jamaah dapat memantau arus kas operasional, pembangunan, dan majelis taklim secara langsung kapan pun dibutuhkan.\n\nSemoga keterbukaan ini menumbuhkan ketenangan hati dan semangat bersama dalam memakmurkan Masjid Babul Jannah.'
    }
  ],
  roles: structuredClone(BUILTIN_ROLES),
  staff: [
    { id: 401, name: 'H. Ahmad Subhan', gender: 'pria', contact: '0811-8800-1100', position: 'Ketua DKM', hasDashboardAccess: true, roleId: 'master' },
    { id: 402, name: 'Ust. Ridwan Hakim', gender: 'pria', contact: '0812-8800-1105', position: 'Sekretaris', hasDashboardAccess: false, roleId: null },
    { id: 403, name: 'Adi Prastiyo', gender: 'pria', contact: '0812-8800-1101', position: 'Bendahara Operasional', hasDashboardAccess: true, roleId: 'bendahara_ops' },
    { id: 404, name: 'H. Hendra Wijaya', gender: 'pria', contact: '0812-8800-1102', position: 'Bendahara Pembangunan', hasDashboardAccess: true, roleId: 'bendahara_bangun' },
    { id: 405, name: 'Hj. Siti Aminah', gender: 'wanita', contact: '0813-8800-1103', position: 'Bendahara MT', hasDashboardAccess: true, roleId: 'bendahara_taklim' },
    { id: 406, name: 'Muhammad Fajar', gender: 'pria', contact: '0815-8800-1104', position: 'Media & Dakwah', hasDashboardAccess: true, roleId: 'media' },
    { id: 407, name: 'Ustzh. Nur Hasanah', gender: 'wanita', contact: '0813-8800-1106', position: 'Ketua TPQ', hasDashboardAccess: false, roleId: null },
    { id: 408, name: 'Hj. Rahmawati', gender: 'wanita', contact: '0813-8800-1107', position: 'Ketua Majelis Taklim', hasDashboardAccess: false, roleId: null },
    { id: 409, name: 'Agus Salim', gender: 'pria', contact: '0812-8800-1108', position: 'Ketua Panitia Kurban', hasDashboardAccess: false, roleId: null },
    { id: 410, name: 'Dewi Rahmawati', gender: 'wanita', contact: '0813-8800-1109', position: 'Bagian Konsumsi', hasDashboardAccess: false, roleId: null }
  ],
  // Default session is GUEST (no dashboard redirect!)
  session: {
    type: 'guest', // 'guest' | 'jamaah' | 'pengurus'
    user: null,
    roleId: null,
    activeRoleId: null, // Only Master can switch activeRoleId to inspect other roles!
    previewAsJamaah: false // Pengurus can preview Jamaah UI to verify live updates
  },
  waOptIn: true,
  profile: {
    name: '',
    gender: '', // 'pria' | 'wanita'
    phone: '',
    email: '',
    houseNo: '',
    address: 'Mustika Park Place, Setu - Bekasi',
    familyCount: 4
  },
  locMode: 'auto',
  city: 'Bekasi',
  gps: null,
  lastUpdated: Date.now(),
  treasurerName: 'Adi Prastiyo',
  taklimTreasurerName: 'Hj. Siti Aminah',
  checks: {},
  savedEv: [],
  likedPosts: [],
  savedPosts: [],
  likedPortals: [],

  // [MOCK / LOCAL STATE] 1. Papan Kabar Warga & Titip Doa (announcements)
  announcements: [
    {
      id: 501,
      category: 'sakit',
      title: 'Mohon doa kesembuhan untuk Bpk. H. Prabowo (Blok C2)',
      description: 'Saat ini beliau sedang menjalani perawatan rawat inap di RS Hermina Grand Wisata. Mohon keikhlasan doa seluruh jamaah agar Allah mengangkat penyakit beliau dan diberi kesembuhan sempurna.',
      status: 'approved',
      amin_count: 34,
      prayers: [
        { id: 1, text: 'Syafakallah, semoga lekas sembuh', author: 'Bpk. Ridwan (Blok B1)', created_at: day(0) },
        { id: 2, text: 'Semoga dimudahkan urusannya', author: 'Ibu Siti (Blok A4)', created_at: day(0) }
      ],
      created_at: day(0)
    },
    {
      id: 502,
      category: 'duka',
      title: 'Innalillahi, berpulang ibunda dari Bpk. Arifin (Blok A7)',
      description: 'Telah berpulang ke rahmatullah Ibu Hj. Fatimah binti Hasan pada pukul 05.20 WIB. Shalat jenazah dilaksanakan ba\'da Dzuhur di Masjid Babul Jannah. Semoga almarhumah husnul khatimah.',
      status: 'approved',
      amin_count: 52,
      prayers: [
        { id: 3, text: 'Innalillahi, semoga husnul khatimah', author: 'Keluarga Blok C4', created_at: day(-1) }
      ],
      created_at: day(-1)
    },
    {
      id: 503,
      category: 'sosial',
      title: 'Donor darah rutin & cek tensi gratis warga Mustika Park Place',
      description: 'Bekerja sama dengan PMI Kabupaten Bekasi di Serambi Utama Masjid Babul Jannah, Ahad pukul 08.00 sampai 11.30 WIB. Terbuka untuk jamaah dan warga sekitar usia 17 sampai 60 tahun.',
      status: 'approved',
      amin_count: 19,
      prayers: [
        { id: 4, text: 'Semoga dimudahkan urusannya', author: 'Pengurus RT 03', created_at: day(-2) }
      ],
      created_at: day(-2)
    }
  ],
  aminedAnnouncements: [],
  mySubmittedAnnouncements: [],

  // [MOCK / LOCAL STATE] 2A. Lapor Fasilitas Marbot (facility_reports)
  facility_reports: [
    {
      id: 601,
      location: 'wudhu',
      photo_url: '/assets/masjid-hero.jpg',
      note: 'Kran wudhu sisi kiri nomor 3 agak bocor saat ditutup penuh, air masih menetes pelan.',
      status: 'diproses',
      after_photo_url: '',
      created_at: day(0)
    },
    {
      id: 602,
      location: 'ruang_utama',
      photo_url: '/assets/kajian-bapak.jpg',
      note: 'AC split sebelah kanan shaf depan kurang dingin, perlu pembersihan filter.',
      status: 'selesai',
      after_photo_url: '/assets/kajian-bapak.jpg',
      created_at: day(-3)
    },
    {
      id: 603,
      location: 'parkiran',
      photo_url: '/assets/masjid-hero.jpg',
      note: 'Lampu sorot sudut parkiran motor padam saat malam hari ba\'da Isya.',
      status: 'dilaporkan',
      after_photo_url: '',
      created_at: day(-1)
    }
  ],

  // [MOCK / LOCAL STATE] 3. Tracker Jumat Berkah Real-Time (dikelola khusus Bendahara Majelis Taklim)
  jumat_berkah_cycles: [
    {
      id: 801,
      friday_date: getCycleFriday(new Date(), 0),
      target_portions: 150,
      collected_portions: 112,
      price_per_portion: 18000,
      distribution_photo_url: '/assets/jumat-berkah.jpg',
      distribution_caption: 'Dokumentasi penyaluran Jumat pekan lalu: 150 paket nasi box dan air mineral dibagikan ba\'da Jumat untuk jamaah, pengemudi ojek daring, dan warga sekitar Mustika Park Place.',
      menu_groups: {
        makanan: ['Nasi Putih Pulen', 'Sayur Sop', 'Ayam Balado'],
        cemilan: ['Donat JCO', 'Roti Bundar'],
        minuman: ['Es Durian', 'Air Mineral Gelas']
      },
      menu_items: [
        'Nasi Putih Pulen',
        'Sayur Sop',
        'Ayam Balado',
        'Donat JCO',
        'Roti Bundar',
        'Es Durian',
        'Air Mineral Gelas'
      ],
      duty_officers: [
        { id: 1, role: 'Penanggung Jawab', name: 'Hj. Siti Aminah (Bendahara MT)', shift: '08.30 - 13.00 WIB' },
        { id: 2, role: 'Koordinator Dapur & Menu', name: 'Ibu Dewi Rahmawati (Blok B2)', shift: '07.30 - 11.00 WIB' },
        { id: 3, role: 'Tim Packing & Serambi', name: 'Ibu Nurul Hidayah & Ibu Rina', shift: '10.30 - 12.30 WIB' },
        { id: 4, role: 'Tim Distribusi Halaman', name: 'Bpk. Syamsul & Remaja Masjid', shift: '12.15 - 13.00 WIB' }
      ],
      supporting_info: {
        time: 'Ba\'da Shalat Jum\'at (mulai 12.30 WIB)',
        location: 'Serambi Utama & Gerbang Masjid Babul Jannah',
        dropoff_deadline: 'Pengantaran makanan langsung paling lambat 11.15 WIB',
        recipients: 'Jamaah Jum\'at, pengemudi ojek daring, petugas kebersihan & warga sekitar Setu'
      },
      expenses: [
        { id: 1, title: 'Belanja ayam, beras & bumbu dapur (112 porsi)', amount: 1280000, date: day(-1) },
        { id: 2, title: 'Box makanan kraft, sendok & tisu', amount: 165000, date: day(-1) },
        { id: 3, title: 'Air mineral 4 dus & kurma', amount: 185000, date: day(0) }
      ]
    }
  ],
  contributions: [
    {
      id: 901,
      cycle_id: 801,
      donor_name: 'Keluarga Bpk. Agus (Blok C1)',
      type: 'qris',
      portions: 30,
      delivery_eta: '',
      proof_url: '/assets/jumat-berkah.jpg',
      proof_via: 'upload',
      status: 'verified',
      created_at: day(-1)
    },
    {
      id: 902,
      cycle_id: 801,
      donor_name: 'Hamba Allah',
      type: 'qris',
      portions: 40,
      delivery_eta: '',
      proof_url: '',
      proof_via: 'wa',
      status: 'verified',
      created_at: day(-1)
    },
    {
      id: 903,
      cycle_id: 801,
      donor_name: 'Ibu-ibu Majelis Taklim Blok B',
      type: 'antar_langsung',
      portions: 25,
      delivery_eta: '10.30 WIB',
      proof_url: '',
      proof_via: 'antar',
      status: 'verified',
      created_at: day(0)
    },
    {
      id: 904,
      cycle_id: 801,
      donor_name: 'Hamba Allah',
      type: 'qris',
      portions: 17,
      delivery_eta: '',
      proof_url: '/assets/masjid-hero.jpg',
      proof_via: 'upload',
      status: 'pending',
      created_at: day(0)
    }
  ],

  // [MOCK / LOCAL STATE] Antrean verifikasi konfirmasi transfer infaq kas (Operasional / Pembangunan / Taklim)
  pending_transfers: [
    {
      id: 951,
      fund: 'ops',
      donor_name: 'Hamba Allah',
      amount: 250000,
      method: 'QRIS',
      note: 'Infaq Operasional Masjid',
      proof_url: '/assets/masjid-hero.jpg',
      proof_via: 'upload', // 'upload' | 'wa'
      status: 'pending', // 'pending' | 'verified' | 'rejected'
      created_at: day(0)
    },
    {
      id: 952,
      fund: 'bangun',
      donor_name: 'Keluarga Blok B3',
      amount: 1000000,
      method: 'Transfer Bank',
      note: 'Wakaf keramik lantai 2',
      proof_url: '',
      proof_via: 'wa',
      status: 'pending',
      created_at: day(0)
    }
  ]
};

const STORAGE_KEY = 'dkm-babul-jannah-vue-v1';

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.tx) && Array.isArray(raw.ev)) {
      const mergedRoles = Array.isArray(raw.roles) && raw.roles.length
        ? raw.roles.map((r) => (r.id === 'bendahara_taklim' && r.name === 'Bendahara Majelis Taklim (Ibu-ibu)' ? { ...r, name: 'Bendahara MT' } : r))
        : structuredClone(BUILTIN_ROLES);
      const mergedStaff = Array.isArray(raw.staff) && raw.staff.length
        ? raw.staff.map((st) => {
          const def = DEFAULT_DATA.staff.find((d) => d.roleId && d.roleId === st.roleId);
          const roleMatch = mergedRoles.find((r) => r.id === st.roleId);
          const hasDash = typeof st.hasDashboardAccess === 'boolean' ? st.hasDashboardAccess : Boolean(st.roleId);
          return {
            ...st,
            gender: st.gender || def?.gender || 'pria',
            position: st.position || def?.position || roleMatch?.name || 'Pengurus DKM',
            hasDashboardAccess: hasDash,
            roleId: hasDash ? (st.roleId || null) : null
          };
        })
        : structuredClone(DEFAULT_DATA.staff);
      const migratedEv = raw.ev.map((e) => (e && !e.poster ? { ...e, poster: defaultEventPoster(e.group) } : e));
      return Object.assign(structuredClone(DEFAULT_DATA), raw, {
        ev: migratedEv,
        session: Object.assign(structuredClone(DEFAULT_DATA.session), raw.session || {}),
        profile: Object.assign(structuredClone(DEFAULT_DATA.profile), raw.profile || {}),
        roles: mergedRoles,
        staff: mergedStaff,
        announcements: Array.isArray(raw.announcements)
          ? raw.announcements.map((a) => ({
            ...a,
            title: typeof a.title === 'string' ? a.title.replace(/Mulyadi/gi, 'Prabowo') : a.title,
            description: typeof a.description === 'string' ? a.description.replace(/Mulyadi/gi, 'Prabowo') : a.description
          }))
          : structuredClone(DEFAULT_DATA.announcements),
        aminedAnnouncements: Array.isArray(raw.aminedAnnouncements) ? raw.aminedAnnouncements : [],
        mySubmittedAnnouncements: Array.isArray(raw.mySubmittedAnnouncements) ? raw.mySubmittedAnnouncements : [],
        facility_reports: Array.isArray(raw.facility_reports) ? raw.facility_reports : structuredClone(DEFAULT_DATA.facility_reports),
        jumat_berkah_cycles: Array.isArray(raw.jumat_berkah_cycles) && raw.jumat_berkah_cycles.length
          ? raw.jumat_berkah_cycles.map((c, i) => {
            const base = structuredClone(DEFAULT_DATA.jumat_berkah_cycles[i] || DEFAULT_DATA.jumat_berkah_cycles[0]);
            const merged = Object.assign(base, c);
            if (!c.menu_groups) {
              merged.menu_groups = structuredClone(base.menu_groups);
              merged.menu_items = [
                ...(merged.menu_groups.makanan || []),
                ...(merged.menu_groups.cemilan || []),
                ...(merged.menu_groups.minuman || [])
              ];
            }
            if (Array.isArray(merged.duty_officers)) {
              merged.duty_officers = merged.duty_officers.map((o, idx) => ({
                id: o.id || (idx + 1),
                role: o.role || 'Petugas Piket',
                name: o.name || '',
                shift: o.shift || ''
              }));
            }
            return merged;
          })
          : structuredClone(DEFAULT_DATA.jumat_berkah_cycles),
        contributions: Array.isArray(raw.contributions) ? raw.contributions : structuredClone(DEFAULT_DATA.contributions),
        pending_transfers: Array.isArray(raw.pending_transfers) ? raw.pending_transfers : structuredClone(DEFAULT_DATA.pending_transfers)
      });
    }
  } catch (e) {}
  return structuredClone(DEFAULT_DATA);
}

export const store = reactive(loadState());

export const ui = reactive({
  toast: '',
  infaqSheet: { open: false, fund: 'ops', method: 'qris' },
  doaModal: { open: false, donor: 'Hamba Allah', purpose: 'Infaq Masjid Babul Jannah', summary: '' },
  confirmModal: {
    open: false,
    title: 'Konfirmasi Hapus',
    itemLabel: '',
    message: 'Pastikan kembali sebelum melanjutkan. Data yang dihapus tidak dapat dikembalikan.',
    confirmLabel: 'Ya, Hapus',
    cancelLabel: 'Batal',
    onConfirm: null
  },
  cityPopover: false
});

let toastTimer = null;
export function showToast(msg) {
  ui.toast = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { ui.toast = ''; }, 2600);
}

export function saveStore() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) {}
}

export function openInfaq(fund = 'ops') {
  ui.infaqSheet.fund = fund || 'ops';
  ui.infaqSheet.method = 'qris';
  ui.infaqSheet.open = true;
}

export function closeInfaq() {
  ui.infaqSheet.open = false;
}

export function openDoaModal({ donor = 'Hamba Allah', purpose = 'Infaq Masjid Babul Jannah', summary = '' } = {}) {
  ui.toast = '';
  ui.doaModal.donor = String(donor || '').trim() || 'Hamba Allah';
  ui.doaModal.purpose = purpose;
  ui.doaModal.summary = summary;
  ui.doaModal.open = true;
}

export function closeDoaModal() {
  ui.doaModal.open = false;
}

export function askConfirm({
  title = 'Konfirmasi Hapus',
  itemLabel = '',
  message = 'Pastikan kembali sebelum melanjutkan. Data yang dihapus tidak dapat dikembalikan.',
  confirmLabel = 'Ya, Hapus',
  cancelLabel = 'Batal',
  onConfirm = null
} = {}) {
  ui.confirmModal.title = title;
  ui.confirmModal.itemLabel = itemLabel;
  ui.confirmModal.message = message;
  ui.confirmModal.confirmLabel = confirmLabel;
  ui.confirmModal.cancelLabel = cancelLabel;
  ui.confirmModal.onConfirm = typeof onConfirm === 'function' ? onConfirm : null;
  ui.confirmModal.open = true;
}

export function closeConfirm() {
  ui.confirmModal.open = false;
  ui.confirmModal.onConfirm = null;
}

export function runConfirm() {
  const fn = ui.confirmModal.onConfirm;
  ui.confirmModal.open = false;
  ui.confirmModal.onConfirm = null;
  if (typeof fn === 'function') fn();
}

// Finance selectors
export const liveTx = (fund) => store.tx.filter((t) => !t.void && (!fund || fund === 'all' || t.fund === fund));
export const balance = (fund) => liveTx(fund).reduce((acc, t) => acc + (t.type === 'in' ? t.amount : -t.amount), OPEN[fund] || 0);
export const sum30 = (fund, type) => liveTx(fund)
  .filter((t) => t.type === type && t.date >= day(-29) && t.date <= day(0))
  .reduce((acc, t) => acc + t.amount, 0);
export const sortedTx = (arr) => [...arr].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
export const upcomingEv = () => store.ev.filter((e) => e.date >= day(0)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
export const getRoleObj = (id) => store.roles.find((r) => r.id === id) || null;
export const isMasterSession = () => store.session.type === 'pengurus' && store.session.roleId === 'master';
export const effectiveRoleId = () => (isMasterSession() ? (store.session.activeRoleId || 'master') : store.session.roleId);

// Salutation Helper: "Bpk. [nama]" atau "Ibu [nama]" berdasarkan pilihan Pria / Wanita
export function formatSalutation(name, gender) {
  const clean = String(name || '').trim();
  if (!clean) return '';
  if (/^(bpk\.?|bapak|ibu)\s+/i.test(clean)) return clean;
  if (gender === 'pria') return `Bpk. ${clean}`;
  if (gender === 'wanita') return `Ibu ${clean}`;
  return clean;
}

export function getActiveDisplayName() {
  if (store.session.type === 'pengurus') {
    const st = store.staff.find((s) => s.roleId === store.session.roleId);
    if (st?.name) return formatSalutation(st.name, st.gender);
  }
  if (store.profile.name?.trim()) {
    return formatSalutation(store.profile.name, store.profile.gender);
  }
  return 'Jamaah';
}

// Auth Actions (Guest / Jamaah / Pengurus via Unique Access Code)
export function loginAsJamaah(name, contact, waOptIn, gender = '') {
  store.session = { type: 'jamaah', user: contact, roleId: null, activeRoleId: null, previewAsJamaah: false };
  store.waOptIn = Boolean(waOptIn);
  if (name) store.profile.name = String(name).trim().replace(/^(bpk\.?|bapak|ibu)\s+/i, '');
  if (gender === 'pria' || gender === 'wanita') store.profile.gender = gender;
  if (/^(\+?62|0)8/.test(contact.replace(/[\s-]/g, '')) && !store.profile.phone) store.profile.phone = contact;
  if (contact.includes('@') && !store.profile.email) store.profile.email = contact;
  saveStore();
  showToast('Selamat datang, profil jamaah aktif');
}

export function loginAsPengurus(contact, accessCode, waOptIn) {
  const cleanCode = String(accessCode || '').trim().toUpperCase();
  const matched = store.roles.find((r) => String(r.code || '').trim().toUpperCase() === cleanCode);
  if (!matched) {
    return { ok: false, error: 'Kode akses tidak cocok. Periksa kembali atau hubungi Master DKM.' };
  }
  store.session = {
    type: 'pengurus',
    user: contact,
    roleId: matched.id,
    activeRoleId: matched.id,
    previewAsJamaah: false
  };
  store.waOptIn = Boolean(waOptIn);
  saveStore();
  showToast(`Masuk sebagai ${matched.name}`);
  return { ok: true, role: matched };
}

export function enterJamaahPreview() {
  if (store.session.type !== 'pengurus') return;
  store.session.previewAsJamaah = true;
  saveStore();
  showToast('Mode pratinjau Jamaah aktif');
}

export function exitJamaahPreview() {
  if (store.session.type !== 'pengurus') return;
  store.session.previewAsJamaah = false;
  saveStore();
  showToast('Kembali ke Dasbor Pengurus');
}

export function masterSwitchRole(roleId) {
  if (!isMasterSession()) return;
  store.session.activeRoleId = roleId || 'master';
  saveStore();
}

export function logoutToGuest() {
  store.session = { type: 'guest', user: null, roleId: null, activeRoleId: null, previewAsJamaah: false };
  saveStore();
  showToast('Kembali ke Mode Tamu (Guest)');
}

// GPS Auto Location
export function detectGpsLocation(silent = false) {
  if (!('geolocation' in navigator)) {
    if (!silent) showToast('GPS tidak didukung browser ini');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude, lng = pos.coords.longitude;
      const tz = Math.round(-new Date().getTimezoneOffset() / 60);
      const label = nearestCityName(lat, lng);
      store.gps = { lat, lng, tz, label };
      store.locMode = 'auto';
      store.city = label;
      saveStore();
      if (!silent) showToast(`Jadwal sholat otomatis: ${label}`);
    },
    () => { if (!silent) showToast('Izin lokasi tidak aktif, menggunakan Bekasi'); },
    { enableHighAccuracy: false, timeout: 5000, maximumAge: 600000 }
  );
}

// Daily Hadith & Checks
export function getDailyHadith() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return HADITHS[Math.floor((now - start) / 86400000) % HADITHS.length];
}

export function toggleDailyCheck(id) {
  const key = day(0);
  const arr = Array.isArray(store.checks[key]) ? [...store.checks[key]] : [];
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(id);
  store.checks[key] = arr;
  saveStore();
}

export function toggleSavedEv(id) {
  const idx = store.savedEv.indexOf(id);
  if (idx >= 0) { store.savedEv.splice(idx, 1); showToast('Pengingat agenda dihapus'); }
  else { store.savedEv.push(id); showToast('Agenda disimpan ke pengingat'); }
  saveStore();
}

export function toggleLikePost(id) {
  const idx = store.likedPosts.indexOf(id);
  if (idx >= 0) store.likedPosts.splice(idx, 1);
  else { store.likedPosts.push(id); showToast('Artikel disukai'); }
  saveStore();
}

export function toggleSavePost(id) {
  const idx = store.savedPosts.indexOf(id);
  if (idx >= 0) { store.savedPosts.splice(idx, 1); showToast('Artikel dihapus dari simpanan'); }
  else { store.savedPosts.push(id); showToast('Artikel disimpan'); }
  saveStore();
}

export function toggleLikePortal(key) {
  const idx = store.likedPortals.indexOf(key);
  if (idx >= 0) store.likedPortals.splice(idx, 1);
  else { store.likedPortals.push(key); showToast('Terima kasih atas dukungan Anda'); }
  saveStore();
}

// Reports: Maklumat Jum'at & Laporan Keuangan Majelis Taklim
export function buildMaklumatText(fund, weekOffset, treasurer) {
  const friIso = getCycleFriday(new Date(), weekOffset);
  const { start, end } = getWeekRangeFromFriday(friIso);
  const allLive = liveTx(fund);
  const saldoAwal = allLive
    .filter((t) => t.date < start)
    .reduce((acc, t) => acc + (t.type === 'in' ? t.amount : -t.amount), OPEN[fund] || 0);

  const weekTx = allLive.filter((t) => t.date >= start && t.date <= end).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const ins = weekTx.filter((t) => t.type === 'in');
  const outs = weekTx.filter((t) => t.type === 'out');
  const totalIn = ins.reduce((a, t) => a + t.amount, 0);
  const totalOut = outs.reduce((a, t) => a + t.amount, 0);
  const saldoAkhir = saldoAwal + totalIn - totalOut;

  const labels = fund === 'bangun'
    ? ['PEMBANGUNAN', 'Pembangunan', 'pembangunan']
    : ['OPERASIONAL', 'Operasional', 'operasional'];

  const friLong = fmt(friIso, { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtRpLine = (v) => `Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')},-`;

  const inLines = ins.length
    ? ins.map((t) => `▪ ${t.title} => ${fmtRpLine(t.amount)}`).join('\n')
    : '▪ Belum ada pemasukan pekan ini';
  const outLines = outs.length
    ? outs.map((t) => `▪ ${t.title} => ${fmtRpLine(t.amount)}`).join('\n')
    : '▪ Belum ada pengeluaran pekan ini';

  const signer = (treasurer || (fund === 'bangun' ? 'H. Hendra Wijaya' : store.treasurerName) || 'Adi Prastiyo').trim();
  const sep = '━━━━━━━━━━━━━━━━━━━━';
  const subSep = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';

  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    sep,
    `*MAKLUMAT KAS ${labels[0]}*`,
    '*MASJID BABUL JANNAH*',
    `Jum'at, ${friLong}`,
    sep,
    '',
    `*Saldo Awal ${labels[1]} :*`,
    `*${fmtRpLine(saldoAwal)}*`,
    `_(${terbilang(saldoAwal)})_`,
    '',
    subSep,
    '*PEMASUKAN*',
    inLines,
    `*Total Pemasukan => ${fmtRpLine(totalIn)}*`,
    '',
    subSep,
    '*PENGELUARAN*',
    outLines,
    `*Total Pengeluaran => ${fmtRpLine(totalOut)}*`,
    '',
    sep,
    `*SALDO AKHIR ${labels[0]}*`,
    `*${fmtRpLine(saldoAkhir)}*`,
    `_(${terbilang(saldoAkhir)})_`,
    sep,
    '',
    'Jazakumullahu khairan katsiran. Semoga infaq, shadaqah, dan wakaf jama\'ah dibalas Allah SWT dengan pahala yang berlipat ganda. Aamiin.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    `Bendahara ${labels[1]}`,
    'DKM Masjid Babul Jannah',
    `*${signer}*`
  ].join('\n');
}

export function buildTaklimReportText(ym, treasurer) {
  const allLive = liveTx('taklim');
  const monthStart = `${ym}-01`;
  const saldoAwal = allLive
    .filter((t) => t.date < monthStart)
    .reduce((acc, t) => acc + (t.type === 'in' ? t.amount : -t.amount), OPEN.taklim || 0);
  const monthTx = allLive.filter((t) => t.date.startsWith(ym)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const ins = monthTx.filter((t) => t.type === 'in');
  const outs = monthTx.filter((t) => t.type === 'out');
  const totalIn = ins.reduce((a, t) => a + t.amount, 0);
  const totalOut = outs.reduce((a, t) => a + t.amount, 0);
  const saldoAkhir = saldoAwal + totalIn - totalOut;
  const fmtRpLine = (v) => `Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')},-`;
  const sep = '━━━━━━━━━━━━━━━━━━━━';
  const subSep = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';

  const inLines = ins.length
    ? ins.map((t) => `▪ ${t.title} => ${fmtRpLine(t.amount)}`).join('\n')
    : '▪ Belum ada pemasukan bulan ini';
  const outLines = outs.length
    ? outs.map((t) => `▪ ${t.title} => ${fmtRpLine(t.amount)}`).join('\n')
    : '▪ Belum ada pengeluaran bulan ini';

  const signer = (treasurer || store.taklimTreasurerName || 'Hj. Siti Aminah').trim();

  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    sep,
    '*LAPORAN KAS MAJELIS TAKLIM*',
    '*MASJID BABUL JANNAH*',
    `Periode: ${getMonthLabel(ym, false)}`,
    sep,
    '',
    '*Saldo Awal :*',
    `*${fmtRpLine(saldoAwal)}*`,
    `_(${terbilang(saldoAwal)})_`,
    '',
    subSep,
    '*PEMASUKAN*',
    inLines,
    `*Total Pemasukan => ${fmtRpLine(totalIn)}*`,
    '',
    subSep,
    '*PENGELUARAN*',
    outLines,
    `*Total Pengeluaran => ${fmtRpLine(totalOut)}*`,
    '',
    sep,
    '*SALDO AKHIR MAJELIS TAKLIM*',
    `*${fmtRpLine(saldoAkhir)}*`,
    `_(${terbilang(saldoAkhir)})_`,
    sep,
    '',
    'Jazakumullahu khairan katsiran kepada seluruh Ibu-ibu Majelis Taklim Masjid Babul Jannah. Aamiin.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    'Bendahara Majelis Taklim',
    `*${signer}*`
  ].join('\n');
}

export function buildEventWaText(e) {
  const fullDate = fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const portalUrl = 'https://dkm-babul-jannah.netlify.app/kegiatan';
  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    `*Undangan ${e.kind} ${GRP[e.group]} - Masjid Babul Jannah*`,
    '',
    `Tema : *${e.title}*`,
    `Pemateri : ${e.speaker}`,
    `Hari / Tanggal : ${fullDate}`,
    `Waktu : ${e.time}`,
    `Lokasi : ${e.place}, Masjid Babul Jannah (Mustika Park Place, Setu - Bekasi)`,
    ...(e.desc ? ['', e.desc] : []),
    '',
    `Info lengkap & jadwal: ${portalUrl}`,
    'Mari hadir dan ajak keluarga serta tetangga. Semoga langkah kita menuju majelis kebaikan diberkahi Allah SWT.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    'Bagian Media & Dakwah - DKM Babul Jannah'
  ].join('\n');
}

export async function shareEventWithImage(e) {
  if (!e) return;
  const msg = buildEventWaText(e);
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});

  const posterSrc = getEventPoster(e);
  if (navigator.share && navigator.canShare && posterSrc) {
    try {
      const resp = await fetch(posterSrc);
      const blob = await resp.blob();
      const ext = blob.type === 'image/png' ? 'png' : 'jpg';
      const file = new File([blob], `poster-kegiatan-babul-jannah.${ext}`, { type: blob.type || 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${e.title} - Masjid Babul Jannah`,
          text: msg,
          files: [file]
        });
        showToast('Undangan & poster kegiatan dibagikan');
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }

  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Undangan WhatsApp disiapkan & disalin');
}

// ============================================================
// Actions: 1. Kabar Warga & Titip Doa (announcements)
// [MOCK / LOCAL STATE - Ganti isi fungsi dengan fetch API nanti]
// ============================================================
export function hasAmined(id) {
  return store.aminedAnnouncements.includes(id);
}

export function aminAnnouncement(id) {
  if (hasAmined(id)) {
    showToast('Anda sudah mengaminkan kabar ini');
    return false;
  }
  const item = store.announcements.find((a) => a.id === id);
  if (!item) return false;
  // Optimistic UI update + localStorage anti-spam lock
  item.amin_count = (item.amin_count || 0) + 1;
  store.aminedAnnouncements.push(id);
  saveStore();
  showToast('Aamiin. Doa Anda tercatat');
  return true;
}

export function addQuickPrayer(id, prayerText) {
  const item = store.announcements.find((a) => a.id === id);
  if (!item) return false;
  if (!Array.isArray(item.prayers)) item.prayers = [];
  const author = formatSalutation(store.profile.name, store.profile.gender) || 'Jamaah Babul Jannah';
  item.prayers.unshift({
    id: Date.now(),
    text: prayerText,
    author,
    created_at: day(0)
  });
  // Jika belum mengaminkan, ikut naikkan counter Aamiin sekali
  if (!hasAmined(id)) {
    item.amin_count = (item.amin_count || 0) + 1;
    store.aminedAnnouncements.push(id);
  }
  saveStore();
  showToast('Titipan doa berhasil dikirim');
  return true;
}

function currentSubmitterKey() {
  if (store.session.type === 'guest') return 'guest';
  return `${store.session.type}:${store.session.user || store.session.roleId || 'user'}`;
}

export function isMyPendingAnnouncement(item) {
  if (!item || item.status !== 'pending') return false;
  if (!Array.isArray(store.mySubmittedAnnouncements) || !store.mySubmittedAnnouncements.includes(item.id)) {
    return false;
  }
  return !item.submittedBy || item.submittedBy === currentSubmitterKey();
}

export function submitAnnouncement({ category, title, description }) {
  const item = {
    id: Date.now(),
    category,
    title: String(title || '').trim(),
    description: String(description || '').trim(),
    status: 'pending',
    submittedBy: currentSubmitterKey(),
    amin_count: 1,
    prayers: [],
    created_at: day(0)
  };
  store.announcements.unshift(item);
  if (!Array.isArray(store.mySubmittedAnnouncements)) store.mySubmittedAnnouncements = [];
  store.mySubmittedAnnouncements.unshift(item.id);
  saveStore();
  showToast('Kabar Anda akan direview pengurus, mohon sabar');
  return item;
}

export function setAnnouncementStatus(id, status) {
  const item = store.announcements.find((a) => a.id === id);
  if (!item) return;
  item.status = status;
  saveStore();
  showToast(status === 'approved' ? 'Kabar disetujui & tampil publik' : 'Status kabar diperbarui');
}

export function deleteAnnouncement(id) {
  store.announcements = store.announcements.filter((a) => a.id !== id);
  store.aminedAnnouncements = store.aminedAnnouncements.filter((x) => x !== id);
  if (Array.isArray(store.mySubmittedAnnouncements)) {
    store.mySubmittedAnnouncements = store.mySubmittedAnnouncements.filter((x) => x !== id);
  }
  saveStore();
  showToast('Kabar warga dihapus');
}

// ============================================================
// Actions: 2A. Lapor Fasilitas Marbot (facility_reports)
// ============================================================
export function submitFacilityReport({ location, photo_url, note }) {
  const report = {
    id: Date.now(),
    location,
    photo_url: photo_url || '',
    note: String(note || '').trim(),
    status: 'dilaporkan',
    after_photo_url: '',
    created_at: day(0)
  };
  store.facility_reports.unshift(report);
  saveStore();
  showToast('Laporan fasilitas dikirim ke Marbot & DKM');
  return report;
}

export function updateFacilityStatus(id, status, afterPhotoUrl = '') {
  const item = store.facility_reports.find((r) => r.id === id);
  if (!item) return;
  item.status = status;
  if (afterPhotoUrl) item.after_photo_url = afterPhotoUrl;
  saveStore();
  showToast(`Status laporan diubah ke ${FACILITY_STATUS[status]?.label || status}`);
}

export function deleteFacilityReport(id) {
  store.facility_reports = store.facility_reports.filter((r) => r.id !== id);
  saveStore();
  showToast('Laporan fasilitas dihapus');
}

// ============================================================
// Actions: 3. Tracker Jumat Berkah Real-Time
// ============================================================
export function getActiveJumatCycle() {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle) return null;
  const list = store.contributions.filter((c) => c.cycle_id === cycle.id && c.status !== 'rejected');
  const collected = list.reduce((sum, c) => sum + Number(c.portions || 0), 0);
  const verifiedPortions = list.filter((c) => c.status === 'verified').reduce((sum, c) => sum + Number(c.portions || 0), 0);
  const qrisPortions = list.filter((c) => c.type === 'qris').reduce((sum, c) => sum + Number(c.portions || 0), 0);
  const dropoffPortions = list.filter((c) => c.type === 'antar_langsung').reduce((sum, c) => sum + Number(c.portions || 0), 0);
  const totalFundsIn = qrisPortions * Number(cycle.price_per_portion || 18000);
  const expenses = Array.isArray(cycle.expenses) ? cycle.expenses : [];
  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);
  const remainingFunds = totalFundsIn - totalExpense;

  cycle.collected_portions = collected;
  return {
    ...cycle,
    collected_portions: collected,
    verified_portions: verifiedPortions,
    pending_portions: Math.max(0, collected - verifiedPortions),
    qris_portions: qrisPortions,
    dropoff_portions: dropoffPortions,
    contribution_count: list.length,
    total_funds_in: totalFundsIn,
    expenses,
    total_expense: totalExpense,
    remaining_funds: remainingFunds,
    remaining_portions: Math.max(0, cycle.target_portions - collected),
    percent: Math.min(100, Math.round((collected / Math.max(1, cycle.target_portions)) * 100))
  };
}

export function addJumatExpense({ title, amount, date }) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle) return;
  if (!Array.isArray(cycle.expenses)) cycle.expenses = [];
  cycle.expenses.push({
    id: Date.now(),
    title: String(title || '').trim(),
    amount: Math.max(0, Math.round(Number(amount) || 0)),
    date: date || day(0)
  });
  store.lastUpdated = Date.now();
  saveStore();
  showToast('Pengeluaran Jumat Berkah dicatat');
}

export function deleteJumatExpense(id) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle || !Array.isArray(cycle.expenses)) return;
  cycle.expenses = cycle.expenses.filter((e) => e.id !== id);
  store.lastUpdated = Date.now();
  saveStore();
  showToast('Pengeluaran dihapus');
}

export function updateJumatCycleInfo({ target_portions, price_per_portion, menu_groups, menu_items, duty_officers }) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle) return;
  if (target_portions) cycle.target_portions = Math.max(10, Math.round(Number(target_portions)));
  if (price_per_portion) cycle.price_per_portion = Math.max(5000, Math.round(Number(price_per_portion)));
  if (menu_groups && typeof menu_groups === 'object') {
    const cleanGroups = {
      makanan: Array.isArray(menu_groups.makanan) ? menu_groups.makanan.map((s) => String(s).trim()).filter(Boolean) : [],
      cemilan: Array.isArray(menu_groups.cemilan) ? menu_groups.cemilan.map((s) => String(s).trim()).filter(Boolean) : [],
      minuman: Array.isArray(menu_groups.minuman) ? menu_groups.minuman.map((s) => String(s).trim()).filter(Boolean) : []
    };
    cycle.menu_groups = cleanGroups;
    cycle.menu_items = [...cleanGroups.makanan, ...cleanGroups.cemilan, ...cleanGroups.minuman];
  } else if (Array.isArray(menu_items)) {
    cycle.menu_items = menu_items.filter(Boolean);
  }
  if (Array.isArray(duty_officers)) cycle.duty_officers = duty_officers;
  store.lastUpdated = Date.now();
  saveStore();
  showToast('Info Jumat Berkah diperbarui');
}

export function saveJumatOfficer({ id, role, name, shift }) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle) return;
  if (!Array.isArray(cycle.duty_officers)) cycle.duty_officers = [];
  const payload = {
    id: id || Date.now(),
    role: String(role || '').trim() || 'Petugas Piket',
    name: String(name || '').trim(),
    shift: String(shift || '').trim()
  };
  const idx = cycle.duty_officers.findIndex((o) => o.id === payload.id);
  if (idx >= 0) {
    cycle.duty_officers[idx] = payload;
    showToast('Jadwal petugas diperbarui');
  } else {
    cycle.duty_officers.push(payload);
    showToast('Petugas Jumat Berkah ditambahkan');
  }
  store.lastUpdated = Date.now();
  saveStore();
}

export function deleteJumatOfficer(id) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle || !Array.isArray(cycle.duty_officers)) return;
  cycle.duty_officers = cycle.duty_officers.filter((o) => o.id !== id);
  store.lastUpdated = Date.now();
  saveStore();
  showToast('Petugas dihapus dari jadwal');
}

export function buildJumatReportText(signerName) {
  const c = getActiveJumatCycle();
  if (!c) return '';
  const fmtRpLine = (v) => `Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')},-`;
  const friLong = fmt(c.friday_date, { day: 'numeric', month: 'long', year: 'numeric' });
  const sep = '━━━━━━━━━━━━━━━━━━━━';
  const subSep = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';
  const menuSections = JUMAT_MENU_CATS
    .map((cat) => {
      const items = c.menu_groups?.[cat.key] || [];
      if (!items.length) return '';
      return `*${cat.label}*\n${items.map((m) => `- ${m}`).join('\n')}`;
    })
    .filter(Boolean);
  const menuLines = menuSections.length
    ? menuSections.join('\n')
    : ((c.menu_items || []).map((m) => `- ${m}`).join('\n') || '- Nasi box & air mineral');
  const expLines = c.expenses.length
    ? c.expenses.map((e) => `▪ ${e.title} => ${fmtRpLine(e.amount)}`).join('\n')
    : '▪ Belum ada pengeluaran tercatat';
  const signer = (signerName || store.taklimTreasurerName || 'Hj. Siti Aminah').trim();
  const sisaLabel = c.remaining_funds >= 0
    ? `*Sisa Dana => ${fmtRpLine(c.remaining_funds)}*\n_(Untuk kas Jumat Berkah pekan berikutnya)_`
    : `*Selisih / Subsidi Kas MT => ${fmtRpLine(c.remaining_funds)}*`;

  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    sep,
    '*LAPORAN JUMAT BERKAH*',
    '*MASJID BABUL JANNAH*',
    `Jum'at, ${friLong}`,
    sep,
    '',
    '*PORSI TERKUMPUL*',
    `▪ Total => *${c.collected_portions} / ${c.target_portions} porsi* (${c.percent}%)`,
    `▪ Transfer/QRIS => ${c.qris_portions} porsi (${fmtRpLine(c.total_funds_in)})`,
    `▪ Antar langsung => ${c.dropoff_portions} porsi`,
    '',
    subSep,
    '*MENU PEKAN INI*',
    menuLines || '▪ Nasi box & air mineral',
    '',
    subSep,
    '*PENGELUARAN BELANJA*',
    expLines,
    `*Total Pengeluaran => ${fmtRpLine(c.total_expense)}*`,
    '',
    sep,
    sisaLabel,
    sep,
    '',
    'Jazakumullahu khairan katsiran kepada seluruh muhsinin Masjid Babul Jannah. Aamiin.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    'Bendahara Majelis Taklim',
    `*${signer}*`
  ].join('\n');
}

export function buildTransferWaText({ purpose, amount, donor, method, extra = '' }) {
  const nominalText = amount ? `Rp ${Math.round(Number(amount)).toLocaleString('id-ID')},-` : 'Rp ...';
  const lines = [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    '*Konfirmasi Bukti Transfer - Masjid Babul Jannah*',
    `▪ Tujuan : *${purpose}*`,
    `▪ Nominal : *${nominalText}*`,
    `▪ Atas Nama : ${String(donor || '').trim() || 'Hamba Allah'}`,
    `▪ Metode : ${method || 'Transfer / QRIS'}`
  ];
  if (extra) lines.push(`▪ Keterangan : ${extra}`);
  lines.push('', '_(Mohon lampirkan screenshot bukti transfer pada chat ini)_', '', 'Jazakumullahu khairan katsiran.');
  return lines.join('\n');
}

export function submitPendingTransfer({ fund, donor_name, amount, method, note, proof_url, proof_via }) {
  const item = {
    id: Date.now(),
    fund: fund || 'ops',
    donor_name: String(donor_name || '').trim() || 'Hamba Allah',
    amount: Math.max(0, Math.round(Number(amount) || 0)),
    method: method || 'QRIS',
    note: String(note || '').trim() || `Infaq ${FUND_SHORT[fund] || 'Masjid'}`,
    proof_url: proof_url || '',
    proof_via: proof_via || (proof_url ? 'upload' : 'wa'),
    status: 'pending',
    created_at: day(0)
  };
  store.pending_transfers.unshift(item);
  saveStore();
  showToast('Konfirmasi infaq terkirim, menunggu verifikasi Bendahara');
  return item;
}

export function verifyPendingTransfer(id) {
  const item = store.pending_transfers.find((p) => p.id === id);
  if (!item || item.status === 'verified') return;
  item.status = 'verified';
  const catName = item.fund === 'bangun'
    ? 'Wakaf Pembangunan'
    : (item.fund === 'taklim' ? 'Infaq Majelis Taklim' : 'Donasi Transfer');
  store.tx.push({
    id: Date.now(),
    date: item.created_at || day(0),
    fund: item.fund,
    type: 'in',
    cat: catName,
    title: item.note || `Infaq ${item.donor_name}`,
    amount: item.amount,
    donor: item.donor_name,
    method: item.method,
    proof_url: item.proof_url || '',
    proof_via: item.proof_via || '',
    void: false
  });
  store.lastUpdated = Date.now();
  saveStore();
  showToast('Transfer terverifikasi & otomatis masuk buku kas');
}

export function rejectPendingTransfer(id) {
  const item = store.pending_transfers.find((p) => p.id === id);
  if (!item) return;
  item.status = 'rejected';
  saveStore();
  showToast('Konfirmasi transfer ditolak');
}

export function submitJumatContribution({ donor_name, type, portions, delivery_eta, proof_url = '', proof_via = '' }) {
  const cycle = store.jumat_berkah_cycles[0];
  if (!cycle) return null;
  const qty = Math.max(1, Math.round(Number(portions) || 0));
  const contrib = {
    id: Date.now(),
    cycle_id: cycle.id,
    donor_name: String(donor_name || '').trim() || 'Hamba Allah',
    type: type === 'antar_langsung' ? 'antar_langsung' : 'qris',
    portions: qty,
    delivery_eta: type === 'antar_langsung' ? (String(delivery_eta || '').trim() || '10.30 WIB') : '',
    proof_url: proof_url || '',
    proof_via: proof_via || (type === 'antar_langsung' ? 'antar' : (proof_url ? 'upload' : 'wa')),
    status: 'pending',
    created_at: day(0)
  };
  store.contributions.unshift(contrib);
  cycle.collected_portions = store.contributions
    .filter((c) => c.cycle_id === cycle.id && c.status !== 'rejected')
    .reduce((sum, c) => sum + Number(c.portions || 0), 0);
  saveStore();
  showToast(
    type === 'antar_langsung'
      ? `Pengantaran ${qty} porsi berhasil dicatat`
      : `Konfirmasi ${qty} porsi terkirim ke Bendahara MT`
  );
  return contrib;
}

export function verifyJumatContribution(id) {
  const item = store.contributions.find((c) => c.id === id);
  if (!item) return;
  item.status = 'verified';
  saveStore();
  showToast('Kontribusi Jumat Berkah terverifikasi');
}

export function rejectJumatContribution(id) {
  const item = store.contributions.find((c) => c.id === id);
  if (!item) return;
  item.status = 'rejected';
  const cycle = store.jumat_berkah_cycles[0];
  if (cycle) {
    cycle.collected_portions = store.contributions
      .filter((c) => c.cycle_id === cycle.id && c.status !== 'rejected')
      .reduce((sum, c) => sum + Number(c.portions || 0), 0);
  }
  saveStore();
  showToast('Titipan Jumat Berkah ditolak');
}

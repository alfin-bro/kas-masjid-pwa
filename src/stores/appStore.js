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
  { key: 'placeholder', label: 'Placeholder', src: '' },
  { key: 'bapak', label: 'Masjid', src: '/assets/kajian-bapak.jpg' },
  { key: 'ibu', label: 'Serambi', src: '/assets/kajian-ibu.jpg' },
  { key: 'sosial', label: 'Jum’at', src: '/assets/jumat-berkah.jpg' },
  { key: 'hero', label: 'Halaman', src: '/assets/masjid-hero.jpg' }
];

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

// Built-in 5 Official Roles — each with a UNIQUE Access Code!
// Only Master can view/change codes or switch into any role.
export const BUILTIN_ROLES = [
  { id: 'bendahara_ops', code: 'OPS-2026', name: 'Bendahara Operasional Masjid', desc: 'Khusus kelola kas operasional & maklumat Jum’at', icon: 'wallet', scope: 'ops', perms: ['kas_ops'], builtin: true },
  { id: 'bendahara_bangun', code: 'BGN-2026', name: 'Bendahara Pembangunan Masjid', desc: 'Khusus kelola kas pembangunan & progres target', icon: 'building', scope: 'bangun', perms: ['kas_bangun'], builtin: true },
  { id: 'bendahara_taklim', code: 'MTI-2026', name: 'Bendahara Majelis Taklim (Ibu-ibu)', desc: 'Khusus kelola kas & laporan keuangan Majelis Taklim', icon: 'heart-handshake', scope: 'taklim', perms: ['kas_taklim'], builtin: true },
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
    mkEv(204, 4, 'bapak', 'Sosial', 'Kerja bakti & eco-mosque halaman masjid', 'Koordinator DKM', '07.00 WIB', 'Halaman Masjid', 'Gotong royong membersihkan area parkir, tempat wudhu, dan penghijauan taman masjid. Tersedia sarapan hangat bersama jamaah.', ''),
    mkEv(205, 5, 'ibu', 'Pendidikan', 'Kelas Tahsin & Tadarus Al-Qur’an (BBAQ)', 'Ustzh. Nur Hasanah', '16.00 WIB', 'Ruang TPQ', 'Perbaikan makharijul huruf dan tajwid Juz 30 secara berkelompok. Harap membawa mushaf Al-Qur’an masing-masing.', ''),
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
    { id: 401, name: 'Adi Prastiyo', contact: '0812-8800-1101', roleId: 'bendahara_ops' },
    { id: 402, name: 'H. Hendra Wijaya', contact: '0812-8800-1102', roleId: 'bendahara_bangun' },
    { id: 403, name: 'Hj. Siti Aminah', contact: '0813-8800-1103', roleId: 'bendahara_taklim' },
    { id: 404, name: 'Muhammad Fajar', contact: '0815-8800-1104', roleId: 'media' },
    { id: 405, name: 'H. Ahmad Subhan', contact: '0811-8800-1100', roleId: 'master' }
  ],
  // Default session is GUEST (no dashboard redirect!)
  session: {
    type: 'guest', // 'guest' | 'jamaah' | 'pengurus'
    user: null,
    roleId: null,
    activeRoleId: null // Only Master can switch activeRoleId to inspect other roles!
  },
  waOptIn: true,
  profile: {
    name: '',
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
  likedPortals: []
};

const STORAGE_KEY = 'dkm-babul-jannah-vue-v1';

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && Array.isArray(raw.tx) && Array.isArray(raw.ev)) {
      return Object.assign(structuredClone(DEFAULT_DATA), raw, {
        session: Object.assign(structuredClone(DEFAULT_DATA.session), raw.session || {}),
        profile: Object.assign(structuredClone(DEFAULT_DATA.profile), raw.profile || {}),
        roles: Array.isArray(raw.roles) && raw.roles.length ? raw.roles : structuredClone(BUILTIN_ROLES)
      });
    }
  } catch (e) {}
  return structuredClone(DEFAULT_DATA);
}

export const store = reactive(loadState());

export const ui = reactive({
  toast: '',
  infaqSheet: { open: false, fund: 'ops', method: 'qris' },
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

// Auth Actions (Guest / Jamaah / Pengurus via Unique Access Code)
export function loginAsJamaah(name, contact, waOptIn) {
  store.session = { type: 'jamaah', user: contact, roleId: null, activeRoleId: null };
  store.waOptIn = Boolean(waOptIn);
  if (name) store.profile.name = name;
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
    activeRoleId: matched.id
  };
  store.waOptIn = Boolean(waOptIn);
  saveStore();
  showToast(`Masuk sebagai ${matched.name}`);
  return { ok: true, role: matched };
}

export function masterSwitchRole(roleId) {
  if (!isMasterSession()) return;
  store.session.activeRoleId = roleId || 'master';
  saveStore();
}

export function logoutToGuest() {
  store.session = { type: 'guest', user: null, roleId: null, activeRoleId: null };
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
  const fmtRpDot = (v) => `Rp.${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;
  const fmtRpSp = (v) => `Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;

  const inLines = ins.length
    ? ins.map((t) => `- ${t.title} ${fmt(t.date, { day: 'numeric', month: 'short', year: 'numeric' })} sebesar ${fmtRpDot(t.amount)},-`).join('\n')
    : '- Belum ada pemasukan tercatat pada pekan ini';
  const outLines = outs.length
    ? outs.map((t) => `- ${t.title} ${fmt(t.date, { day: 'numeric', month: 'short', year: '2-digit' })} ${fmtRpSp(t.amount)}`).join('\n')
    : '- Belum ada pengeluaran tercatat pada pekan ini';

  const signer = (treasurer || (fund === 'bangun' ? 'H. Hendra Wijaya' : store.treasurerName) || 'Adi Prastiyo').trim();

  return [
    '_Assalamualaikum Warahmatullahi Wabarokatuh_',
    '',
    `*Laporan Kas Saldo ${labels[0]} Masjid Babul Jannah , Jum'at ${friLong}*`,
    '',
    `Saldo Awal ${labels[1]} Masjid Babul Jannah Sebesar :`,
    `*${fmtRpDot(saldoAwal)} ( ${terbilang(saldoAwal)} )*`,
    '',
    inLines,
    '',
    `Total pemasukan dalam satu pekan sebesar ${fmtRpDot(totalIn)},-`,
    '',
    outLines,
    '',
    'Total pengeluaran untuk satu pekan ini sebesar :',
    `${fmtRpDot(totalOut)},-`,
    '',
    `Maka saldo akhir keuangan ${labels[2]} Masjid Babul Jannah sampai saat ini sebesar :`,
    `*${fmtRpDot(saldoAkhir)} ( ${terbilang(saldoAkhir)} )*`,
    '',
    'Jazakumullahu ahsanal jaza',
    '',
    'Semoga infaq shadaqah/wakaf para jama\'ah untuk OPERASIONAL MASJID BABUL JANNAH dan PEMBANGUNAN MASJID BABUL JANNAH',
    'senantiasa dibalas dengan pahala yang berlipat ganda ... Aamiin...',
    '',
    '_Wassalamu\'alaikum warahmatullahi Wabarokatuh_',
    '',
    `Bendahara ${labels[1]}`,
    'DKM Babul Jannah',
    '',
    signer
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
  const fmtRpDot = (v) => `Rp.${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;
  const fmtRpSp = (v) => `Rp ${Math.abs(Math.round(v)).toLocaleString('id-ID')}`;

  const inLines = ins.length
    ? ins.map((t) => `- ${t.title} (${fmt(t.date, { day: 'numeric', month: 'short' })}) : ${fmtRpSp(t.amount)}`).join('\n')
    : '- Belum ada pemasukan tercatat pada bulan ini';
  const outLines = outs.length
    ? outs.map((t) => `- ${t.title} (${fmt(t.date, { day: 'numeric', month: 'short' })}) : ${fmtRpSp(t.amount)}`).join('\n')
    : '- Belum ada pengeluaran tercatat pada bulan ini';

  const signer = (treasurer || store.taklimTreasurerName || 'Hj. Siti Aminah').trim();

  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    '*Laporan Keuangan Majelis Taklim Ibu-ibu Masjid Babul Jannah*',
    `Periode : ${getMonthLabel(ym, false)}`,
    '',
    'Saldo Awal :',
    `*${fmtRpDot(saldoAwal)} ( ${terbilang(saldoAwal)} )*`,
    '',
    '*Pemasukan :*',
    inLines,
    `Total Pemasukan : *${fmtRpDot(totalIn)},-*`,
    '',
    '*Pengeluaran :*',
    outLines,
    `Total Pengeluaran : *${fmtRpDot(totalOut)},-*`,
    '',
    'Saldo Akhir Kas Majelis Taklim :',
    `*${fmtRpDot(saldoAkhir)} ( ${terbilang(saldoAkhir)} )*`,
    '',
    'Jazakumullahu khairan katsiran kepada seluruh Ibu-ibu jamaah Majelis Taklim Masjid Babul Jannah. Semoga menjadi amal jariyah yang berkah. Aamiin.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    'Bendahara Majelis Taklim Ibu-ibu',
    'Masjid Babul Jannah',
    '',
    signer
  ].join('\n');
}

export function buildEventWaText(e) {
  const fullDate = fmt(e.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    `*Undangan ${e.kind} ${GRP[e.group]} — Masjid Babul Jannah*`,
    '',
    `Tema : *${e.title}*`,
    `Pemateri : ${e.speaker}`,
    `Hari / Tanggal : ${fullDate}`,
    `Waktu : ${e.time}`,
    `Lokasi : ${e.place}, Masjid Babul Jannah (Mustika Park Place, Setu - Bekasi)`,
    ...(e.desc ? ['', e.desc] : []),
    '',
    'Mari hadir dan ajak keluarga serta tetangga. Semoga langkah kita menuju majelis kebaikan diberkahi Allah SWT.',
    '',
    '_Wassalamu\'alaikum Warahmatullahi Wabarakatuh_',
    'Bagian Media & Dakwah — DKM Babul Jannah'
  ].join('\n');
}

import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import { store } from '../stores/appStore';
import { updateSeoMeta, DEFAULT_OG_IMAGE, DEFAULT_SEO_DESC } from '../utils/seo';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      tab: 'home',
      title: 'Masjid Babul Jannah - Transparansi Kas, Kajian & Portal Jamaah',
      description: DEFAULT_SEO_DESC,
      image: DEFAULT_OG_IMAGE
    }
  },
  {
    path: '/kas',
    name: 'kas',
    component: () => import('../views/KasView.vue'),
    meta: {
      tab: 'kas',
      title: 'Transparansi Kas Masjid - Masjid Babul Jannah',
      description: 'Laporan buku kas publik Operasional, Pembangunan, dan Majelis Taklim Masjid Babul Jannah secara transparan per bulan lengkap dengan saluran infaq QRIS & transfer.',
      image: DEFAULT_OG_IMAGE
    }
  },
  {
    path: '/kabar',
    name: 'kabar',
    component: () => import('../views/KabarView.vue'),
    meta: {
      tab: 'kabar',
      title: 'Kabar Warga & Titip Doa - Masjid Babul Jannah',
      description: 'Papan informasi warga terverifikasi DKM Masjid Babul Jannah untuk kabar sakit, berita duka, kegiatan sosial, dan fitur titip doa bersama.',
      image: DEFAULT_OG_IMAGE
    }
  },
  {
    path: '/kegiatan',
    name: 'kegiatan',
    component: () => import('../views/KegiatanView.vue'),
    meta: {
      tab: 'kegiatan',
      title: 'Kajian & Kegiatan - Masjid Babul Jannah',
      description: 'Jadwal kajian Bapak-bapak, Majelis Taklim Ibu-ibu, kegiatan sosial, pendidikan, poster acara, dan petugas Shalat Jumat Masjid Babul Jannah.',
      image: '/assets/kajian-bapak.jpg'
    }
  },
  {
    path: '/layanan',
    name: 'layanan',
    component: () => import('../views/LayananView.vue'),
    meta: {
      tab: 'home',
      title: 'Lapor Fasilitas Marbot - Masjid Babul Jannah',
      description: 'Layanan pelaporan kerusakan fasilitas tempat wudhu, ruang utama, toilet, dan parkiran Masjid Babul Jannah langsung ke Marbot dan pengurus DKM.',
      image: DEFAULT_OG_IMAGE,
      isSub: true
    }
  },
  {
    path: '/jumat-berkah',
    name: 'jumat-berkah',
    component: () => import('../views/JumatBerkahView.vue'),
    meta: {
      tab: 'home',
      title: 'Program Jumat Berkah - Masjid Babul Jannah',
      description: 'Pantau progres real-time pengumpulan porsi nasi box Jumat Berkah Masjid Babul Jannah, menu pekan ini, petugas piket, dan laporan penyaluran.',
      image: '/assets/jumat-berkah.jpg',
      isSub: true
    }
  },
  {
    path: '/masjid',
    name: 'masjid',
    component: () => import('../views/MasjidView.vue'),
    meta: {
      tab: 'home',
      title: 'Profil Masjid, Susunan DKM & Mutiara Hati - Masjid Babul Jannah',
      description: 'Kenali profil Masjid Babul Jannah Mustika Park Place, susunan pengurus DKM, dan baca artikel renungan Mutiara Hati.',
      image: DEFAULT_OG_IMAGE,
      isSub: true
    }
  },
  {
    path: '/mutiara-hati/:id',
    name: 'article',
    component: () => import('../views/ArticleView.vue'),
    meta: {
      tab: 'home',
      title: 'Mutiara Hati - Masjid Babul Jannah',
      description: 'Baca artikel dakwah dan renungan Mutiara Hati dari Bidang Media & Dakwah DKM Masjid Babul Jannah.',
      image: DEFAULT_OG_IMAGE,
      isSub: true
    }
  },
  {
    path: '/akun',
    name: 'akun',
    component: () => import('../views/AccountView.vue'),
    meta: {
      tab: 'akun',
      title: 'Akun Jamaah & Dasbor Pengurus - Masjid Babul Jannah',
      description: 'Profil warga jamaah dan dasbor pengelolaan kas serta kegiatan pengurus DKM Masjid Babul Jannah.',
      image: DEFAULT_OG_IMAGE,
      robots: 'noindex, nofollow'
    }
  },

  // Standalone link-only microsites (akses hanya via tautan langsung)
  {
    path: '/majelis-taklim',
    name: 'majelis-taklim',
    component: () => import('../views/MajelisTaklimView.vue'),
    meta: {
      standalone: true,
      title: 'Majelis Taklim Ibu-ibu - Masjid Babul Jannah',
      description: 'Portal resmi Majelis Taklim Ibu-ibu Masjid Babul Jannah: jadwal kajian muslimah, kelas tahsin, dan transparansi kas Majelis Taklim.',
      image: '/assets/kajian-ibu.jpg'
    }
  },
  {
    path: '/tpq',
    name: 'tpq',
    component: () => import('../views/TpqView.vue'),
    meta: {
      standalone: true,
      title: 'TPQ Babul Jannah - Mustika Park Place',
      description: 'Taman Pendidikan Al-Quran (TPQ) Masjid Babul Jannah Mustika Park Place: kelas Iqro, Tajwid, dan Tahfidz Juz Amma.',
      image: '/logo-tpq.png'
    }
  },
  {
    path: '/qurban-2027',
    name: 'qurban-2027',
    component: () => import('../views/QurbanView.vue'),
    meta: {
      standalone: true,
      title: 'Qurban 2027 / 1448 H - Masjid Babul Jannah',
      description: 'Informasi pendaftaran dan paket patungan sapi serta kambing Qurban 2027 / 1448 H Panitia Masjid Babul Jannah Mustika Park Place.',
      image: DEFAULT_OG_IMAGE
    }
  },
  { path: '/:pathMatch(.*)*', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Pengurus DKM fokus pada dasbornya saja, kecuali saat mengaktifkan "Ubah ke Mode Jamaah"
router.beforeEach((to) => {
  if (
    store.session.type === 'pengurus' &&
    !store.session.previewAsJamaah &&
    !to.meta.standalone &&
    to.path !== '/akun'
  ) {
    return '/akun';
  }
  return true;
});

router.afterEach((to) => {
  updateSeoMeta({
    title: to.meta?.title || 'Masjid Babul Jannah - Transparansi Kas, Kajian & Portal Jamaah',
    description: to.meta?.description || DEFAULT_SEO_DESC,
    path: to.path || '/',
    image: to.meta?.image || DEFAULT_OG_IMAGE,
    robots: to.meta?.robots || 'index, follow, max-image-preview:large'
  });
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.scrollTop = 0;
});

export default router;

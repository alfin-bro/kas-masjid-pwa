import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { tab: 'home', title: 'Masjid Babul Jannah' } },
  { path: '/kas', name: 'kas', component: () => import('../views/KasView.vue'), meta: { tab: 'kas', title: 'Transparansi Kas' } },
  { path: '/kegiatan', name: 'kegiatan', component: () => import('../views/KegiatanView.vue'), meta: { tab: 'kegiatan', title: 'Kajian & Kegiatan' } },
  { path: '/masjid', name: 'masjid', component: () => import('../views/MasjidView.vue'), meta: { tab: 'masjid', title: 'Masjid Babul Jannah' } },
  { path: '/mutiara-hati/:id', name: 'article', component: () => import('../views/ArticleView.vue'), meta: { tab: 'masjid', title: 'Mutiara Hati', isSub: true } },
  { path: '/akun', name: 'akun', component: () => import('../views/AccountView.vue'), meta: { tab: 'akun', title: 'Akun & Pengurus' } },

  // Standalone link-only microsites (akses hanya via tautan langsung)
  { path: '/majelis-taklim', name: 'majelis-taklim', component: () => import('../views/MajelisTaklimView.vue'), meta: { standalone: true, title: 'Majelis Taklim Ibu-ibu — Masjid Babul Jannah' } },
  { path: '/tpq', name: 'tpq', component: () => import('../views/TpqView.vue'), meta: { standalone: true, title: 'TPQ Babul Jannah — Mustika Park Place' } },
  { path: '/qurban-2027', name: 'qurban-2027', component: () => import('../views/QurbanView.vue'), meta: { standalone: true, title: 'Qurban 2027 / 1448 H — Masjid Babul Jannah' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.standalone ? to.meta.title : `${to.meta.title} — DKM Babul Jannah`;
  }
  const mainEl = document.querySelector('main');
  if (mainEl) mainEl.scrollTop = 0;
});

export default router;

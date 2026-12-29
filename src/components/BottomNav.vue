<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store } from '../stores/appStore';
import { ic } from '../data/icons';

const route = useRoute();
const router = useRouter();

const fifthItem = computed(() => {
  if (store.session.type === 'pengurus') return { id: 'akun', to: '/akun', icon: 'layout-grid', label: 'Dasbor' };
  if (store.session.type === 'jamaah') return { id: 'akun', to: '/akun', icon: 'user', label: 'Profil' };
  return { id: 'akun', to: '/akun', icon: 'user', label: 'Akun' };
});

const items = computed(() => [
  { id: 'home', to: '/', icon: 'house', label: 'Beranda' },
  { id: 'kas', to: '/kas', icon: 'wallet', label: 'Kas' },
  { id: 'kegiatan', to: '/kegiatan', icon: 'calendar-days', label: 'Kegiatan' },
  { id: 'masjid', to: '/masjid', icon: 'compass', label: 'Masjid' },
  fifthItem.value
]);

function go(to) {
  if (route.path !== to) router.push(to);
}
</script>

<template>
  <nav class="bottom-nav" aria-label="Navigasi utama">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      :aria-current="route.meta.tab === item.id ? 'page' : undefined"
      @click="go(item.to)"
    >
      <span class="nav-ic-wrap" v-html="ic(item.icon)" />
      <span>{{ item.label }}</span>
    </button>
  </nav>
</template>

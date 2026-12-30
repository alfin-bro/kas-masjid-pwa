<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BottomNav from './components/BottomNav.vue';
import InfaqSheet from './components/InfaqSheet.vue';
import DoaInfaqModal from './components/DoaInfaqModal.vue';
import ConfirmModal from './components/ConfirmModal.vue';
import { store, ui, detectGpsLocation, saveStore, exitJamaahPreview, showToast } from './stores/appStore';
import { CITY } from './utils/format';
import { ic } from './data/icons';

const route = useRoute();
const router = useRouter();

const isPengurusFocused = computed(() => store.session.type === 'pengurus' && !store.session.previewAsJamaah);
const isPengurusPreviewing = computed(() => store.session.type === 'pengurus' && store.session.previewAsJamaah && !route.meta.standalone);
const hideBottomNav = computed(() => Boolean(route.meta.standalone || isPengurusFocused.value));
const showStickyLayanan = computed(() =>
  !hideBottomNav.value && ['/', '/kegiatan'].includes(route.path)
);

onMounted(() => {
  if (store.locMode === 'auto') detectGpsLocation(true);
});

watch(() => route.fullPath, () => {
  ui.cityPopover = false;
});

function pickGps() {
  ui.cityPopover = false;
  store.locMode = 'auto';
  saveStore();
  detectGpsLocation(false);
}

function pickCity(city) {
  ui.cityPopover = false;
  store.locMode = 'manual';
  store.city = city;
  saveStore();
  showToast(`Jadwal sholat: ${city}`);
}

function backToPengurusDashboard() {
  exitJamaahPreview();
  router.push('/akun');
}
</script>

<template>
  <div class="device-stage">
    <div class="app">
      <!-- Sticky Top Preview Bar when Pengurus is inspecting live Jamaah UI -->
      <div v-if="isPengurusPreviewing" class="preview-mode-bar" role="status">
        <span>Mode Pratinjau Jamaah</span>
        <button type="button" @click="backToPengurusDashboard">Kembali ke Dasbor</button>
      </div>

      <main tabindex="-1" :class="{ 'is-standalone': hideBottomNav, 'has-global-fab': showStickyLayanan }">
        <router-view v-slot="{ Component, route: r }">
          <transition :name="r.meta.isSub ? 'slide-sub' : 'fade-tab'" mode="out-in">
            <component :is="Component" :key="r.path" />
          </transition>
        </router-view>
      </main>

      <!-- Sticky Floating Button: Layanan (Lapor Fasilitas Marbot) -->
      <button
        v-if="showStickyLayanan"
        type="button"
        class="floating-layanan-btn"
        aria-label="Buka Layanan Lapor Fasilitas"
        @click="router.push('/layanan')"
      >
        <span v-html="ic('wrench')" />
        <span>Layanan</span>
      </button>

      <BottomNav v-if="!hideBottomNav" />

      <!-- Apple Frosted Location Popover -->
      <div v-if="ui.cityPopover" class="popover-backdrop" @click.self="ui.cityPopover = false">
        <div class="apple-popover" role="menu">
          <button
            type="button"
            class="popover-item is-gps"
            :class="{ 'is-selected': store.locMode === 'auto' }"
            @click="pickGps"
          >
            <span class="popover-item-left">
              <span v-html="ic('navigation')" />
              <span>Lokasi otomatis (GPS)</span>
            </span>
            <span v-if="store.locMode === 'auto'" v-html="ic('check')" />
          </button>
          <div class="popover-divider" />
          <button
            v-for="city in Object.keys(CITY)"
            :key="city"
            type="button"
            class="popover-item"
            :class="{ 'is-selected': store.locMode !== 'auto' && store.city === city }"
            @click="pickCity(city)"
          >
            <span>{{ city }}</span>
            <span v-if="store.locMode !== 'auto' && store.city === city" v-html="ic('check')" />
          </button>
        </div>
      </div>

      <!-- Global Infaq QRIS & Bank Transfer Sheet -->
      <InfaqSheet />

      <!-- Global Blessing / Doa Modal after Successful Infaq -->
      <DoaInfaqModal />

      <!-- Global Confirmation Modal for Destructive Actions -->
      <ConfirmModal />

      <!-- Toast -->
      <div v-if="ui.toast" class="toast" role="status" aria-live="polite">{{ ui.toast }}</div>
    </div>
  </div>
</template>

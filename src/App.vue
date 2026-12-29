<script setup>
import { onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import BottomNav from './components/BottomNav.vue';
import InfaqSheet from './components/InfaqSheet.vue';
import { store, ui, detectGpsLocation, saveStore, showToast } from './stores/appStore';
import { CITY } from './utils/format';
import { ic } from './data/icons';

const route = useRoute();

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
</script>

<template>
  <div class="device-stage">
    <div class="app">
      <main tabindex="-1" :class="{ 'is-standalone': route.meta.standalone }">
        <router-view v-slot="{ Component, route: r }">
          <transition :name="r.meta.isSub ? 'slide-sub' : 'fade-tab'" mode="out-in">
            <component :is="Component" :key="r.path" />
          </transition>
        </router-view>
      </main>

      <BottomNav v-if="!route.meta.standalone" />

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

      <!-- Toast -->
      <div v-if="ui.toast" class="toast" role="status" aria-live="polite">{{ ui.toast }}</div>
    </div>
  </div>
</template>

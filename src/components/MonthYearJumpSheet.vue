<script setup>
import { ref, computed } from 'vue';
import { store } from '../stores/appStore';
import { pad2 } from '../utils/format';
import { ic } from '../data/icons';

const props = defineProps({
  open: Boolean,
  mode: { type: String, default: 'all' },
  month: { type: String, default: '' },
  year: { type: Number, default: () => new Date().getFullYear() },
  resetLabel: { type: String, default: 'Tampilkan semua waktu' }
});
const emit = defineEmits(['close', 'pick-month', 'pick-year', 'reset']);

const pickerYear = ref(props.year || new Date().getFullYear());
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const txMonths = computed(() => new Set(store.tx.map((t) => t.date.slice(0, 7))));
const years = computed(() => {
  const cur = new Date().getFullYear();
  const set = new Set([cur, cur - 1, cur - 2]);
  store.tx.forEach((t) => set.add(Number(t.date.slice(0, 4))));
  return [...set].sort((a, b) => b - a);
});
</script>

<template>
  <Teleport to=".app">
  <div class="scrim" :class="{ 'is-open': open }" :aria-hidden="!open" @click.self="emit('close')">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Lompat ke Bulan / Tahun">
      <div class="sheet-handle" />
      <div class="sheet-head">
        <h2>Lompat ke Bulan / Tahun</h2>
        <button type="button" class="btn-close" aria-label="Tutup" @click="emit('close')" v-html="ic('x')" />
      </div>

      <div class="period-bar" style="margin-top:0">
        <span class="page-sub" style="margin-top:0;font-weight:600;color:var(--ink)">Pilih bulan ({{ pickerYear }})</span>
        <div class="period-nav">
          <button type="button" @click="pickerYear--" v-html="ic('chevron-left')" />
          <span>{{ pickerYear }}</span>
          <button type="button" @click="pickerYear++" v-html="ic('chevron-right')" />
        </div>
      </div>

      <div class="month-grid">
        <button
          v-for="(lbl, idx) in months"
          :key="lbl"
          type="button"
          class="month-btn"
          :aria-pressed="mode === 'month' && month === `${pickerYear}-${pad2(idx + 1)}`"
          @click="emit('pick-month', `${pickerYear}-${pad2(idx + 1)}`)"
        >
          <span>{{ lbl }}</span>
          <i v-if="txMonths.has(`${pickerYear}-${pad2(idx + 1)}`)" class="month-dot" />
        </button>
      </div>

      <div class="sec-head" style="margin-top:18px">
        <h2>Atau lompat 1 tahun penuh</h2>
      </div>
      <div class="year-grid">
        <button
          v-for="y in years"
          :key="y"
          type="button"
          class="month-btn"
          :aria-pressed="mode === 'year' && year === y"
          @click="emit('pick-year', y)"
        >
          Tahun {{ y }}
        </button>
      </div>

      <button type="button" class="btn btn-ghost" style="margin-top:16px" @click="emit('reset')">
        {{ resetLabel }}
      </button>
    </div>
  </div>
  </Teleport>
</template>

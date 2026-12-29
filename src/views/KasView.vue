<script setup>
import { ref, computed } from 'vue';
import { store, FUND_SHORT, TARGET, balance, sum30, sortedTx, openInfaq, showToast } from '../stores/appStore';
import { rp, fmt, fmtUpdated, getMonthLabel, pad2 } from '../utils/format';
import { ic } from '../data/icons';
import MonthYearJumpSheet from '../components/MonthYearJumpSheet.vue';
import TxDetailSheet from '../components/TxDetailSheet.vue';

const now = new Date();
const fund = ref('ops');
const flt = ref('all');
const jump = ref({ mode: 'all', month: `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`, year: now.getFullYear() });
const jumpOpen = ref(false);
const selectedTx = ref(null);

const curBal = computed(() => balance(fund.value));
const in30 = computed(() => sum30(fund.value, 'in'));
const out30 = computed(() => sum30(fund.value, 'out'));
const inPct = computed(() => Math.round((in30.value / Math.max(1, in30.value + out30.value)) * 100));
const buildPct = computed(() => Math.max(0, Math.min(100, Math.round((balance('bangun') / TARGET) * 100))));

const jumpLabel = computed(() => {
  if (jump.value.mode === 'month') return getMonthLabel(jump.value.month, false);
  if (jump.value.mode === 'year') return `Tahun ${jump.value.year}`;
  return 'Lompat bln/thn';
});

const grouped = computed(() => {
  const arr = sortedTx(store.tx.filter((t) => {
    if (t.fund !== fund.value) return false;
    if (flt.value !== 'all' && t.type !== flt.value) return false;
    if (jump.value.mode === 'month') return t.date.startsWith(jump.value.month);
    if (jump.value.mode === 'year') return t.date.startsWith(String(jump.value.year));
    return true;
  }));
  const map = {};
  arr.forEach((t) => { (map[t.date] ??= []).push(t); });
  return Object.entries(map);
});

function onPickMonth(ym) {
  jump.value = { mode: 'month', month: ym, year: Number(ym.slice(0, 4)) };
  jumpOpen.value = false;
  showToast(`Menampilkan mutasi ${getMonthLabel(ym, false)}`);
}
function onPickYear(y) {
  jump.value = { ...jump.value, mode: 'year', year: y };
  jumpOpen.value = false;
  showToast(`Menampilkan mutasi Tahun ${y}`);
}
function onResetJump() {
  jump.value.mode = 'all';
  jumpOpen.value = false;
}
</script>

<template>
  <div>
    <header>
      <h1 class="page-title">Transparansi Kas</h1>
      <p class="page-sub">Catatan pemasukan dan pengeluaran terbuka</p>
    </header>

    <div style="margin-top:16px">
      <div class="pill-tabs is-3" role="group">
        <button type="button" :aria-pressed="fund === 'ops'" @click="fund = 'ops'">Operasional</button>
        <button type="button" :aria-pressed="fund === 'bangun'" @click="fund = 'bangun'">Pembangunan</button>
        <button type="button" data-v="ibu" :aria-pressed="fund === 'taklim'" @click="fund = 'taklim'">Taklim</button>
      </div>
    </div>

    <section class="card cashflow-card">
      <div class="cashflow-top">
        <div>
          <span class="page-sub" style="margin-top:0">Saldo {{ FUND_SHORT[fund] }} saat ini</span>
          <p class="cashflow-bal">{{ rp(curBal) }}</p>
          <p class="updated-inline">Diperbarui {{ fmtUpdated(store.lastUpdated) }}</p>
        </div>
        <span class="badge" :class="{ 'is-ibu': fund === 'taklim' }">{{ FUND_SHORT[fund] }}</span>
      </div>

      <div class="ratio-bar">
        <span class="ratio-in" :style="{ width: inPct + '%' }" />
        <span class="ratio-out" :style="{ width: (100 - inPct) + '%' }" />
      </div>

      <div class="io-grid">
        <div class="io-tile is-in">
          <span class="io-tile-label">Pemasukan 30 hr</span>
          <b class="c-in">+{{ rp(in30) }}</b>
        </div>
        <div class="io-tile is-out">
          <span class="io-tile-label">Pengeluaran 30 hr</span>
          <b class="c-out">−{{ rp(out30) }}</b>
        </div>
      </div>

      <div v-if="fund === 'bangun'" class="light-progress">
        <div class="light-progress-track"><span class="light-progress-fill" :style="{ width: buildPct + '%' }" /></div>
        <div class="light-progress-meta"><span>Progres {{ buildPct }}%</span><span>Target {{ rp(TARGET) }}</span></div>
      </div>

      <button type="button" class="btn btn-primary" style="margin-top:14px" @click="openInfaq(fund)">
        <span v-html="ic('qr-code')" />Salurkan Infaq (QRIS / Rekening Bank)
      </button>
    </section>

    <div class="jump-row">
      <span class="page-sub" style="margin-top:0;font-weight:600;color:var(--ink-2)">Riwayat mutasi</span>
      <button type="button" class="jump-pill" :class="{ 'is-filtered': jump.mode !== 'all' }" @click="jumpOpen = true">
        <span v-html="ic('calendar-days')" />
        <span>{{ jumpLabel }}</span>
        <span v-html="ic('chevrons-up-down')" />
      </button>
    </div>

    <div class="chips" role="group">
      <button type="button" :aria-pressed="flt === 'all'" @click="flt = 'all'">Semua</button>
      <button type="button" :aria-pressed="flt === 'in'" @click="flt = 'in'">Pemasukan</button>
      <button type="button" :aria-pressed="flt === 'out'" @click="flt = 'out'">Pengeluaran</button>
    </div>

    <template v-if="grouped.length">
      <div v-for="[date, rows] in grouped" :key="date">
        <p class="day-label">{{ fmt(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</p>
        <div class="list-card">
          <button v-for="t in rows" :key="t.id" type="button" class="tx-row" :class="{ 'is-void': t.void }" @click="selectedTx = t">
            <span class="tx-icon" :class="t.type" v-html="ic(t.type === 'in' ? 'arrow-down-left' : 'arrow-up-right')" />
            <span class="tx-info">
              <span class="tx-title">{{ t.title }}</span>
              <span class="tx-meta">{{ fmt(t.date, { day: 'numeric', month: 'short' }) }} · {{ t.void ? 'Dibatalkan' : (t.type === 'in' && t.donor ? t.donor : t.cat) }}</span>
            </span>
            <span class="tx-right">
              <span class="tx-amt" :class="t.type">{{ t.type === 'in' ? '+' : '−' }}{{ rp(t.amount) }}</span>
            </span>
          </button>
        </div>
      </div>
    </template>
    <div v-else class="list-card" style="margin-top:14px">
      <p class="empty-state">Belum ada catatan transaksi pada periode ini</p>
    </div>

    <MonthYearJumpSheet
      :open="jumpOpen"
      :mode="jump.mode"
      :month="jump.month"
      :year="jump.year"
      @close="jumpOpen = false"
      @pick-month="onPickMonth"
      @pick-year="onPickYear"
      @reset="onResetJump"
    />
    <TxDetailSheet :tx="selectedTx" @close="selectedTx = null" />
  </div>
</template>

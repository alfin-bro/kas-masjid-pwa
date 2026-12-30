<script setup>
import { ref, computed, watch } from 'vue';
import { store, FUND_SHORT, TARGET, balance, sum30, sortedTx, openInfaq, showToast } from '../stores/appStore';
import { rp, fmt, fmtUpdated, getMonthLabel, pad2 } from '../utils/format';
import { ic } from '../data/icons';
import MonthYearJumpSheet from '../components/MonthYearJumpSheet.vue';
import TxDetailSheet from '../components/TxDetailSheet.vue';

const now = new Date();
const curYm = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
const INITIAL_VISIBLE_ROWS = 6;

const fund = ref('ops');
const flt = ref('all');
const jump = ref({ mode: 'all', month: curYm, year: now.getFullYear() });
const jumpOpen = ref(false);
const selectedTx = ref(null);
const expandedMonths = ref(new Set([curYm]));
const showAllMonths = ref(new Set());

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

const groupedMonths = computed(() => {
  const arr = sortedTx(store.tx.filter((t) => {
    if (t.fund !== fund.value) return false;
    if (flt.value !== 'all' && t.type !== flt.value) return false;
    if (jump.value.mode === 'month') return t.date.startsWith(jump.value.month);
    if (jump.value.mode === 'year') return t.date.startsWith(String(jump.value.year));
    return true;
  }));

  const map = new Map();
  for (const t of arr) {
    const ym = t.date.slice(0, 7);
    if (!map.has(ym)) {
      map.set(ym, { ym, label: getMonthLabel(ym, false), rows: [], totalIn: 0, totalOut: 0 });
    }
    const bucket = map.get(ym);
    bucket.rows.push(t);
    if (!t.void) {
      if (t.type === 'in') bucket.totalIn += t.amount;
      else bucket.totalOut += t.amount;
    }
  }
  return Array.from(map.values());
});

// Saat ganti kas atau filter, buka hanya bulan terbaru agar scroll tetap ringkas
watch([fund, flt, () => jump.value.mode, () => jump.value.month], () => {
  const firstYm = groupedMonths.value[0]?.ym;
  expandedMonths.value = firstYm ? new Set([firstYm]) : new Set();
  showAllMonths.value = new Set();
}, { immediate: true });

function isMonthOpen(ym) {
  return expandedMonths.value.has(ym);
}

function toggleMonth(ym) {
  const next = new Set(expandedMonths.value);
  if (next.has(ym)) next.delete(ym);
  else next.add(ym);
  expandedMonths.value = next;
}

function visibleRowsFor(group) {
  if (showAllMonths.value.has(group.ym)) return group.rows;
  return group.rows.slice(0, INITIAL_VISIBLE_ROWS);
}

function toggleShowAll(ym) {
  const next = new Set(showAllMonths.value);
  if (next.has(ym)) next.delete(ym);
  else next.add(ym);
  showAllMonths.value = next;
}

function onPickMonth(ym) {
  jump.value = { mode: 'month', month: ym, year: Number(ym.slice(0, 4)) };
  expandedMonths.value = new Set([ym]);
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
      <p class="page-sub">Catatan pemasukan dan pengeluaran dikelompokkan per bulan</p>
    </header>

    <div style="margin-top:16px">
      <div class="pill-tabs is-3-kas" role="group">
        <button type="button" :aria-pressed="fund === 'ops'" @click="fund = 'ops'">Operasional</button>
        <button type="button" :aria-pressed="fund === 'bangun'" @click="fund = 'bangun'">Pembangunan</button>
        <button type="button" data-v="ibu" :aria-pressed="fund === 'taklim'" @click="fund = 'taklim'">MT</button>
      </div>
    </div>

    <section class="card cashflow-card">
      <div class="cashflow-meta-row">
        <span class="page-sub" style="margin-top:0">Saldo {{ fund === 'taklim' ? 'Majelis Taklim' : FUND_SHORT[fund] }} saat ini</span>
        <span class="badge" :class="{ 'is-ibu': fund === 'taklim' }">{{ fund === 'taklim' ? 'MT' : FUND_SHORT[fund] }}</span>
      </div>
      <p class="cashflow-bal">{{ rp(curBal) }}</p>
      <p class="updated-inline">Diperbarui {{ fmtUpdated(store.lastUpdated) }}</p>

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

      <button type="button" class="btn btn-primary touch-cta" style="margin-top:14px" @click="openInfaq(fund)">
        <span v-html="ic('qr-code')" />Salurkan Infaq
      </button>
    </section>

    <div class="jump-row">
      <span class="page-sub" style="margin-top:0;font-weight:600;color:var(--ink-2)">Riwayat per bulan</span>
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

    <div v-if="groupedMonths.length" class="month-accordion-list">
      <section v-for="(group, idx) in groupedMonths" :key="group.ym" class="month-group-card">
        <button
          type="button"
          class="month-group-head"
          :aria-expanded="isMonthOpen(group.ym)"
          @click="toggleMonth(group.ym)"
        >
          <div class="month-group-title">
            <b>{{ group.label }}</b>
            <span v-if="idx === 0 && group.ym === curYm" class="badge is-bapak">Bulan ini</span>
          </div>
          <div class="month-group-right">
            <span class="month-group-count">{{ group.rows.length }} item</span>
            <span class="month-group-chev" :class="{ 'is-open': isMonthOpen(group.ym) }" v-html="ic('chevron-down')" />
          </div>
        </button>

        <div v-if="isMonthOpen(group.ym)" class="month-group-body">
          <div class="month-summary-bar">
            <span class="c-in">Masuk +{{ rp(group.totalIn) }}</span>
            <span class="c-out">Keluar −{{ rp(group.totalOut) }}</span>
          </div>

          <div class="month-tx-list">
            <button
              v-for="t in visibleRowsFor(group)"
              :key="t.id"
              type="button"
              class="tx-row"
              :class="{ 'is-void': t.void }"
              @click="selectedTx = t"
            >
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

          <button
            v-if="group.rows.length > INITIAL_VISIBLE_ROWS"
            type="button"
            class="month-more-btn"
            @click="toggleShowAll(group.ym)"
          >
            {{ showAllMonths.has(group.ym) ? 'Ringkas daftar bulan ini' : `Lihat semua (${group.rows.length} transaksi)` }}
          </button>
        </div>
      </section>
    </div>

    <div v-else class="state-card" style="margin-top:14px">
      <span class="state-ic" v-html="ic('wallet')" />
      <b>Belum ada transaksi</b>
      <p>Tidak ditemukan catatan mutasi untuk filter dan periode yang dipilih.</p>
      <button v-if="jump.mode !== 'all' || flt !== 'all'" type="button" class="btn btn-ghost" @click="onResetJump(); flt = 'all'">
        Tampilkan semua periode
      </button>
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

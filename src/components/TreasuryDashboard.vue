<script setup>
import { ref, computed } from 'vue';
import {
  store, FUND, FUND_SHORT, CAT, TARGET,
  liveTx, balance, sum30, sortedTx,
  buildMaklumatText, buildTaklimReportText,
  verifyPendingTransfer, rejectPendingTransfer,
  saveStore, showToast, askConfirm
} from '../stores/appStore';
import {
  rp, rpCompact, fmt, fmtUpdated, day, pad2,
  getCycleFriday, getWeekRangeFromFriday, getMonthLabel, shiftYm
} from '../utils/format';
import { compressImageFile } from '../utils/imageCompress';
import { ic } from '../data/icons';
import AppleDateInput from './AppleDateInput.vue';
import MonthYearJumpSheet from './MonthYearJumpSheet.vue';
import TxDetailSheet from './TxDetailSheet.vue';

const props = defineProps({
  fundScope: { type: String, required: true }, // 'ops' | 'bangun' | 'taklim' | 'all'
  allowFundSwitch: { type: Boolean, default: false }
});

const now = new Date();
const dashPeriod = ref('weekly'); // 'weekly' | 'monthly' | 'yearly'
const weekOffset = ref(0);
const dashMonth = ref(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}`);
const dashYear = ref(now.getFullYear());
const chartFocusIdx = ref(null);
const histType = ref('all');
const histFund = ref('all');
const jump = ref({ mode: 'period', month: dashMonth.value, year: dashYear.value });
const jumpOpen = ref(false);
const selectedTx = ref(null);

// Modals
const txModal = ref({ open: false, type: 'in', amount: '', fund: 'ops', cat: '', met: 'Tunai', title: '', donor: '', date: day(0), proof_url: '', proofMeta: '', compressing: false, err: '' });
const exportModal = ref({ open: false, kind: 'maklumat', fund: 'ops', weekOffset: 0, month: dashMonth.value, signer: '', text: '' });
const zoomProofUrl = ref('');

const activeFund = computed(() => (props.allowFundSwitch ? histFund.value : props.fundScope));
const pendingTransfers = computed(() =>
  (store.pending_transfers || []).filter((p) => {
    if (p.status !== 'pending') return false;
    return activeFund.value === 'all' || p.fund === activeFund.value;
  })
);
const isAll = computed(() => activeFund.value === 'all');
const opsBal = computed(() => balance('ops'));
const bangunBal = computed(() => balance('bangun'));
const taklimBal = computed(() => balance('taklim'));
const displayBal = computed(() => (isAll.value ? opsBal.value + bangunBal.value + taklimBal.value : balance(activeFund.value)));
const buildPct = computed(() => Math.max(0, Math.min(100, Math.round((bangunBal.value / TARGET) * 100))));

const metrics = computed(() => {
  const mode = dashPeriod.value;
  const live = liveTx(activeFund.value);
  const sumType = (arr, type) => arr.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);

  let filterFn, periodLabel, navLabel, series = [];
  if (mode === 'weekly') {
    const friIso = getCycleFriday(new Date(), weekOffset.value);
    const { start, end } = getWeekRangeFromFriday(friIso);
    filterFn = (t) => t.date >= start && t.date <= end;
    periodLabel = `Pekan Jum'at ${fmt(friIso, { day: 'numeric', month: 'short', year: 'numeric' })}`;
    navLabel = `Jum'at ${fmt(friIso, { day: 'numeric', month: 'short' })}`;
    for (let i = 3; i >= 0; i--) {
      const wFri = getCycleFriday(new Date(), weekOffset.value - i);
      const r = getWeekRangeFromFriday(wFri);
      const rows = live.filter((t) => t.date >= r.start && t.date <= r.end);
      series.push({
        key: wFri, label: fmt(wFri, { day: 'numeric', month: 'short' }),
        fullLabel: `Pekan Jum'at ${fmt(wFri, { day: 'numeric', month: 'short', year: 'numeric' })}`,
        inVal: sumType(rows, 'in'), outVal: sumType(rows, 'out')
      });
    }
  } else if (mode === 'monthly') {
    const prefix = dashMonth.value;
    filterFn = (t) => t.date.startsWith(prefix);
    periodLabel = getMonthLabel(prefix, false);
    navLabel = `${getMonthLabel(prefix, true)} ${prefix.slice(0, 4)}`;
    for (let i = 5; i >= 0; i--) {
      const ym = shiftYm(dashMonth.value, -i);
      const rows = live.filter((t) => t.date.startsWith(ym));
      series.push({
        key: ym, label: getMonthLabel(ym, true), fullLabel: getMonthLabel(ym, false),
        inVal: sumType(rows, 'in'), outVal: sumType(rows, 'out')
      });
    }
  } else {
    const yr = String(dashYear.value);
    filterFn = (t) => t.date.startsWith(yr);
    periodLabel = `Tahun ${yr}`;
    navLabel = yr;
    const qMonths = [['01', '02', '03'], ['04', '05', '06'], ['07', '08', '09'], ['10', '11', '12']];
    series = qMonths.map((ms, idx) => {
      const rows = live.filter((t) => t.date.startsWith(yr) && ms.includes(t.date.slice(5, 7)));
      return { key: `Q${idx + 1}`, label: `Q${idx + 1}`, fullLabel: `Kuartal ${idx + 1} ${yr}`, inVal: sumType(rows, 'in'), outVal: sumType(rows, 'out') };
    });
  }

  const curSet = live.filter(filterFn);
  const maxBar = Math.max(1, ...series.flatMap((s) => [s.inVal, s.outVal]));
  const activeIdx = (chartFocusIdx.value !== null && chartFocusIdx.value < series.length) ? chartFocusIdx.value : series.length - 1;
  return {
    mode, filterFn, periodLabel, navLabel,
    curIn: sumType(curSet, 'in'), curOut: sumType(curSet, 'out'),
    inCount: curSet.filter((t) => t.type === 'in').length,
    outCount: curSet.filter((t) => t.type === 'out').length,
    series, maxBar, activeIdx, focus: series[activeIdx]
  };
});

const canNext = computed(() => {
  const curYm = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`;
  if (dashPeriod.value === 'weekly') return weekOffset.value < 0;
  if (dashPeriod.value === 'monthly') return dashMonth.value < curYm;
  return dashYear.value < now.getFullYear();
});

const history = computed(() => sortedTx(store.tx.filter((t) => {
  const matchFund = activeFund.value === 'all' || t.fund === activeFund.value;
  const matchType = histType.value === 'all' || (histType.value === 'infaq' ? t.type === 'in' : t.type === 'out');
  let matchTime = true;
  if (jump.value.mode === 'month') matchTime = t.date.startsWith(jump.value.month);
  else if (jump.value.mode === 'year') matchTime = t.date.startsWith(String(jump.value.year));
  else matchTime = metrics.value.filterFn(t);
  return matchFund && matchType && matchTime;
})));

const jumpLabel = computed(() => {
  if (jump.value.mode === 'month') return getMonthLabel(jump.value.month, false);
  if (jump.value.mode === 'year') return `Tahun ${jump.value.year}`;
  return 'Lompat bln/thn';
});

function setPeriod(p) {
  dashPeriod.value = p;
  jump.value.mode = 'period';
  chartFocusIdx.value = null;
}

function stepPeriod(delta) {
  if (dashPeriod.value === 'weekly') weekOffset.value = Math.min(0, weekOffset.value + delta);
  else if (dashPeriod.value === 'monthly') dashMonth.value = shiftYm(dashMonth.value, delta);
  else dashYear.value += delta;
  jump.value.mode = 'period';
  chartFocusIdx.value = null;
}

function onPickMonth(ym) {
  jump.value = { mode: 'month', month: ym, year: Number(ym.slice(0, 4)) };
  dashPeriod.value = 'monthly';
  dashMonth.value = ym;
  chartFocusIdx.value = null;
  jumpOpen.value = false;
  showToast(`Menampilkan laporan ${getMonthLabel(ym, false)}`);
}

function onPickYear(y) {
  jump.value = { ...jump.value, mode: 'year', year: y };
  dashPeriod.value = 'yearly';
  dashYear.value = y;
  chartFocusIdx.value = null;
  jumpOpen.value = false;
  showToast(`Menampilkan laporan Tahun ${y}`);
}

// Transaction Form
function openTx(type) {
  const f = isAll.value ? 'ops' : activeFund.value;
  txModal.value = {
    open: true, type, amount: '', fund: f,
    cat: CAT[type][0], met: 'Tunai', title: '', donor: '', date: day(0),
    proof_url: '', proofMeta: '', compressing: false, err: ''
  };
}

async function onTxProofChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  txModal.value.compressing = true;
  txModal.value.err = '';
  try {
    const res = await compressImageFile(file, 800, 0.78);
    txModal.value.proof_url = res.dataUrl;
    txModal.value.proofMeta = `Bukti dilampirkan (${res.width}x${res.height} px, ${res.sizeKb} KB)`;
    showToast('Foto bukti / nota siap disimpan');
  } catch (ex) {
    txModal.value.err = ex?.message || 'Gagal membaca gambar.';
  } finally {
    txModal.value.compressing = false;
  }
}

function onAmountInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 12);
  txModal.value.amount = digits ? Number(digits).toLocaleString('id-ID') : '';
}

function submitTx() {
  const m = txModal.value;
  const n = Number(String(m.amount).replace(/\D/g, ''));
  if (!n) { m.err = 'Nominal wajib diisi'; return; }
  if (!m.date || m.date > day(0)) { m.err = 'Tanggal tidak valid atau melebihi hari ini'; return; }
  if (m.type === 'out' && n > balance(m.fund)) { m.err = `Melebihi saldo ${FUND[m.fund]} (${rp(balance(m.fund))})`; return; }

  store.tx.push({
    id: Date.now(), date: m.date, fund: m.fund, type: m.type, cat: m.cat,
    title: m.title.trim() || m.cat, amount: n,
    donor: m.type === 'in' ? (m.donor.trim() || 'Hamba Allah') : '',
    method: m.met,
    proof_url: m.proof_url || '',
    void: false
  });
  store.lastUpdated = Date.now();
  saveStore();
  m.open = false;
  showToast(m.type === 'in' ? 'Pemasukan berhasil dicatat' : 'Pengeluaran berhasil dicatat');
}

// Export Maklumat Jum'at (Ops / Bangun / Master) OR Laporan Keuangan Majelis Taklim
function refreshExportText() {
  const em = exportModal.value;
  if (em.kind === 'taklim') {
    em.text = buildTaklimReportText(em.month, em.signer);
  } else {
    em.text = buildMaklumatText(em.fund, em.weekOffset, em.signer);
  }
}

function openExport() {
  const isTaklim = activeFund.value === 'taklim';
  const f = isAll.value ? 'ops' : activeFund.value;
  const signer = isTaklim ? store.taklimTreasurerName : (f === 'bangun' ? 'H. Hendra Wijaya' : store.treasurerName);
  exportModal.value = {
    open: true,
    kind: isTaklim ? 'taklim' : 'maklumat',
    fund: f,
    weekOffset: dashPeriod.value === 'weekly' ? weekOffset.value : 0,
    month: dashPeriod.value === 'monthly' ? dashMonth.value : `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`,
    signer,
    text: ''
  };
  refreshExportText();
}

function copyExport() {
  const txt = exportModal.value.text;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).catch(() => {});
  showToast(exportModal.value.kind === 'taklim' ? 'Laporan Keuangan disalin' : 'Maklumat Jum’at disalin, siap tempel ke WhatsApp');
}

function openWaExport() {
  window.open(`https://wa.me/?text=${encodeURIComponent(exportModal.value.text)}`, '_blank', 'noopener');
}

function confirmRejectTransfer(pt) {
  askConfirm({
    title: 'Tolak Konfirmasi Transfer?',
    itemLabel: `${pt.donor_name} · ${rp(pt.amount)} (${FUND_SHORT[pt.fund]})`,
    message: 'Konfirmasi transfer yang ditolak tidak akan dicatat masuk ke buku kas masjid.',
    confirmLabel: 'Ya, Tolak',
    onConfirm: () => rejectPendingTransfer(pt.id)
  });
}
</script>

<template>
  <div>
    <!-- Scoped Balance Card -->
    <section class="bank-card" :class="{ 'is-taklim': activeFund === 'taklim' }" style="margin-top:0">
      <div class="bank-card-top">
        <span class="bank-card-label">{{ isAll ? 'Total saldo seluruh kas' : `Saldo ${FUND[activeFund]} sekarang` }}</span>
        <span class="bank-card-badge">{{ isAll ? '3 Kas Aktif' : FUND_SHORT[activeFund] }}</span>
      </div>
      <p class="bank-balance">{{ rp(displayBal) }}</p>
      <p class="bank-updated"><span v-html="ic('clock')" />Diperbarui {{ fmtUpdated(store.lastUpdated) }}</p>

      <div v-if="activeFund === 'bangun'" class="bank-progress">
        <div class="bank-progress-track"><span class="bank-progress-fill" :style="{ width: buildPct + '%' }" /></div>
        <div class="bank-progress-meta"><span>{{ buildPct }}% tercapai</span><span>Target {{ rp(TARGET) }}</span></div>
      </div>

      <div v-if="isAll" class="bank-metrics" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">
        <div class="bank-metric" style="padding:8px">
          <div class="bank-metric-head">Operasional</div>
          <div class="bank-metric-val" style="font-size:12px">{{ rpCompact(opsBal) }}</div>
        </div>
        <div class="bank-metric" style="padding:8px">
          <div class="bank-metric-head">Pembangunan</div>
          <div class="bank-metric-val" style="font-size:12px">{{ rpCompact(bangunBal) }}</div>
        </div>
        <div class="bank-metric" style="padding:8px">
          <div class="bank-metric-head">MT</div>
          <div class="bank-metric-val" style="font-size:12px">{{ rpCompact(taklimBal) }}</div>
        </div>
      </div>
      <div v-else class="bank-metrics">
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-in" />Masuk 30 hr</div>
          <div class="bank-metric-val">+{{ rp(sum30(activeFund, 'in')) }}</div>
        </div>
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-out" />Keluar 30 hr</div>
          <div class="bank-metric-val">−{{ rp(sum30(activeFund, 'out')) }}</div>
        </div>
      </div>
    </section>

    <!-- Primary Actions -->
    <div class="action-pair">
      <button type="button" class="btn btn-primary" @click="openTx('in')">
        <span v-html="ic('arrow-down-left')" />Pemasukan
      </button>
      <button type="button" class="btn btn-out" @click="openTx('out')">
        <span v-html="ic('arrow-up-right')" />Pengeluaran
      </button>
    </div>

    <button
      type="button"
      class="btn btn-export"
      :class="{ 'is-ibu': activeFund === 'taklim' }"
      @click="openExport"
    >
      <span v-html="ic(activeFund === 'taklim' ? 'file-text' : 'share')" />
      {{ activeFund === 'taklim' ? 'Laporan Keuangan Majelis Taklim' : 'Export Maklumat Jum’at (WhatsApp)' }}
    </button>

    <!-- Antrean Verifikasi Transfer Masuk (Lengkap dengan Foto Bukti / Status WA) -->
    <template v-if="pendingTransfers.length">
      <div class="sec-head">
        <h2>Verifikasi transfer masuk</h2>
        <span class="hc-badge is-st-progress">{{ pendingTransfers.length }} menunggu</span>
      </div>
      <div class="kabar-stack" style="margin-top:8px">
        <article v-for="pt in pendingTransfers" :key="pt.id" class="verify-card">
          <div class="verify-top">
            <div>
              <span class="hc-badge is-loc-pill">{{ FUND_SHORT[pt.fund] }} · {{ pt.method }}</span>
              <p class="verify-amt c-in">+{{ rp(pt.amount) }}</p>
              <b class="verify-donor">{{ pt.donor_name }}</b>
              <p class="verify-note">{{ pt.note }} · {{ fmt(pt.created_at, { day: 'numeric', month: 'short' }) }}</p>
            </div>
            <button
              v-if="pt.proof_url"
              type="button"
              class="verify-thumb"
              aria-label="Perbesar bukti transfer"
              @click="zoomProofUrl = pt.proof_url"
            >
              <img :src="pt.proof_url" alt="Bukti transfer">
              <span>Lihat bukti</span>
            </button>
            <div v-else class="verify-wa-pill">
              <span v-html="ic('message-circle')" />
              <span>Bukti via WA</span>
            </div>
          </div>

          <div class="action-pair" style="margin-top:12px;grid-template-columns:1.55fr 1fr">
            <button type="button" class="btn btn-primary" style="min-height:44px;padding:0 12px;font-size:13.5px" @click="verifyPendingTransfer(pt.id)">
              <span v-html="ic('check')" />Terima & Masuk Kas
            </button>
            <button type="button" class="btn btn-danger-ghost" style="min-height:44px;padding:0 12px;font-size:13.5px" @click="confirmRejectTransfer(pt)">
              Tolak
            </button>
          </div>
        </article>
      </div>
    </template>

    <!-- Period Controls -->
    <div style="margin-top:16px">
      <div class="pill-tabs is-3" role="group">
        <button type="button" :aria-pressed="dashPeriod === 'weekly'" @click="setPeriod('weekly')">Pekanan</button>
        <button type="button" :aria-pressed="dashPeriod === 'monthly'" @click="setPeriod('monthly')">Bulanan</button>
        <button type="button" :aria-pressed="dashPeriod === 'yearly'" @click="setPeriod('yearly')">Tahunan</button>
      </div>
    </div>

    <div class="period-bar" style="margin-top:10px">
      <span class="page-sub" style="margin-top:0;font-weight:600;color:var(--ink-2)">{{ metrics.periodLabel }}</span>
      <div class="period-nav">
        <button type="button" @click="stepPeriod(-1)" v-html="ic('chevron-left')" />
        <span>{{ metrics.navLabel }}</span>
        <button type="button" :disabled="!canNext" @click="stepPeriod(1)" v-html="ic('chevron-right')" />
      </div>
    </div>

    <!-- Clean 2-Card Pemasukan & Pengeluaran Summary -->
    <section class="flow-summary">
      <div class="flow-box is-in">
        <div class="flow-box-label"><span class="dot-in" style="background:var(--primary)" />Pemasukan</div>
        <div class="flow-box-val c-in">+{{ rp(metrics.curIn) }}</div>
        <div class="flow-box-sub">{{ metrics.inCount }} transaksi masuk</div>
      </div>
      <div class="flow-box is-out">
        <div class="flow-box-label"><span class="dot-out" style="background:var(--out)" />Pengeluaran</div>
        <div class="flow-box-val c-out">−{{ rp(metrics.curOut) }}</div>
        <div class="flow-box-sub">{{ metrics.outCount }} transaksi keluar</div>
      </div>
    </section>

    <!-- Grouped Comparison Bar Chart -->
    <section class="chart-card">
      <div class="chart-head">
        <div>
          <h2 class="chart-title">Perbandingan kas</h2>
          <p class="chart-sub">
            {{ dashPeriod === 'weekly' ? '4 pekan terakhir (per Jum\'at) · ketuk batang' : (dashPeriod === 'monthly' ? '6 bulan terakhir · ketuk batang' : `Per kuartal ${dashYear} · ketuk batang`) }}
          </p>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><i class="legend-dot in" />Masuk</span>
          <span class="legend-item"><i class="legend-dot out" />Keluar</span>
        </div>
      </div>
      <div class="chart-area">
        <div
          v-for="(s, idx) in metrics.series"
          :key="s.key"
          class="bar-col"
          :class="{ 'is-active': idx === metrics.activeIdx }"
          @click="chartFocusIdx = idx"
        >
          <div class="bar-pair">
            <span class="bar-stick in" :style="{ height: (s.inVal ? Math.max(4, Math.round((s.inVal / metrics.maxBar) * 100)) : 2) + '%' }" />
            <span class="bar-stick out" :style="{ height: (s.outVal ? Math.max(4, Math.round((s.outVal / metrics.maxBar) * 100)) : 2) + '%' }" />
          </div>
        </div>
      </div>
      <div class="chart-labels">
        <button
          v-for="(s, idx) in metrics.series"
          :key="s.key"
          type="button"
          :class="{ 'is-active': idx === metrics.activeIdx }"
          @click="chartFocusIdx = idx"
        >
          {{ s.label }}
        </button>
      </div>
      <div v-if="metrics.focus" class="chart-focus-readout">
        <b>{{ metrics.focus.fullLabel }}</b>
        <div class="chart-focus-nums">
          <span class="c-in">+{{ rpCompact(metrics.focus.inVal) }}</span>
          <span class="c-out">−{{ rpCompact(metrics.focus.outVal) }}</span>
        </div>
      </div>
    </section>

    <!-- Transaction History + Month/Year Jump -->
    <div class="sec-head">
      <h2>Riwayat transaksi</h2>
      <button type="button" class="jump-pill" :class="{ 'is-filtered': jump.mode === 'month' || jump.mode === 'year' }" @click="jumpOpen = true">
        <span v-html="ic('calendar-days')" />
        <span>{{ jumpLabel }}</span>
        <span v-html="ic('chevrons-up-down')" />
      </button>
    </div>

    <div class="pill-tabs is-3" role="group">
      <button type="button" :aria-pressed="histType === 'all'" @click="histType = 'all'">Semua</button>
      <button type="button" :aria-pressed="histType === 'infaq'" @click="histType = 'infaq'">Infaq masuk</button>
      <button type="button" :aria-pressed="histType === 'out'" @click="histType = 'out'">Pengeluaran</button>
    </div>

    <div v-if="allowFundSwitch" class="chips" role="group">
      <button type="button" :aria-pressed="histFund === 'all'" @click="histFund = 'all'">Semua kas</button>
      <button type="button" :aria-pressed="histFund === 'ops'" @click="histFund = 'ops'">Operasional</button>
      <button type="button" :aria-pressed="histFund === 'bangun'" @click="histFund = 'bangun'">Pembangunan</button>
      <button type="button" :aria-pressed="histFund === 'taklim'" @click="histFund = 'taklim'">Majelis Taklim</button>
    </div>

    <div class="list-card" style="margin-top:12px">
      <button
        v-for="t in history"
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
          <span v-if="allowFundSwitch" class="tx-fund-tag">{{ FUND_SHORT[t.fund] }}</span>
        </span>
      </button>
      <p v-if="!history.length" class="empty-state">Belum ada transaksi pada periode ini</p>
    </div>

    <!-- Bottom Sheet: Catat Transaksi -->
    <Teleport to=".app">
    <div class="scrim" :class="{ 'is-open': txModal.open }" :aria-hidden="!txModal.open" @click.self="txModal.open = false">
      <div v-if="txModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ txModal.type === 'in' ? 'Catat pemasukan / infaq' : 'Catat pengeluaran' }}</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="txModal.open = false" v-html="ic('x')" />
        </div>

        <form novalidate @submit.prevent="submitTx">
          <div class="field" style="margin-top:0">
            <label for="amount">Nominal<span class="req-star" aria-hidden="true">*</span></label>
            <div class="amount-wrap">
              <span class="amount-prefix">Rp</span>
              <input
                id="amount"
                type="text"
                inputmode="numeric"
                :class="txModal.type === 'in' ? 'in' : 'out is-out'"
                :value="txModal.amount"
                placeholder="0"
                @input="onAmountInput"
              >
            </div>
            <div class="presets">
              <button v-for="v in [50000, 100000, 500000, 1000000]" :key="v" type="button" @click="txModal.amount = v.toLocaleString('id-ID')">
                {{ v >= 1000000 ? '1 jt' : (v / 1000) + ' rb' }}
              </button>
            </div>
          </div>

          <div v-if="allowFundSwitch" class="field">
            <label>Jenis kas</label>
            <div class="apple-segment is-3-kas-seg" role="group">
              <button type="button" :aria-pressed="txModal.fund === 'ops'" @click="txModal.fund = 'ops'">Operasional</button>
              <button type="button" :aria-pressed="txModal.fund === 'bangun'" @click="txModal.fund = 'bangun'">Pembangunan</button>
              <button type="button" data-seg-val="ibu" :aria-pressed="txModal.fund === 'taklim'" @click="txModal.fund = 'taklim'">MT</button>
            </div>
          </div>

          <div class="field">
            <label>Kategori<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-option-grid">
              <button
                v-for="c in CAT[txModal.type]"
                :key="c"
                type="button"
                class="apple-option-chip"
                :class="{ 'is-out': txModal.type === 'out' }"
                :aria-pressed="txModal.cat === c"
                @click="txModal.cat = c"
              >
                {{ c }}
              </button>
            </div>
          </div>

          <div class="field">
            <label>Metode pembayaran</label>
            <div class="apple-segment">
              <button v-for="m in ['Tunai', 'Transfer', 'QRIS']" :key="m" type="button" :aria-pressed="txModal.met === m" @click="txModal.met = m">{{ m }}</button>
            </div>
          </div>

          <div class="field">
            <label for="f-ttl">Keterangan</label>
            <input id="f-ttl" v-model="txModal.title" type="text" maxlength="60" placeholder="Keterangan singkat transaksi">
          </div>

          <div v-if="txModal.type === 'in'" class="field">
            <label for="f-donor">Nama donatur (opsional)</label>
            <input id="f-donor" v-model="txModal.donor" type="text" maxlength="40" placeholder="Hamba Allah">
          </div>

          <AppleDateInput id="tx-dt" v-model="txModal.date" label="Tanggal transaksi (ketik HH/BB/TTTT atau kalender)" :max="day(0)" :required="true" />

          <div class="field">
            <label>Foto bukti transfer / nota / struk (opsional)</label>
            <label class="camera-upload-box">
              <input type="file" accept="image/*" hidden @change="onTxProofChange">
              <span v-html="ic('upload')" />
              <span>{{ txModal.compressing ? 'Memproses gambar...' : (txModal.proof_url ? 'Ganti foto bukti' : 'Upload Foto Bukti / Nota') }}</span>
            </label>
            <div v-if="txModal.proof_url" class="compressed-preview">
              <img :src="txModal.proof_url" alt="Pratinjau bukti transaksi">
              <div class="compressed-meta">
                <span>{{ txModal.proofMeta }}</span>
                <button type="button" class="text-link" @click="txModal.proof_url = ''; txModal.proofMeta = ''">Hapus</button>
              </div>
            </div>
          </div>

          <p class="err-msg" role="alert">{{ txModal.err }}</p>
          <button type="submit" class="btn" :class="txModal.type === 'in' ? 'btn-primary' : 'btn-out'" :disabled="txModal.compressing">
            Simpan {{ txModal.type === 'in' ? 'pemasukan' : 'pengeluaran' }}
          </button>
        </form>
      </div>
    </div>

    <!-- Bottom Sheet: Export Maklumat Jum'at OR Laporan Keuangan Majelis Taklim -->
    <div class="scrim" :class="{ 'is-open': exportModal.open }" :aria-hidden="!exportModal.open" @click.self="exportModal.open = false">
      <div v-if="exportModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ exportModal.kind === 'taklim' ? 'Laporan Keuangan Majelis Taklim' : 'Export Maklumat Jum’at' }}</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="exportModal.open = false" v-html="ic('x')" />
        </div>

        <div v-if="exportModal.kind === 'maklumat' && allowFundSwitch" class="field" style="margin-top:0">
          <label>Pilih kas maklumat</label>
          <div class="apple-segment">
            <button type="button" :aria-pressed="exportModal.fund === 'ops'" @click="exportModal.fund = 'ops'; refreshExportText()">Operasional</button>
            <button type="button" :aria-pressed="exportModal.fund === 'bangun'" @click="exportModal.fund = 'bangun'; refreshExportText()">Pembangunan</button>
          </div>
        </div>

        <div class="export-meta-bar">
          <div v-if="exportModal.kind === 'taklim'">
            <b>{{ getMonthLabel(exportModal.month, false) }}</b>
            <div style="font-size:11px;color:var(--muted)">Kas Majelis Taklim Ibu-ibu</div>
          </div>
          <div v-else>
            <b>Jum’at, {{ fmt(getCycleFriday(new Date(), exportModal.weekOffset), { day: 'numeric', month: 'short', year: 'numeric' }) }}</b>
            <div style="font-size:11px;color:var(--muted)">
              {{ FUND_SHORT[exportModal.fund] }}
            </div>
          </div>
          <div class="period-nav">
            <button
              type="button"
              @click="exportModal.kind === 'taklim' ? (exportModal.month = shiftYm(exportModal.month, -1)) : (exportModal.weekOffset--); refreshExportText()"
              v-html="ic('chevron-left')"
            />
            <button
              type="button"
              :disabled="exportModal.kind === 'taklim' ? exportModal.month >= `${now.getFullYear()}-${pad2(now.getMonth() + 1)}` : exportModal.weekOffset >= 0"
              @click="exportModal.kind === 'taklim' ? (exportModal.month = shiftYm(exportModal.month, 1)) : (exportModal.weekOffset = Math.min(0, exportModal.weekOffset + 1)); refreshExportText()"
              v-html="ic('chevron-right')"
            />
          </div>
        </div>

        <div class="field">
          <label>Nama Bendahara</label>
          <input v-model="exportModal.signer" type="text" maxlength="44" @input="refreshExportText">
        </div>

        <div class="field">
          <label>Pratinjau teks WhatsApp (bisa diedit)</label>
          <textarea v-model="exportModal.text" class="wa-preview" spellcheck="false" />
        </div>

        <div class="action-pair" style="margin-top:14px">
          <button type="button" class="btn btn-primary" @click="copyExport">
            <span v-html="ic('copy')" />{{ exportModal.kind === 'taklim' ? 'Salin Laporan' : 'Salin Teks' }}
          </button>
          <button type="button" class="btn btn-ghost" @click="openWaExport">
            <span v-html="ic('share')" />WhatsApp
          </button>
        </div>
      </div>
    </div>

    <MonthYearJumpSheet
      :open="jumpOpen"
      :mode="jump.mode"
      :month="jump.month"
      :year="jump.year"
      reset-label="Ikuti periode grafik aktif"
      @close="jumpOpen = false"
      @pick-month="onPickMonth"
      @pick-year="onPickYear"
      @reset="jump.mode = 'period'; jumpOpen = false"
    />
    <TxDetailSheet :tx="selectedTx" :can-void="true" @close="selectedTx = null" />

    <!-- Zoom Preview Bukti Transfer -->
    <div class="scrim" :class="{ 'is-open': !!zoomProofUrl }" :aria-hidden="!zoomProofUrl" @click.self="zoomProofUrl = ''">
      <div v-if="zoomProofUrl" class="sheet" role="dialog" aria-modal="true" aria-label="Bukti Transfer">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Bukti Transfer</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="zoomProofUrl = ''" v-html="ic('x')" />
        </div>
        <img :src="zoomProofUrl" alt="Bukti transfer ukuran penuh" class="proof-full-img">
        <button type="button" class="btn btn-primary touch-cta" style="margin-top:14px" @click="zoomProofUrl = ''">Tutup</button>
      </div>
    </div>
    </Teleport>
  </div>
</template>

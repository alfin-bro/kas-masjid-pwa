<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  store, ui, FUND_HOME, FUND_SHORT, TARGET, DAILY_CHECKS, GRP,
  balance, sum30, sortedTx, upcomingEv, getDailyHadith, getActiveJumatCycle,
  getActiveDisplayName, toggleDailyCheck, toggleSavedEv, openInfaq
} from '../stores/appStore';
import { rp, fmt, fmtUpdated, getPrayers, fmtClock, getHijriDate, day, evRelativeLabel } from '../utils/format';
import { ic } from '../data/icons';
import TxDetailSheet from '../components/TxDetailSheet.vue';
import EventDetailSheet from '../components/EventDetailSheet.vue';

const router = useRouter();
const homeFund = ref('ops');
const homeFlt = ref('all');
const selectedTx = ref(null);
const selectedEv = ref(null);

const prayers = computed(() => getPrayers(store.locMode, store.city, store.gps));
const hijri = computed(() => getHijriDate());
const locLabel = computed(() => (store.locMode === 'auto' && store.gps) ? store.gps.label : store.city);
const curBal = computed(() => balance(homeFund.value));
const in30 = computed(() => sum30(homeFund.value, 'in'));
const out30 = computed(() => sum30(homeFund.value, 'out'));
const buildPct = computed(() => Math.max(0, Math.min(100, Math.round((balance('bangun') / TARGET) * 100))));
const jumatCycle = computed(() => getActiveJumatCycle());

const recentTx = computed(() =>
  sortedTx(store.tx.filter((t) => !t.void && t.fund === homeFund.value && (homeFlt.value === 'all' || t.type === homeFlt.value))).slice(0, 4)
);
const nextEvents = computed(() => upcomingEv().slice(0, 2));
const hadith = computed(() => getDailyHadith());
const todayChecks = computed(() => store.checks[day(0)] || []);
const greetingName = computed(() => getActiveDisplayName());
</script>

<template>
  <div>
    <!-- Minimalist Header -->
    <header class="app-header">
      <div class="brand-lockup">
        <img class="brand-logo" src="/logo-masjid.png" alt="Logo Masjid Babul Jannah">
        <div class="brand-text">
          <p class="greeting">Assalamu’alaikum, <strong>{{ greetingName }}</strong></p>
          <h1 class="mosque-name">Masjid Babul Jannah</h1>
        </div>
      </div>
      <span class="hijri-pill">{{ hijri }}</span>
    </header>

    <!-- Prayer Schedule Dock -->
    <section class="prayer-dock" aria-label="Jadwal sholat">
      <div class="prayer-top">
        <div class="prayer-next-meta">
          <span class="live-dot" aria-hidden="true" />
          <span><strong>{{ prayers.list[prayers.idx][0] }}</strong> · {{ prayers.left }} lagi</span>
        </div>
        <button type="button" class="apple-menu-btn" aria-haspopup="menu" @click="ui.cityPopover = true">
          <span class="gps-ic" v-html="ic(store.locMode === 'auto' ? 'navigation' : 'map-pin')" />
          <span>{{ locLabel }}</span>
          <span v-html="ic('chevrons-up-down')" />
        </button>
      </div>
      <div class="prayer-grid">
        <div
          v-for="([name, mins], idx) in prayers.list"
          :key="name"
          class="prayer-cell"
          :class="{ 'is-next': idx === prayers.idx }"
        >
          <small>{{ name }}</small>
          <b>{{ fmtClock(mins) }}</b>
        </div>
      </div>
    </section>

    <!-- Pill Tab: Kas Operasional | Kas Pembangunan -->
    <div class="pill-tabs" role="group">
      <button
        v-for="(label, key) in FUND_HOME"
        :key="key"
        type="button"
        :aria-pressed="homeFund === key"
        @click="homeFund = key"
      >
        {{ label }}
      </button>
    </div>

    <!-- Bank Treasury Balance Card -->
    <section class="bank-card" aria-label="Ringkasan saldo kas">
      <div class="bank-card-top">
        <span class="bank-card-label">Saldo {{ FUND_SHORT[homeFund] }}</span>
        <span class="bank-card-badge">Buku kas publik</span>
      </div>
      <p class="bank-balance">{{ rp(curBal) }}</p>
      <p class="bank-updated"><span v-html="ic('clock')" />Diperbarui {{ fmtUpdated(store.lastUpdated) }}</p>

      <div v-if="homeFund === 'bangun'" class="bank-progress">
        <div class="bank-progress-track">
          <span class="bank-progress-fill" :style="{ width: buildPct + '%' }" />
        </div>
        <div class="bank-progress-meta">
          <span>{{ buildPct }}% tercapai</span>
          <span>Target {{ rp(TARGET) }}</span>
        </div>
      </div>

      <div class="bank-metrics">
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-in" />Pemasukan 30 hr</div>
          <div class="bank-metric-val">+{{ rp(in30) }}</div>
        </div>
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-out" />Pengeluaran 30 hr</div>
          <div class="bank-metric-val">−{{ rp(out30) }}</div>
        </div>
      </div>

      <button type="button" class="bank-infaq-btn" @click="openInfaq(homeFund)">
        <span v-html="ic('qr-code')" />Salurkan Infaq · QRIS / Bank
      </button>
    </section>

    <!-- Non-Flat Editorial Card: Jumat Berkah (Photo + Warm Brown Gradient) -->
    <button
      v-if="jumatCycle"
      type="button"
      class="jb-featured-card"
      :style="{ backgroundImage: `url(${jumatCycle.distribution_photo_url || '/assets/jumat-berkah.jpg'})` }"
      @click="router.push('/jumat-berkah')"
    >
      <div class="jb-featured-top">
        <span class="jb-featured-badge">
          <span v-html="ic('utensils')" />Jumat Berkah · {{ fmt(jumatCycle.friday_date, { day: 'numeric', month: 'short' }) }}
        </span>
        <span class="jb-featured-pct">{{ jumatCycle.percent }}%</span>
      </div>

      <div class="jb-featured-main">
        <h2>{{ jumatCycle.collected_portions }} / {{ jumatCycle.target_portions }} porsi terkumpul</h2>
        <p>Menu pekan ini: {{ (jumatCycle.menu_items || []).slice(0, 2).join(', ') }}</p>
      </div>

      <div class="jb-featured-track">
        <span class="jb-featured-fill" :style="{ width: jumatCycle.percent + '%' }" />
      </div>

      <div class="jb-featured-foot">
        <span>Sisa kebutuhan {{ jumatCycle.remaining_portions }} porsi</span>
        <span class="jb-featured-cta">Lihat detail & berbagi <span v-html="ic('chevron-right')" /></span>
      </div>
    </button>

    <!-- Akses Cepat Mutiara Hati & Profil DKM -->
    <button type="button" class="home-quick-btn" style="width:100%;margin-top:10px;justify-content:space-between;padding:10px 14px" @click="router.push('/masjid')">
      <span style="display:inline-flex;align-items:center;gap:8px">
        <span v-html="ic('book-open')" />
        <span>Mutiara Hati & Susunan DKM</span>
      </span>
      <span v-html="ic('chevron-right')" />
    </button>

    <!-- Catatan Transaksi -->
    <div class="sec-head">
      <h2>Catatan transaksi</h2>
      <button type="button" class="text-link" @click="router.push('/kas')">Lihat semua</button>
    </div>
    <div class="chips" role="group">
      <button type="button" :aria-pressed="homeFlt === 'all'" @click="homeFlt = 'all'">Semua</button>
      <button type="button" :aria-pressed="homeFlt === 'in'" @click="homeFlt = 'in'">Pemasukan</button>
      <button type="button" :aria-pressed="homeFlt === 'out'" @click="homeFlt = 'out'">Pengeluaran</button>
    </div>

    <div class="list-card" style="margin-top:10px">
      <button
        v-for="t in recentTx"
        :key="t.id"
        type="button"
        class="tx-row"
        @click="selectedTx = t"
      >
        <span class="tx-icon" :class="t.type" v-html="ic(t.type === 'in' ? 'arrow-down-left' : 'arrow-up-right')" />
        <span class="tx-info">
          <span class="tx-title">{{ t.title }}</span>
          <span class="tx-meta">{{ fmt(t.date, { day: 'numeric', month: 'short' }) }} · {{ t.type === 'in' && t.donor ? t.donor : t.cat }}</span>
        </span>
        <span class="tx-right">
          <span class="tx-amt" :class="t.type">{{ t.type === 'in' ? '+' : '−' }}{{ rp(t.amount) }}</span>
        </span>
      </button>
      <p v-if="!recentTx.length" class="empty-state">Belum ada transaksi pada filter ini</p>
    </div>

    <!-- Daily Hadith -->
    <section class="hadith-card" aria-label="Hadits pilihan hari ini">
      <div class="hadith-top">
        <span class="hadith-label"><span v-html="ic('book-open')" />Hadits pilihan hari ini</span>
        <span class="badge">Auto harian</span>
      </div>
      <p class="hadith-quote">“{{ hadith.text }}”</p>
      <p class="hadith-src">{{ hadith.source }}</p>
    </section>

    <!-- Daily Ibadah Checklist -->
    <div class="sec-head">
      <h2>Ceklis ibadah harian</h2>
    </div>
    <section class="checklist-card">
      <div class="checklist-head">
        <b>Amalan hari ini</b>
        <span class="checklist-count">{{ todayChecks.length }}/{{ DAILY_CHECKS.length }} selesai</span>
      </div>
      <div class="checklist-grid">
        <button
          v-for="item in DAILY_CHECKS"
          :key="item.id"
          type="button"
          class="check-pill"
          :aria-pressed="todayChecks.includes(item.id)"
          @click="toggleDailyCheck(item.id)"
        >
          <span class="check-box" v-html="ic('check')" />
          <span>{{ item.label }}</span>
        </button>
      </div>
    </section>

    <!-- Upcoming Kajian & Kegiatan -->
    <div class="sec-head">
      <h2>Kajian & kegiatan</h2>
      <button type="button" class="text-link" @click="router.push('/kegiatan')">Semua agenda</button>
    </div>
    <div class="list-card">
      <article
        v-for="e in nextEvents"
        :key="e.id"
        class="ev-item is-tappable"
        @click="selectedEv = e"
      >
        <div class="ev-poster-thumb">
          <img v-if="e.poster" :src="e.poster" :alt="e.title">
          <div v-else class="poster-placeholder" :class="e.group === 'ibu' ? 'is-ibu' : (e.group === 'umum' ? 'is-umum' : '')">
            <span v-html="ic('image')" /><small>Poster<br>4:5</small>
          </div>
        </div>
        <div class="ev-body">
          <div class="ev-row-top">
            <div class="ev-badges">
              <span class="badge">{{ e.kind }}</span>
              <span class="badge" :class="e.group === 'ibu' ? 'is-ibu' : (e.group === 'umum' ? 'is-umum' : 'is-bapak')">{{ GRP[e.group] }}</span>
              <span class="badge is-soon-live">{{ evRelativeLabel(e.date) }}</span>
            </div>
            <button
              type="button"
              class="ev-save-btn"
              :class="{ 'is-ibu': e.group === 'ibu' }"
              :aria-pressed="store.savedEv.includes(e.id)"
              @click.stop="toggleSavedEv(e.id)"
              v-html="ic(store.savedEv.includes(e.id) ? 'bookmark-fill' : 'bookmark')"
            />
          </div>
          <h3 class="ev-title">{{ e.title }}</h3>
          <p class="ev-speaker">{{ e.speaker }}</p>
          <div class="ev-meta">
            <span><span v-html="ic('calendar-days')" />{{ fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short' }) }}</span>
            <span><span v-html="ic('clock')" />{{ e.time }}</span>
          </div>
        </div>
      </article>
    </div>

    <TxDetailSheet :tx="selectedTx" @close="selectedTx = null" />
    <EventDetailSheet :ev="selectedEv" @close="selectedEv = null" />
  </div>
</template>

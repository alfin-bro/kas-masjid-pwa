<script setup>
import { ref, computed } from 'vue';
import { store, balance, sum30, sortedTx, upcomingEv, toggleLikePortal, openInfaq, showToast } from '../stores/appStore';
import { rp, fmt, fmtUpdated, getHijriDate, evRelativeLabel } from '../utils/format';
import { ic } from '../data/icons';
import TxDetailSheet from '../components/TxDetailSheet.vue';
import EventDetailSheet from '../components/EventDetailSheet.vue';

const selectedTx = ref(null);
const selectedEv = ref(null);

const hijri = computed(() => getHijriDate());
const taklimBal = computed(() => balance('taklim'));
const in30 = computed(() => sum30('taklim', 'in'));
const out30 = computed(() => sum30('taklim', 'out'));
const recentTaklimTx = computed(() => sortedTx(store.tx.filter((t) => !t.void && t.fund === 'taklim')).slice(0, 5));
const ibuEvents = computed(() => upcomingEv().filter((e) => e.group === 'ibu'));
const liked = computed(() => store.likedPortals.includes('majelis-taklim'));
const likeCount = computed(() => 45 + (liked.value ? 1 : 0));

function sharePortal() {
  const url = `${location.origin}/majelis-taklim`;
  const msg = `*Majelis Taklim Ibu-ibu Masjid Babul Jannah*\nJadwal kajian, tahsin, dan transparansi kas Majelis Taklim:\n${url}`;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Tautan Majelis Taklim disalin');
}
</script>

<template>
  <div>
    <!-- Standalone Mini-App Header -->
    <header class="app-header">
      <div class="brand-lockup">
        <img class="brand-logo" src="/logo-masjid.png" alt="Logo Masjid Babul Jannah">
        <div class="brand-text">
          <p class="greeting" style="color:var(--ibu-ink)">Masjid Babul Jannah</p>
          <h1 class="mosque-name">Majelis Taklim</h1>
        </div>
      </div>
      <span class="hijri-pill">{{ hijri }}</span>
    </header>

    <section class="masjid-hero-card">
      <img src="/assets/kajian-ibu.jpg" alt="Majelis Taklim Ibu-ibu Masjid Babul Jannah">
      <div class="masjid-hero-scrim" style="background:linear-gradient(180deg,rgba(92,18,52,0.12) 25%,rgba(66,11,36,0.9) 100%)">
        <h1>Majelis Taklim Ibu-ibu</h1>
        <p>Kajian rutin, tahsin Al-Qur’an & ukhuwah muslimah Babul Jannah</p>
      </div>
    </section>

    <section class="bank-card is-taklim" style="margin-top:14px">
      <div class="bank-card-top">
        <span class="bank-card-label">Saldo Kas Majelis Taklim</span>
        <span class="bank-card-badge">Buku kas terbuka</span>
      </div>
      <p class="bank-balance">{{ rp(taklimBal) }}</p>
      <p class="bank-updated"><span v-html="ic('clock')" />Diperbarui {{ fmtUpdated(store.lastUpdated) }}</p>
      <div class="bank-metrics">
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-in" />Masuk 30 hr</div>
          <div class="bank-metric-val">+{{ rp(in30) }}</div>
        </div>
        <div class="bank-metric">
          <div class="bank-metric-head"><span class="dot-out" />Keluar 30 hr</div>
          <div class="bank-metric-val">−{{ rp(out30) }}</div>
        </div>
      </div>
      <button type="button" class="bank-infaq-btn" style="color:var(--ibu-ink)" @click="openInfaq('taklim')">
        <span v-html="ic('qr-code')" />Infaq Majelis Taklim · QRIS / Bank
      </button>
    </section>

    <div class="sec-head">
      <h2>Agenda Ibu-ibu terdekat</h2>
      <span class="page-sub" style="margin-top:0">{{ ibuEvents.length }} agenda</span>
    </div>
    <div class="list-card">
      <article v-for="e in ibuEvents" :key="e.id" class="ev-item is-tappable" @click="selectedEv = e">
        <div class="ev-poster-thumb">
          <img v-if="e.poster" :src="e.poster" :alt="e.title">
          <div v-else class="poster-placeholder is-ibu"><span v-html="ic('image')" /><small>Poster<br>4:5</small></div>
        </div>
        <div class="ev-body">
          <div class="ev-badges">
            <span class="badge">{{ e.kind }}</span>
            <span class="badge is-ibu">{{ evRelativeLabel(e.date) }}</span>
          </div>
          <h3 class="ev-title">{{ e.title }}</h3>
          <p class="ev-speaker">{{ e.speaker }}</p>
          <div class="ev-meta">
            <span><span v-html="ic('calendar-days')" />{{ fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short' }) }}</span>
            <span><span v-html="ic('clock')" />{{ e.time }}</span>
          </div>
        </div>
      </article>
      <p v-if="!ibuEvents.length" class="empty-state">Belum ada jadwal Majelis Taklim terdekat</p>
    </div>

    <div class="sec-head">
      <h2>Mutasi kas Majelis Taklim</h2>
    </div>
    <div class="list-card">
      <button
        v-for="t in recentTaklimTx"
        :key="t.id"
        type="button"
        class="tx-row"
        @click="selectedTx = t"
      >
        <span class="tx-icon" :class="t.type" v-html="ic(t.type === 'in' ? 'arrow-down-left' : 'arrow-up-right')" />
        <span class="tx-info">
          <span class="tx-title">{{ t.title }}</span>
          <span class="tx-meta">{{ fmt(t.date, { day: 'numeric', month: 'short' }) }} · {{ t.cat }}</span>
        </span>
        <span class="tx-right">
          <span class="tx-amt" :class="t.type">{{ t.type === 'in' ? '+' : '−' }}{{ rp(t.amount) }}</span>
        </span>
      </button>
      <p v-if="!recentTaklimTx.length" class="empty-state">Belum ada catatan transaksi</p>
    </div>

    <div class="engage-bar">
      <button type="button" class="like-btn" :aria-pressed="liked" @click="toggleLikePortal('majelis-taklim')">
        <span v-html="ic(liked ? 'heart-fill' : 'heart')" />
        <span>{{ liked ? 'Disukai' : 'Suka' }} · {{ likeCount }}</span>
      </button>
      <button type="button" class="ev-save-btn" style="width:42px;height:42px" aria-label="Bagikan" @click="sharePortal" v-html="ic('share')" />
    </div>

    <footer class="standalone-footer">
      Majelis Taklim Ibu-ibu · Masjid Babul Jannah<br>Mustika Park Place, Setu - Bekasi
    </footer>

    <TxDetailSheet :tx="selectedTx" @close="selectedTx = null" />
    <EventDetailSheet :ev="selectedEv" @close="selectedEv = null" />
  </div>
</template>

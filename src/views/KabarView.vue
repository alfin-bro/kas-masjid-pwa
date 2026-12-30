<script setup>
import { ref, computed, onMounted } from 'vue';
import {
  store, ANNOUNCEMENT_CATS, QUICK_PRAYERS,
  hasAmined, aminAnnouncement, addQuickPrayer, submitAnnouncement, isMyPendingAnnouncement
} from '../stores/appStore';
import { fmt } from '../utils/format';
import { ic } from '../data/icons';

const catFilter = ref('all');
const loadState = ref('loading'); // 'loading' | 'ready' | 'error'
const openDoaId = ref(null);
const showPending = ref(false);

const formModal = ref({
  open: false,
  category: 'sakit',
  title: '',
  description: '',
  err: ''
});

function loadFeed(simulateError = false) {
  loadState.value = 'loading';
  setTimeout(() => {
    try {
      if (simulateError || !Array.isArray(store.announcements)) {
        throw new Error('Gagal memuat papan kabar warga.');
      }
      loadState.value = 'ready';
    } catch {
      loadState.value = 'error';
    }
  }, 220);
}

onMounted(() => loadFeed());

const approvedList = computed(() =>
  store.announcements
    .filter((a) => a.status === 'approved' && (catFilter.value === 'all' || a.category === catFilter.value))
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
);

// Pending kabar HANYA tampil ke jamaah yang mengirimnya sendiri (bukan jamaah lain)
const myPendingList = computed(() =>
  store.announcements
    .filter((a) => isMyPendingAnnouncement(a))
    .sort((a, b) => b.id - a.id)
);

function toggleDoaPanel(id) {
  openDoaId.value = openDoaId.value === id ? null : id;
}

function sendQuickDoa(id, text) {
  addQuickPrayer(id, text);
}

function openCreateModal() {
  formModal.value = {
    open: true,
    category: 'sakit',
    title: '',
    description: '',
    err: ''
  };
}

function handleSubmitKabar() {
  const m = formModal.value;
  if (!m.title.trim() || m.title.trim().length < 6) {
    m.err = 'Judul kabar minimal 6 karakter.';
    return;
  }
  if (!m.description.trim() || m.description.trim().length < 12) {
    m.err = 'Tulis keterangan kabar secara singkat dan jelas.';
    return;
  }
  submitAnnouncement({
    category: m.category,
    title: m.title,
    description: m.description
  });
  m.open = false;
  showPending.value = true;
}
</script>

<template>
  <div class="feature-screen has-sticky-fab">
    <!-- Hero Heading Card Container with Photo -->
    <section
      class="feature-hero-card is-kabar"
      style="background-image:url('/assets/kajian-ibu.jpg')"
      aria-label="Tentang Kabar Warga & Titip Doa"
    >
      <div class="feature-hero-top">
        <span class="feature-hero-tag">Papan Informasi Jamaah</span>
        <button type="button" class="hero-refresh-btn" aria-label="Muat ulang kabar" @click="loadFeed()">
          <span v-html="ic('refresh')" />
        </button>
      </div>
      <h1>Kabar Warga & Titip Doa</h1>
      <p>Kabar sakit, duka, dan kegiatan sosial warga terverifikasi DKM agar tidak tenggelam di grup WA. Semua jamaah bisa membaca, mendoakan, dan mengirim kabar.</p>
    </section>

    <!-- Category Filter -->
    <div class="chips chips-lg" role="group" aria-label="Filter kategori kabar">
      <button type="button" :aria-pressed="catFilter === 'all'" @click="catFilter = 'all'">Semua</button>
      <button
        v-for="(meta, key) in ANNOUNCEMENT_CATS"
        :key="key"
        type="button"
        :aria-pressed="catFilter === key"
        @click="catFilter = key"
      >
        {{ meta.label }}
      </button>
    </div>

    <!-- Pending Notice (Hanya terlihat oleh pengirim kabar sendiri; jamaah lain tidak melihat) -->
    <section v-if="myPendingList.length" class="pending-notice-card" role="status">
      <button type="button" class="pending-notice-toggle" :aria-expanded="showPending" @click="showPending = !showPending">
        <div>
          <b>Kabar Anda akan direview, mohon sabar</b>
          <span>{{ myPendingList.length }} kiriman Anda sedang ditinjau pengurus DKM sebelum tampil publik</span>
        </div>
        <span class="month-group-chev" :class="{ 'is-open': showPending }" v-html="ic('chevron-down')" />
      </button>
      <div v-if="showPending" class="pending-notice-list">
        <article v-for="p in myPendingList" :key="p.id" class="pending-notice-item">
          <div class="kabar-top">
            <span class="hc-badge" :class="ANNOUNCEMENT_CATS[p.category]?.badgeClass">{{ ANNOUNCEMENT_CATS[p.category]?.label }}</span>
            <span class="hc-badge is-st-progress">Sedang direview</span>
          </div>
          <h3>{{ p.title }}</h3>
          <p>{{ p.description }}</p>
        </article>
      </div>
    </section>

    <!-- Skeleton Loading State -->
    <div v-if="loadState === 'loading'" class="skeleton-stack" aria-busy="true" aria-label="Memuat kabar warga">
      <div v-for="n in 3" :key="n" class="skeleton-card">
        <div class="sk-row">
          <span class="sk-pill" />
          <span class="sk-line is-short" />
        </div>
        <span class="sk-line is-title" />
        <span class="sk-line" />
        <span class="sk-line is-med" />
        <div class="sk-actions">
          <span class="sk-btn" />
          <span class="sk-btn" />
        </div>
      </div>
    </div>

    <!-- Error State -->
    <section v-else-if="loadState === 'error'" class="state-card is-error" role="alert">
      <span class="state-ic" v-html="ic('alert-circle')" />
      <b>Gagal memuat kabar warga</b>
      <p>Periksa koneksi Anda lalu coba muat ulang papan kabar.</p>
      <button type="button" class="btn btn-primary touch-cta" @click="loadFeed()">
        <span v-html="ic('refresh')" />Muat ulang
      </button>
    </section>

    <!-- Empty State -->
    <section v-else-if="!approvedList.length" class="state-card">
      <span class="state-ic" v-html="ic('megaphone')" />
      <b>Belum ada kabar pada kategori ini</b>
      <p>Bagikan informasi duka, warga sakit, atau kegiatan sosial agar jamaah dapat saling mendoakan.</p>
      <button type="button" class="btn btn-primary touch-cta" @click="openCreateModal">
        <span v-html="ic('plus')" />Kirim Kabar
      </button>
    </section>

    <!-- Approved Kabar Feed -->
    <div v-else class="kabar-stack">
      <article v-for="item in approvedList" :key="item.id" class="kabar-card">
        <div class="kabar-top">
          <span class="hc-badge" :class="ANNOUNCEMENT_CATS[item.category]?.badgeClass">
            {{ ANNOUNCEMENT_CATS[item.category]?.label }}
          </span>
          <span class="kabar-date">{{ fmt(item.created_at, { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
        </div>

        <h2 class="kabar-title">{{ item.title }}</h2>
        <p class="kabar-desc">{{ item.description }}</p>

        <!-- Action Bar: Aamiinkan (Optimistic + Anti-spam) & Titip Doa -->
        <div class="kabar-actions">
          <button
            type="button"
            class="amin-btn"
            :class="{ 'is-amined': hasAmined(item.id) }"
            :aria-pressed="hasAmined(item.id)"
            @click="aminAnnouncement(item.id)"
          >
            <span v-html="ic(hasAmined(item.id) ? 'heart-fill' : 'heart')" />
            <span>{{ hasAmined(item.id) ? 'Diaminkan' : 'Aamiinkan' }}</span>
            <b class="amin-count">{{ item.amin_count }}</b>
          </button>

          <button
            type="button"
            class="doa-toggle-btn"
            :aria-expanded="openDoaId === item.id"
            @click="toggleDoaPanel(item.id)"
          >
            <span v-html="ic('message-circle')" />
            <span>Titip Doa ({{ item.prayers?.length || 0 }})</span>
          </button>
        </div>

        <!-- 1-Click Quick Prayers Panel -->
        <div v-if="openDoaId === item.id" class="doa-panel">
          <p class="doa-panel-label">Ketuk 1 kali untuk kirim doa cepat:</p>
          <div class="quick-doa-list">
            <button
              v-for="q in QUICK_PRAYERS"
              :key="q"
              type="button"
              class="quick-doa-btn"
              @click="sendQuickDoa(item.id, q)"
            >
              <span>{{ q }}</span>
              <span class="quick-doa-send">Kirim</span>
            </button>
          </div>

          <div v-if="item.prayers?.length" class="prayer-feed">
            <p class="doa-panel-label" style="margin-top:12px">Doa dari jamaah:</p>
            <div v-for="pr in item.prayers.slice(0, 4)" :key="pr.id" class="prayer-bubble">
              <p>“{{ pr.text }}”</p>
              <span>{{ pr.author }} · {{ fmt(pr.created_at, { day: 'numeric', month: 'short' }) }}</span>
            </div>
          </div>
        </div>
      </article>
    </div>

    <!-- Sticky Thumb-Reachable CTA: Kirim Kabar -->
    <div class="sticky-fab-wrap">
      <button type="button" class="sticky-fab-btn" @click="openCreateModal">
        <span v-html="ic('plus')" />
        <span>Kirim Kabar</span>
      </button>
    </div>

    <!-- Bottom Sheet: Kirim Kabar -->
    <Teleport to=".app">
    <div class="scrim" :class="{ 'is-open': formModal.open }" :aria-hidden="!formModal.open" @click.self="formModal.open = false">
      <div v-if="formModal.open" class="sheet" role="dialog" aria-modal="true" aria-label="Kirim Kabar Warga">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Kirim Kabar Warga</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="formModal.open = false" v-html="ic('x')" />
        </div>

        <form novalidate @submit.prevent="handleSubmitKabar">
          <div class="field" style="margin-top:0">
            <label>Kategori kabar<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-segment seg-tall" role="group">
              <button
                v-for="(meta, key) in ANNOUNCEMENT_CATS"
                :key="key"
                type="button"
                :aria-pressed="formModal.category === key"
                @click="formModal.category = key"
              >
                {{ meta.label.replace('Kabar ', '').replace('Berita ', '').replace('Info ', '') }}
              </button>
            </div>
          </div>

          <div class="field">
            <label for="kabar-title">Judul singkat<span class="req-star" aria-hidden="true">*</span></label>
            <input
              id="kabar-title"
              v-model="formModal.title"
              type="text"
              maxlength="100"
              placeholder="Contoh: Mohon doa kesembuhan Bpk. Ahmad (Blok B2)"
            >
          </div>

          <div class="field">
            <label for="kabar-desc">Keterangan lengkap<span class="req-star" aria-hidden="true">*</span></label>
            <textarea
              id="kabar-desc"
              v-model="formModal.description"
              maxlength="400"
              placeholder="Tuliskan informasi penting, lokasi, atau jadwal yang perlu diketahui warga..."
            />
          </div>

          <p class="form-helper-note">
            Kabar akan masuk dengan status <b>Menunggu Verifikasi DKM</b> terlebih dahulu sebelum tampil di papan publik.
          </p>

          <p class="err-msg" role="alert">{{ formModal.err }}</p>
          <button type="submit" class="btn btn-primary touch-cta">Kirim untuk Verifikasi DKM</button>
        </form>
      </div>
    </div>
    </Teleport>
  </div>
</template>

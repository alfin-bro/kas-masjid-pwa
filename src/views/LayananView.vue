<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  store, FACILITY_LOCATIONS, FACILITY_STATUS,
  submitFacilityReport, showToast
} from '../stores/appStore';
import { fmt } from '../utils/format';
import { compressImageFile } from '../utils/imageCompress';
import { ic } from '../data/icons';

const router = useRouter();
const loadState = ref('loading');
const statusFilter = ref('all');

const reportModal = ref({
  open: false,
  location: 'wudhu',
  photo_url: '',
  photoMeta: '',
  compressing: false,
  note: '',
  err: ''
});

function loadData(simulateError = false) {
  loadState.value = 'loading';
  setTimeout(() => {
    try {
      if (simulateError || !Array.isArray(store.facility_reports)) {
        throw new Error('Gagal memuat daftar laporan fasilitas.');
      }
      loadState.value = 'ready';
    } catch {
      loadState.value = 'error';
    }
  }, 220);
}

onMounted(() => loadData());

const filteredReports = computed(() =>
  store.facility_reports
    .filter((r) => statusFilter.value === 'all' || r.status === statusFilter.value)
    .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
);

function openReportForm() {
  reportModal.value = {
    open: true,
    location: 'wudhu',
    photo_url: '',
    photoMeta: '',
    compressing: false,
    note: '',
    err: ''
  };
}

async function onCameraPhotoChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  reportModal.value.compressing = true;
  reportModal.value.err = '';
  try {
    const result = await compressImageFile(file, 800, 0.78);
    reportModal.value.photo_url = result.dataUrl;
    reportModal.value.photoMeta = `Dikompres otomatis: ${result.width}x${result.height} px (${result.sizeKb} KB)`;
    showToast('Foto siap dikirim');
  } catch (err) {
    reportModal.value.err = err?.message || 'Gagal memproses foto.';
  } finally {
    reportModal.value.compressing = false;
  }
}

function handleSaveReport() {
  const m = reportModal.value;
  if (!m.note.trim() || m.note.trim().length < 6) {
    m.err = 'Jelaskan kerusakan atau kondisi fasilitas minimal 6 karakter.';
    return;
  }
  submitFacilityReport({
    location: m.location,
    photo_url: m.photo_url,
    note: m.note
  });
  m.open = false;
}
</script>

<template>
  <div class="feature-screen screen-push has-sticky-fab">
    <div class="sub-topbar">
      <button type="button" class="back-btn" @click="router.back()">
        <span v-html="ic('chevron-left')" />Kembali
      </button>
      <span class="hc-badge is-loc-pill">Layanan Masjid</span>
    </div>

    <!-- Hero Heading Card Container with Photo -->
    <section
      class="feature-hero-card is-layanan"
      style="background-image:url('/assets/masjid-hero.jpg')"
      aria-label="Tentang Lapor Fasilitas Marbot"
    >
      <div class="feature-hero-top">
        <span class="feature-hero-tag">Layanan Marbot Masjid</span>
        <button type="button" class="hero-refresh-btn" aria-label="Muat ulang laporan fasilitas" @click="loadData()">
          <span v-html="ic('refresh')" />
        </button>
      </div>
      <h1>Lapor Fasilitas Masjid</h1>
      <p>Temukan kran bocor, lampu padam, atau area masjid yang perlu diperbaiki? Foto langsung dari kamera HP dan pantau progres pengerjaannya di sini.</p>
    </section>

    <div class="chips chips-lg" role="group" aria-label="Filter status laporan">
      <button type="button" :aria-pressed="statusFilter === 'all'" @click="statusFilter = 'all'">Semua</button>
      <button
        v-for="(meta, key) in FACILITY_STATUS"
        :key="key"
        type="button"
        :aria-pressed="statusFilter === key"
        @click="statusFilter = key"
      >
        {{ meta.label }}
      </button>
    </div>

    <!-- Skeleton Loading State -->
    <div v-if="loadState === 'loading'" class="skeleton-stack" aria-busy="true" aria-label="Memuat laporan fasilitas">
      <div v-for="n in 3" :key="n" class="skeleton-card">
        <div class="sk-row">
          <span class="sk-pill" />
          <span class="sk-pill" />
        </div>
        <span class="sk-line is-title" />
        <span class="sk-line" />
        <span class="sk-line is-med" />
      </div>
    </div>

    <!-- Error State -->
    <section v-else-if="loadState === 'error'" class="state-card is-error" role="alert">
      <span class="state-ic" v-html="ic('alert-circle')" />
      <b>Gagal memuat laporan fasilitas</b>
      <p>Terjadi kendala saat mengambil daftar laporan marbot.</p>
      <button type="button" class="btn btn-primary touch-cta" @click="loadData()">
        <span v-html="ic('refresh')" />Muat ulang
      </button>
    </section>

    <!-- Empty State -->
    <section v-else-if="!filteredReports.length" class="state-card">
      <span class="state-ic" v-html="ic('wrench')" />
      <b>Belum ada laporan pada status ini</b>
      <p>Jika menemukan kran bocor, lampu padam, atau fasilitas perlu perbaikan, segera laporkan ke Marbot.</p>
      <button type="button" class="btn btn-primary touch-cta" @click="openReportForm">
        <span v-html="ic('camera')" />Buat Laporan
      </button>
    </section>

    <!-- Public Facility Reports List -->
    <div v-else class="kabar-stack">
      <article v-for="rep in filteredReports" :key="rep.id" class="kabar-card">
        <div class="kabar-top">
          <span class="hc-badge is-loc-pill">
            <span v-html="ic('map-pin')" />{{ FACILITY_LOCATIONS[rep.location] || rep.location }}
          </span>
          <span class="hc-badge" :class="FACILITY_STATUS[rep.status]?.badgeClass">
            {{ FACILITY_STATUS[rep.status]?.label || rep.status }}
          </span>
        </div>

        <p class="kabar-desc" style="margin-top:10px">{{ rep.note }}</p>

        <div v-if="rep.photo_url || rep.after_photo_url" class="facility-photos" :class="{ 'is-pair': rep.photo_url && rep.after_photo_url }">
          <figure v-if="rep.photo_url" class="facility-photo-box">
            <img :src="rep.photo_url" :alt="`Foto kondisi ${FACILITY_LOCATIONS[rep.location]}`" loading="lazy">
            <figcaption>{{ rep.after_photo_url ? 'Kondisi Awal' : 'Foto Laporan' }}</figcaption>
          </figure>
          <figure v-if="rep.after_photo_url" class="facility-photo-box">
            <img :src="rep.after_photo_url" :alt="`Foto selesai ${FACILITY_LOCATIONS[rep.location]}`" loading="lazy">
            <figcaption>Sesudah Perbaikan</figcaption>
          </figure>
        </div>

        <p class="kabar-meta-foot">
          Dilaporkan {{ fmt(rep.created_at, { day: 'numeric', month: 'long', year: 'numeric' }) }}
        </p>
      </article>
    </div>

    <!-- Sticky Thumb-Reachable CTA: Buat Laporan -->
    <div class="sticky-fab-wrap">
      <button type="button" class="sticky-fab-btn" @click="openReportForm">
        <span v-html="ic('camera')" />
        <span>Lapor Fasilitas</span>
      </button>
    </div>

    <!-- Bottom Sheet: Form Lapor Fasilitas -->
    <Teleport to=".app">
    <div class="scrim" :class="{ 'is-open': reportModal.open }" :aria-hidden="!reportModal.open" @click.self="reportModal.open = false">
      <div v-if="reportModal.open" class="sheet" role="dialog" aria-modal="true" aria-label="Buat Laporan Fasilitas">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Lapor Fasilitas ke Marbot</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="reportModal.open = false" v-html="ic('x')" />
        </div>

        <form novalidate @submit.prevent="handleSaveReport">
          <div class="field" style="margin-top:0">
            <label>Pilih lokasi fasilitas<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-option-grid grid-2-tall">
              <button
                v-for="(label, key) in FACILITY_LOCATIONS"
                :key="key"
                type="button"
                class="apple-option-chip chip-tall"
                :aria-pressed="reportModal.location === key"
                @click="reportModal.location = key"
              >
                {{ label }}
              </button>
            </div>
          </div>

          <div class="field">
            <label>Foto kondisi (langsung kamera HP, kompres otomatis maks. 800px)</label>
            <label class="camera-upload-box">
              <input
                type="file"
                accept="image/*"
                capture="environment"
                hidden
                @change="onCameraPhotoChange"
              >
              <span v-html="ic('camera')" />
              <span>{{ reportModal.compressing ? 'Mengompres foto...' : (reportModal.photo_url ? 'Ambil ulang foto' : 'Buka Kamera / Pilih Foto') }}</span>
            </label>

            <div v-if="reportModal.photo_url" class="compressed-preview">
              <img :src="reportModal.photo_url" alt="Pratinjau foto laporan">
              <div class="compressed-meta">
                <span>{{ reportModal.photoMeta }}</span>
                <button type="button" class="text-link" @click="reportModal.photo_url = ''; reportModal.photoMeta = ''">Hapus foto</button>
              </div>
            </div>
          </div>

          <div class="field">
            <label for="rep-note">Keterangan kerusakan / perbaikan<span class="req-star" aria-hidden="true">*</span></label>
            <textarea
              id="rep-note"
              v-model="reportModal.note"
              maxlength="320"
              placeholder="Contoh: Kran wudhu sisi timur bocor deras dan perlu ganti seal"
            />
          </div>

          <p class="err-msg" role="alert">{{ reportModal.err }}</p>
          <button type="submit" class="btn btn-primary touch-cta" :disabled="reportModal.compressing">
            Kirim Laporan ke Marbot
          </button>
        </form>
      </div>
    </div>
    </Teleport>
  </div>
</template>

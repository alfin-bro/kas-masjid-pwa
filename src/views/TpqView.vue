<script setup>
import { computed } from 'vue';
import { store, TPQ_CLASSES, toggleLikePortal, showToast } from '../stores/appStore';
import { getHijriDate } from '../utils/format';
import { ic } from '../data/icons';

const hijri = computed(() => getHijriDate());
const liked = computed(() => store.likedPortals.includes('tpq'));
const likeCount = computed(() => 38 + (liked.value ? 1 : 0));

function registerWa() {
  const msg = '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_\n\nSaya ingin mendaftarkan santri baru di *TPQ Masjid Babul Jannah*.\nNama Anak : \nUsia : \nBlok / No. Rumah : ';
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function sharePortal() {
  const msg = `*TPQ Masjid Babul Jannah (Mustika Park Place)*\nInfo kelas tahsin, tahfidz Juz 30 & pendaftaran santri:\n${location.origin}/tpq`;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Tautan TPQ disalin');
}
</script>

<template>
  <div>
    <!-- Standalone Mini-App Header -->
    <header class="app-header">
      <div class="brand-lockup">
        <img class="brand-logo" src="/logo-tpq.png" alt="Logo TPQ Babul Jannah">
        <div class="brand-text">
          <p class="greeting">Taman Pendidikan Al-Qur’an</p>
          <h1 class="mosque-name">TPQ Babul Jannah</h1>
        </div>
      </div>
      <span class="hijri-pill">{{ hijri }}</span>
    </header>

    <section class="prog-hero">
      <span class="prog-hero-ic"><img src="/logo-tpq.png" alt="Logo TPQ Babul Jannah"></span>
      <div class="prog-hero-info">
        <h1>Membina Generasi Qur’ani</h1>
        <p>Usia 5–14 tahun · Mustika Park Place, Setu - Bekasi</p>
      </div>
    </section>

    <article class="reader-card">
      <div class="reader-prose">
        <p>TPQ Masjid Babul Jannah menghadirkan pembelajaran membaca Al-Qur’an, tajwid, hafalan Juz 30, doa harian, dan praktik ibadah dengan pendampingan ustadz/ustadzah yang hangat dan terstruktur.</p>
      </div>
      <dl class="receipt-dl">
        <dt>Jadwal belajar</dt><dd>Senin – Jumat, 16.00 – 17.30 WIB</dd>
        <dt>Lokasi</dt><dd>Ruang TPQ Masjid Babul Jannah</dd>
        <dt>Koordinator</dt><dd>Ustzh. Nur Hasanah</dd>
        <dt>Status pendaftaran</dt><dd>Dibuka sepanjang tahun</dd>
      </dl>
    </article>

    <div class="sec-head">
      <h2>Jenjang kelas & kurikulum</h2>
    </div>
    <div class="list-card">
      <div v-for="c in TPQ_CLASSES" :key="c.level" class="ev-item">
        <div class="ev-body">
          <div class="ev-badges">
            <span class="badge is-bapak">{{ c.age }}</span>
          </div>
          <h3 class="ev-title">{{ c.level }}</h3>
          <p class="ev-desc-preview" style="-webkit-line-clamp:3">{{ c.focus }}</p>
          <div class="ev-meta">
            <span><span v-html="ic('clock')" />{{ c.schedule }}</span>
          </div>
        </div>
      </div>
    </div>

    <button type="button" class="btn btn-primary" style="margin-top:16px" @click="registerWa">
      <span v-html="ic('share')" />Daftar Santri Baru via WhatsApp
    </button>

    <div class="engage-bar">
      <button type="button" class="like-btn" :aria-pressed="liked" @click="toggleLikePortal('tpq')">
        <span v-html="ic(liked ? 'heart-fill' : 'heart')" />
        <span>{{ liked ? 'Disukai' : 'Suka' }} · {{ likeCount }}</span>
      </button>
      <button type="button" class="ev-save-btn" style="width:42px;height:42px" aria-label="Bagikan" @click="sharePortal" v-html="ic('share')" />
    </div>

    <footer class="standalone-footer">
      TPQ Masjid Babul Jannah<br>Mustika Park Place, Setu - Bekasi
    </footer>
  </div>
</template>

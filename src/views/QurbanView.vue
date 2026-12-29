<script setup>
import { computed } from 'vue';
import { store, QURBAN_PACKAGES, toggleLikePortal, showToast } from '../stores/appStore';
import { rp } from '../utils/format';
import { ic } from '../data/icons';

const liked = computed(() => store.likedPortals.includes('qurban-2027'));
const likeCount = computed(() => 29 + (liked.value ? 1 : 0));

const totalSlots = computed(() => QURBAN_PACKAGES.reduce((s, p) => s + p.slots, 0));
const totalFilled = computed(() => QURBAN_PACKAGES.reduce((s, p) => s + p.filled, 0));

function registerQurban(pkg) {
  const msg = [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    '*Pendaftaran Shohibul Qurban 2027 / 1448 H — Masjid Babul Jannah*',
    `Paket dipilih : ${pkg.title} (${rp(pkg.price)})`,
    'Nama Shohibul Qurban : ',
    'Blok / No. Rumah : ',
    '',
    'Mohon info jadwal pendaftaran & pembayaran. Terima kasih.'
  ].join('\n');
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}

function sharePortal() {
  const msg = `*Program Qurban 2027 / 1448 H — Masjid Babul Jannah*\nPilihan paket patungan sapi & kambing transparan:\n${location.origin}/qurban-2027`;
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Tautan Qurban 2027 disalin');
}
</script>

<template>
  <div>
    <!-- Standalone Mini-App Header -->
    <header class="app-header">
      <div class="brand-lockup">
        <img class="brand-logo" src="/logo-masjid.png" alt="Logo Masjid Babul Jannah">
        <div class="brand-text">
          <p class="greeting">Panitia Qurban DKM Babul Jannah</p>
          <h1 class="mosque-name">Qurban 2027</h1>
        </div>
      </div>
      <span class="hijri-pill">1448 H</span>
    </header>

    <section class="masjid-hero-card">
      <img src="/assets/jumat-berkah.jpg" alt="Qurban 2027 Masjid Babul Jannah">
      <div class="masjid-hero-scrim">
        <h1>Qurban 2027 · 1448 H</h1>
        <p>{{ totalFilled }} dari {{ totalSlots }} kuota terisi · Penyaluran transparan & sesuai syar’i</p>
      </div>
    </section>

    <div class="sec-head">
      <h2>Pilihan paket qurban</h2>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px">
      <section v-for="pkg in QURBAN_PACKAGES" :key="pkg.id" class="card">
        <div class="cashflow-top">
          <div>
            <b style="font-size:15px">{{ pkg.title }}</b>
            <p class="page-sub" style="margin-top:2px">{{ pkg.weight }}</p>
          </div>
          <span class="badge is-bapak">{{ pkg.filled }}/{{ pkg.slots }} terisi</span>
        </div>
        <p class="cashflow-bal" style="font-size:22px;margin-top:8px;color:var(--primary-ink)">{{ rp(pkg.price) }}</p>
        <p class="page-sub" style="margin-top:6px;line-height:1.5">{{ pkg.desc }}</p>
        <div class="light-progress" style="margin-top:12px;padding-top:10px">
          <div class="light-progress-track">
            <span class="light-progress-fill" :style="{ width: Math.round((pkg.filled / pkg.slots) * 100) + '%' }" />
          </div>
        </div>
        <button type="button" class="btn btn-primary" style="margin-top:12px;min-height:40px" @click="registerQurban(pkg)">
          Daftar paket ini via WhatsApp
        </button>
      </section>
    </div>

    <section class="card" style="margin-top:14px">
      <b style="font-size:14px">Mekanisme & Transparansi</b>
      <dl class="receipt-dl" style="margin-top:10px;padding-top:10px">
        <dt>Pemeriksaan hewan</dt><dd>Sehat & bersertifikat dinas</dd>
        <dt>Dokumentasi</dt><dd>Laporan penyembelihan ke shohibul qurban</dd>
        <dt>Distribusi</dt><dd>Warga sekitar Mustika Park Place & dhuafa</dd>
      </dl>
    </section>

    <div class="engage-bar">
      <button type="button" class="like-btn" :aria-pressed="liked" @click="toggleLikePortal('qurban-2027')">
        <span v-html="ic(liked ? 'heart-fill' : 'heart')" />
        <span>{{ liked ? 'Disukai' : 'Suka' }} · {{ likeCount }}</span>
      </button>
      <button type="button" class="ev-save-btn" style="width:42px;height:42px" aria-label="Bagikan" @click="sharePortal" v-html="ic('share')" />
    </div>

    <footer class="standalone-footer">
      Panitia Qurban 1448 H · Masjid Babul Jannah<br>Mustika Park Place, Setu - Bekasi
    </footer>
  </div>
</template>

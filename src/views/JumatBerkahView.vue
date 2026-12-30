<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  store, DONATION, JUMAT_MENU_CATS, getActiveJumatCycle, submitJumatContribution,
  buildTransferWaText, openDoaModal, formatSalutation, showToast
} from '../stores/appStore';
import { rp, fmt, buildQrisSvg, downloadQrisPng } from '../utils/format';
import { compressImageFile } from '../utils/imageCompress';
import { ic } from '../data/icons';

const router = useRouter();
const loadState = ref('loading');
const reportOpen = ref(false);

const formModal = ref({
  open: false,
  donor_name: '',
  type: 'qris', // 'qris' | 'antar_langsung'
  portions: 10,
  delivery_eta: '10.30 WIB',
  proof_url: '',
  proofMeta: '',
  compressing: false,
  err: ''
});

const ETA_PRESETS = ['09.30 WIB', '10.00 WIB', '10.30 WIB', '11.00 WIB'];
const PORTION_PRESETS = [5, 10, 20, 50];

function loadData(simulateError = false) {
  loadState.value = 'loading';
  setTimeout(() => {
    try {
      if (simulateError || !Array.isArray(store.jumat_berkah_cycles) || !store.jumat_berkah_cycles.length) {
        throw new Error('Gagal memuat siklus Jumat Berkah.');
      }
      loadState.value = 'ready';
    } catch {
      loadState.value = 'error';
    }
  }, 220);
}

onMounted(() => loadData());

const cycle = computed(() => getActiveJumatCycle());

const activeMenuGroups = computed(() => {
  const g = cycle.value?.menu_groups;
  if (!g) return [];
  return JUMAT_MENU_CATS
    .map((cat) => ({ key: cat.key, label: cat.label, items: Array.isArray(g[cat.key]) ? g[cat.key].filter(Boolean) : [] }))
    .filter((cat) => cat.items.length > 0);
});

const totalMenuCount = computed(() => {
  if (activeMenuGroups.value.length) {
    return activeMenuGroups.value.reduce((sum, g) => sum + g.items.length, 0);
  }
  return (cycle.value?.menu_items || []).length;
});

const qrisInfo = computed(() => ({
  ...DONATION.taklim,
  merchant: 'JUMAT BERKAH · MAJELIS TAKLIM BABUL JANNAH',
  seed: 299055
}));
const qrisSvg = computed(() => buildQrisSvg(qrisInfo.value.seed));
const totalNominal = computed(() => (Number(formModal.value.portions) || 0) * (cycle.value?.price_per_portion || 18000));

function openForm(defaultType = 'qris') {
  formModal.value = {
    open: true,
    donor_name: formatSalutation(store.profile.name, store.profile.gender),
    type: defaultType,
    portions: 10,
    delivery_eta: '10.30 WIB',
    proof_url: '',
    proofMeta: '',
    compressing: false,
    err: ''
  };
}

function stepPortions(delta) {
  formModal.value.portions = Math.max(1, Math.min(500, (Number(formModal.value.portions) || 1) + delta));
}

function downloadJumatQris() {
  downloadQrisPng('jumat-berkah', qrisInfo.value, 'Jumat Berkah Masjid Babul Jannah');
  showToast('Gambar QRIS Jumat Berkah diunduh');
}

async function onProofFileChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  formModal.value.compressing = true;
  formModal.value.err = '';
  try {
    const res = await compressImageFile(file, 800, 0.78);
    formModal.value.proof_url = res.dataUrl;
    formModal.value.proofMeta = `Bukti siap (${res.width}x${res.height} px, ${res.sizeKb} KB)`;
    showToast('Bukti transfer siap dikirim');
  } catch (ex) {
    formModal.value.err = ex?.message || 'Gagal membaca gambar bukti transfer.';
  } finally {
    formModal.value.compressing = false;
  }
}

function handleSubmitContribution() {
  const m = formModal.value;
  m.err = '';
  const qty = Number(m.portions);
  if (!qty || qty < 1) {
    m.err = 'Jumlah porsi minimal 1 porsi.';
    return;
  }
  if (m.type === 'qris' && !m.proof_url) {
    m.err = 'Unggah gambar bukti transfer atau pilih Kirim Bukti via WhatsApp.';
    return;
  }
  if (m.type === 'antar_langsung' && !m.delivery_eta.trim()) {
    m.err = 'Isi perkiraan jam pengantaran makanan ke masjid.';
    return;
  }
  const donor = m.donor_name || 'Hamba Allah';
  submitJumatContribution({
    donor_name: donor,
    type: m.type,
    portions: qty,
    delivery_eta: m.delivery_eta,
    proof_url: m.proof_url,
    proof_via: m.type === 'qris' ? 'upload' : 'antar'
  });
  m.open = false;
  openDoaModal({
    donor,
    purpose: 'Jumat Berkah',
    summary: m.type === 'qris' ? `${qty} porsi (${rp(totalNominal.value)})` : `${qty} porsi (Antar langsung)`
  });
}

function submitContributionViaWa() {
  const m = formModal.value;
  m.err = '';
  const qty = Number(m.portions);
  if (!qty || qty < 1) {
    m.err = 'Jumlah porsi minimal 1 porsi.';
    return;
  }
  const donor = m.donor_name || 'Hamba Allah';
  const msg = buildTransferWaText({
    purpose: `Jumat Berkah (${qty} porsi)`,
    amount: m.type === 'qris' ? totalNominal.value : 0,
    donor,
    method: m.type === 'qris' ? 'Transfer / QRIS Jumat Berkah' : 'Antar Makanan Langsung',
    extra: m.type === 'antar_langsung' ? `Perkiraan jam antar: ${m.delivery_eta}` : `Nilai ${qty} porsi x ${rp(cycle.value?.price_per_portion || 18000)}`
  });
  submitJumatContribution({
    donor_name: donor,
    type: m.type,
    portions: qty,
    delivery_eta: m.delivery_eta,
    proof_url: m.proof_url,
    proof_via: 'wa'
  });
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  m.open = false;
  openDoaModal({
    donor,
    purpose: 'Jumat Berkah',
    summary: m.type === 'qris' ? `${qty} porsi (${rp(totalNominal.value)})` : `${qty} porsi (Antar langsung)`
  });
}
</script>

<template>
  <div class="feature-screen screen-push">
    <!-- Top Back Bar -->
    <div class="sub-topbar">
      <button type="button" class="back-btn" @click="router.push('/')">
        <span v-html="ic('chevron-left')" />Beranda
      </button>
      <button type="button" class="icon-touch-btn" aria-label="Muat ulang Jumat Berkah" @click="loadData()">
        <span v-html="ic('refresh')" />
      </button>
    </div>

    <!-- Skeleton Loading State -->
    <div v-if="loadState === 'loading'" class="skeleton-stack" aria-busy="true" aria-label="Memuat Jumat Berkah">
      <div class="skeleton-card">
        <span class="sk-pill" />
        <span class="sk-line is-title" />
        <span class="sk-line" />
        <span class="sk-btn" style="margin-top:12px" />
      </div>
      <div v-for="n in 2" :key="n" class="skeleton-card">
        <span class="sk-line is-med" />
        <span class="sk-line is-short" />
      </div>
    </div>

    <!-- Error State -->
    <section v-else-if="loadState === 'error' || !cycle" class="state-card is-error" role="alert">
      <span class="state-ic" v-html="ic('alert-circle')" />
      <b>Gagal memuat info Jumat Berkah</b>
      <p>Data pengumpulan porsi belum dapat ditampilkan. Silakan muat ulang.</p>
      <button type="button" class="btn btn-primary touch-cta" @click="loadData()">
        <span v-html="ic('refresh')" />Muat ulang
      </button>
    </section>

    <template v-else>
      <!-- Rich Warm Brown Hero Card (Non-Flat Photo + Gradient) -->
      <section
        class="jb-screen-hero"
        :style="{ backgroundImage: `url(${cycle.distribution_photo_url || '/assets/jumat-berkah.jpg'})` }"
        aria-label="Progres pengumpulan Jumat Berkah"
      >
        <div class="jb-featured-top">
          <span class="jb-featured-badge">
            <span v-html="ic('utensils')" />Jum'at, {{ fmt(cycle.friday_date, { day: 'numeric', month: 'long', year: 'numeric' }) }}
          </span>
          <span class="jb-featured-pct">{{ cycle.percent }}%</span>
        </div>

        <h1 class="jb-hero-title">Jumat Berkah Babul Jannah</h1>
        <p class="jb-hero-sub">Program berbagi nasi box & snack setiap Jumat yang dikelola Majelis Taklim Ibu-ibu Masjid Babul Jannah.</p>

        <div class="jb-hero-counter">
          <strong>{{ cycle.collected_portions }} / {{ cycle.target_portions }}</strong>
          <span>porsi terkumpul</span>
        </div>

        <div class="jb-featured-track" role="progressbar" :aria-valuenow="cycle.collected_portions" aria-valuemin="0" :aria-valuemax="cycle.target_portions">
          <span class="jb-featured-fill" :style="{ width: cycle.percent + '%' }" />
        </div>

        <div class="jb-hero-metrics">
          <div>
            <span>Sisa kebutuhan</span>
            <b>{{ cycle.remaining_portions }} porsi</b>
          </div>
          <div>
            <span>Nilai per porsi</span>
            <b>{{ rp(cycle.price_per_portion) }}</b>
          </div>
        </div>

        <div class="action-pair jb-hero-actions" style="margin-top:14px">
          <button type="button" class="btn jb-hero-btn-primary touch-cta" @click="openForm('qris')">
            <span v-html="ic('qr-code')" />QRIS / Bank
          </button>
          <button type="button" class="btn jb-hero-btn-ghost touch-cta" @click="openForm('antar_langsung')">
            <span v-html="ic('utensils')" />Antar Box
          </button>
        </div>
      </section>

      <!-- Menu Pekan Ini (Dikelompokkan opsional: Makanan, Cemilan, Minuman) -->
      <div class="sec-head">
        <h2>Menu pekan ini</h2>
        <span class="hc-badge is-cat-sosial">{{ totalMenuCount }} item</span>
      </div>
      <section class="kabar-card">
        <div v-if="activeMenuGroups.length" class="jb-menu-groups">
          <div v-for="grp in activeMenuGroups" :key="grp.key" class="jb-menu-group">
            <h3 class="jb-menu-cat-title">{{ grp.label }}</h3>
            <ul class="jb-menu-list">
              <li v-for="(item, idx) in grp.items" :key="idx">
                <span class="jb-menu-dot" aria-hidden="true" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>
        <ul v-else class="jb-menu-list">
          <li v-for="(item, idx) in cycle.menu_items || []" :key="idx">
            <span class="jb-menu-dot" aria-hidden="true" />
            <span>{{ item }}</span>
          </li>
        </ul>
      </section>

      <!-- Progres & Transparansi Anonim (TANPA nama penyumbang!) -->
      <div class="sec-head">
        <h2>Rekap progres & laporan</h2>
      </div>
      <section class="kabar-card">
        <div class="jb-anon-grid">
          <div class="jb-stat-tile">
            <span>Via Transfer / QRIS</span>
            <b>{{ cycle.qris_portions }} porsi</b>
          </div>
          <div class="jb-stat-tile">
            <span>Antar langsung</span>
            <b>{{ cycle.dropoff_portions }} porsi</b>
          </div>
          <div class="jb-stat-tile">
            <span>Terverifikasi</span>
            <b>{{ cycle.verified_portions }} porsi</b>
          </div>
          <div class="jb-stat-tile">
            <span>Partisipasi masuk</span>
            <b>{{ cycle.contribution_count }} titipan</b>
          </div>
        </div>

        <p class="form-helper-note" style="margin-top:12px">
          Demi menjaga keikhlasan dan privasi para muhsinin, nama penyumbang tidak ditampilkan secara publik.
        </p>

        <button type="button" class="btn btn-primary touch-cta" style="margin-top:12px" @click="reportOpen = true">
          <span v-html="ic('file-text')" />Lihat Laporan Keuangan
        </button>
      </section>

      <!-- Petugas Piket Jumat Berkah -->
      <div class="sec-head">
        <h2>Petugas piket pekan ini</h2>
      </div>
      <section class="list-card">
        <div v-for="off in cycle.duty_officers || []" :key="off.id || off.role" class="dkm-row jb-officer-row">
          <div style="min-width:0">
            <b>{{ off.role }}</b>
            <small v-if="off.shift" class="jb-officer-shift">{{ off.shift }}</small>
          </div>
          <span>{{ off.name }}</span>
        </div>
      </section>

      <!-- Informasi Pendukung -->
      <div class="sec-head">
        <h2>Informasi pendukung</h2>
      </div>
      <section v-if="cycle.supporting_info" class="kabar-card">
        <dl class="receipt-dl" style="margin-top:0;padding-top:0;border-top:0">
          <dt>Waktu pembagian</dt><dd>{{ cycle.supporting_info.time }}</dd>
          <dt>Lokasi</dt><dd>{{ cycle.supporting_info.location }}</dd>
          <dt>Batas antar langsung</dt><dd>{{ cycle.supporting_info.dropoff_deadline }}</dd>
          <dt>Sasaran penerima</dt><dd>{{ cycle.supporting_info.recipients }}</dd>
        </dl>
      </section>

      <!-- Dokumentasi Penyaluran Jumat Sore -->
      <div class="sec-head">
        <h2>Dokumentasi penyaluran Jumat sore</h2>
      </div>
      <section class="jb-doc-card">
        <img
          :src="cycle.distribution_photo_url || '/assets/jumat-berkah.jpg'"
          alt="Dokumentasi penyaluran Jumat Berkah Masjid Babul Jannah"
          loading="lazy"
        >
        <div class="jb-doc-body">
          <b>Laporan Penyaluran Pekan Sebelumnya</b>
          <p>{{ cycle.distribution_caption }}</p>
        </div>
      </section>
    </template>

    <!-- Bottom Sheet Modal: Lihat Laporan Keuangan & Penyaluran Jumat Berkah -->
    <Teleport to=".app">
      <div class="scrim" :class="{ 'is-open': reportOpen }" :aria-hidden="!reportOpen" @click.self="reportOpen = false">
      <div v-if="reportOpen && cycle" class="sheet" role="dialog" aria-modal="true" aria-label="Laporan Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Laporan Jumat Berkah</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="reportOpen = false" v-html="ic('x')" />
        </div>

        <p class="page-sub" style="margin-top:0">
          Jum'at, {{ fmt(cycle.friday_date, { day: 'numeric', month: 'long', year: 'numeric' }) }} · Dikelola Bendahara Majelis Taklim
        </p>

        <div class="jb-report-summary">
          <div class="jb-report-row">
            <span>Total dana masuk (QRIS/Transfer)</span>
            <b class="c-in">+{{ rp(cycle.total_funds_in) }}</b>
          </div>
          <div class="jb-report-row">
            <span>Total pengeluaran belanja</span>
            <b class="c-out">−{{ rp(cycle.total_expense) }}</b>
          </div>
          <div class="jb-report-row is-total">
            <span>{{ cycle.remaining_funds >= 0 ? 'Sisa dana Jumat Berkah' : 'Selisih / subsidi kas MT' }}</span>
            <b :class="cycle.remaining_funds >= 0 ? 'c-in' : 'c-out'">{{ rp(Math.abs(cycle.remaining_funds)) }}</b>
          </div>
        </div>

        <div class="sec-head" style="margin-top:16px">
          <h2>Rincian pengeluaran belanja</h2>
        </div>
        <div v-if="cycle.expenses.length" class="list-card">
          <div v-for="exp in cycle.expenses" :key="exp.id" class="dkm-row" style="align-items:center">
            <div style="min-width:0;padding-right:10px">
              <b style="display:block;font-size:14px">{{ exp.title }}</b>
              <span style="font-size:12px;color:var(--muted)">{{ fmt(exp.date, { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
            </div>
            <span class="c-out" style="font-weight:700;white-space:nowrap">−{{ rp(exp.amount) }}</span>
          </div>
        </div>
        <p v-else class="empty-state">Belum ada rincian pengeluaran tercatat</p>

        <p class="form-helper-note" style="margin-top:14px">
          Sisa dana disimpan aman di rekening Jumat Berkah Majelis Taklim untuk mendukung pengadaan porsi pekan berikutnya. Penanggung jawab: <b>{{ store.taklimTreasurerName }}</b>.
        </p>

        <button type="button" class="btn btn-primary touch-cta" style="margin-top:14px" @click="reportOpen = false">
          Tutup Laporan
        </button>
      </div>
    </div>

    <!-- Bottom Sheet: Form Kontribusi Jumat Berkah -->
    <div class="scrim" :class="{ 'is-open': formModal.open }" :aria-hidden="!formModal.open" @click.self="formModal.open = false">
      <div v-if="formModal.open && cycle" class="sheet" role="dialog" aria-modal="true" aria-label="Kontribusi Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Berbagi Jumat Berkah</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="formModal.open = false" v-html="ic('x')" />
        </div>

        <form novalidate @submit.prevent="handleSubmitContribution">
          <div class="field" style="margin-top:0">
            <label>Pilih cara berbagi</label>
            <div class="pill-tabs pill-tabs-lg" role="group">
              <button type="button" :aria-pressed="formModal.type === 'qris'" @click="formModal.type = 'qris'">Transfer / QRIS</button>
              <button type="button" :aria-pressed="formModal.type === 'antar_langsung'" @click="formModal.type = 'antar_langsung'">Antar Langsung</button>
            </div>
          </div>

          <div class="field">
            <label for="jb-donor">Nama donatur (privat, hanya untuk catatan Bendahara MT)</label>
            <input id="jb-donor" v-model="formModal.donor_name" type="text" maxlength="50" placeholder="Hamba Allah">
          </div>

          <div class="field">
            <label>Jumlah porsi<span class="req-star" aria-hidden="true">*</span></label>
            <div class="stepper-wrap stepper-lg">
              <span class="stepper-val">{{ formModal.portions }} porsi</span>
              <div class="stepper-btns">
                <button type="button" aria-label="Kurangi porsi" @click="stepPortions(-1)">−</button>
                <button type="button" aria-label="Tambah porsi" @click="stepPortions(1)">+</button>
              </div>
            </div>
            <div class="presets presets-lg">
              <button v-for="qty in PORTION_PRESETS" :key="qty" type="button" @click="formModal.portions = qty">
                {{ qty }} porsi
              </button>
            </div>
          </div>

          <!-- Toggle A: Transfer / QRIS + Upload Bukti Transfer -->
          <template v-if="formModal.type === 'qris'">
            <div class="qris-card" style="margin-top:14px">
              <div class="qris-head">
                <div class="qris-brand">
                  <img src="/logo-masjid.png" alt="Logo Masjid">
                  <div>
                    <b>{{ qrisInfo.merchant }}</b>
                    <span>Total: {{ rp(totalNominal) }}</span>
                  </div>
                </div>
                <span class="qris-tag">QRIS</span>
              </div>
              <div class="qris-box" v-html="qrisSvg" />
              <p class="qris-nmid">NMID: {{ qrisInfo.nmid }}</p>
              <p class="qris-apps">Scan QRIS lalu unggah bukti transfer di bawah atau kirim bukti via WhatsApp (nama tetap dirahasiakan).</p>
              <button type="button" class="btn btn-ghost touch-cta" style="margin-top:10px" @click="downloadJumatQris">
                <span v-html="ic('download')" />Unduh Gambar QRIS
              </button>
            </div>

            <div class="field">
              <label>Upload gambar bukti transfer<span class="req-star" aria-hidden="true">*</span></label>
              <label class="camera-upload-box">
                <input type="file" accept="image/*" hidden @change="onProofFileChange">
                <span v-html="ic('upload')" />
                <span>{{ formModal.compressing ? 'Memproses bukti...' : (formModal.proof_url ? 'Ganti gambar bukti transfer' : 'Upload Bukti Transfer') }}</span>
              </label>
              <div v-if="formModal.proof_url" class="compressed-preview">
                <img :src="formModal.proof_url" alt="Pratinjau bukti transfer Jumat Berkah">
                <div class="compressed-meta">
                  <span>{{ formModal.proofMeta }}</span>
                  <button type="button" class="text-link" @click="formModal.proof_url = ''; formModal.proofMeta = ''">Hapus</button>
                </div>
              </div>
            </div>
          </template>

          <!-- Toggle B: Antar Makanan Langsung -->
          <div v-else class="field">
            <label for="jb-eta">Perkiraan jam antar ke Masjid Babul Jannah<span class="req-star" aria-hidden="true">*</span></label>
            <input id="jb-eta" v-model="formModal.delivery_eta" type="text" maxlength="30" placeholder="Contoh: 10.30 WIB">
            <div class="presets presets-lg">
              <button v-for="eta in ETA_PRESETS" :key="eta" type="button" @click="formModal.delivery_eta = eta">
                {{ eta }}
              </button>
            </div>
            <p class="form-helper-note">
              Pengantaran nasi box / snack diterima di Serambi Utama Masjid Babul Jannah paling lambat pukul 11.15 WIB.
            </p>
          </div>

          <p class="err-msg" role="alert">{{ formModal.err }}</p>
          <button type="submit" class="btn btn-primary touch-cta" :disabled="formModal.compressing">
            {{ formModal.type === 'qris' ? `Konfirmasi Transfer & Bukti (${rp(totalNominal)})` : `Catat Pengantaran (${formModal.portions} Porsi)` }}
          </button>

          <button type="button" class="btn btn-ghost touch-cta" style="margin-top:8px" @click="submitContributionViaWa">
            <span v-html="ic('share')" />{{ formModal.type === 'qris' ? 'Atau Kirim Bukti via WhatsApp' : 'Konfirmasi Pengantaran via WhatsApp' }}
          </button>
        </form>
      </div>
    </div>
    </Teleport>
  </div>
</template>

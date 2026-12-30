<script setup>
import { ref, computed } from 'vue';
import {
  store, getActiveJumatCycle, askConfirm,
  addJumatExpense, deleteJumatExpense, updateJumatCycleInfo,
  verifyJumatContribution, rejectJumatContribution, buildJumatReportText, showToast
} from '../stores/appStore';
import { rp, fmt, day } from '../utils/format';
import { ic } from '../data/icons';

const cycle = computed(() => getActiveJumatCycle());
const contributions = computed(() => {
  if (!cycle.value) return [];
  return store.contributions
    .filter((c) => c.cycle_id === cycle.value.id && c.status !== 'rejected')
    .sort((a, b) => b.id - a.id);
});
const zoomProofUrl = ref('');

const expModal = ref({ open: false, title: '', amount: '', date: day(0), err: '' });
const infoModal = ref({ open: false, target: 150, price: 18000, menuText: '', err: '' });
const exportModal = ref({ open: false, signer: store.taklimTreasurerName || 'Hj. Siti Aminah', text: '' });

function openExpenseModal() {
  expModal.value = { open: true, title: '', amount: '', date: day(0), err: '' };
}

function onAmountInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
  expModal.value.amount = digits ? Number(digits).toLocaleString('id-ID') : '';
}

function submitExpense() {
  const m = expModal.value;
  const num = Number(String(m.amount).replace(/\D/g, ''));
  if (!m.title.trim()) { m.err = 'Keterangan pengeluaran wajib diisi.'; return; }
  if (!num) { m.err = 'Nominal pengeluaran wajib diisi.'; return; }
  addJumatExpense({ title: m.title, amount: num, date: m.date });
  m.open = false;
}

function openInfoModal() {
  if (!cycle.value) return;
  infoModal.value = {
    open: true,
    target: cycle.value.target_portions,
    price: cycle.value.price_per_portion,
    menuText: (cycle.value.menu_items || []).join('\n'),
    err: ''
  };
}

function submitInfo() {
  const m = infoModal.value;
  const items = m.menuText.split('\n').map((s) => s.trim()).filter(Boolean);
  if (!items.length) { m.err = 'Minimal masukkan 1 item menu.'; return; }
  updateJumatCycleInfo({
    target_portions: Number(m.target) || 150,
    price_per_portion: Number(m.price) || 18000,
    menu_items: items
  });
  m.open = false;
}

function openExportReport() {
  const signer = store.taklimTreasurerName || 'Hj. Siti Aminah';
  exportModal.value = {
    open: true,
    signer,
    text: buildJumatReportText(signer)
  };
}

function refreshReportText() {
  exportModal.value.text = buildJumatReportText(exportModal.value.signer);
}

function copyReport() {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(exportModal.value.text).catch(() => {});
  showToast('Template laporan Jumat Berkah disalin');
}

function shareReportWa() {
  window.open(`https://wa.me/?text=${encodeURIComponent(exportModal.value.text)}`, '_blank', 'noopener');
}

function confirmDeleteExpense(exp) {
  askConfirm({
    title: 'Hapus Pengeluaran Belanja?',
    itemLabel: `${exp.title} (${rp(exp.amount)})`,
    message: 'Catatan belanja ini akan dihapus dari laporan keuangan Jumat Berkah.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => deleteJumatExpense(exp.id)
  });
}

function confirmRejectContribution(c) {
  askConfirm({
    title: 'Tolak Titipan Jumat Berkah?',
    itemLabel: `${c.donor_name} · ${c.portions} porsi`,
    message: 'Titipan yang ditolak tidak akan dihitung dalam progres porsi terkumpul.',
    confirmLabel: 'Ya, Tolak',
    onConfirm: () => rejectJumatContribution(c.id)
  });
}
</script>

<template>
  <div v-if="cycle">
    <!-- Summary Card (Exclusive to Bendahara Majelis Taklim) -->
    <section
      class="jb-screen-hero"
      :style="{ backgroundImage: `url(${cycle.distribution_photo_url || '/assets/jumat-berkah.jpg'})` }"
    >
      <div class="jb-featured-top">
        <span class="jb-featured-badge">
          <span v-html="ic('utensils')" />Kelola Jumat Berkah · {{ fmt(cycle.friday_date, { day: 'numeric', month: 'short' }) }}
        </span>
        <span class="jb-featured-pct">{{ cycle.percent }}%</span>
      </div>

      <div class="jb-hero-counter" style="margin-top:8px">
        <strong>{{ cycle.collected_portions }} / {{ cycle.target_portions }}</strong>
        <span>porsi terkumpul</span>
      </div>

      <div class="jb-featured-track">
        <span class="jb-featured-fill" :style="{ width: cycle.percent + '%' }" />
      </div>

      <div class="jb-hero-metrics" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:6px">
        <div>
          <span>Dana masuk</span>
          <b style="font-size:13px">{{ rp(cycle.total_funds_in) }}</b>
        </div>
        <div>
          <span>Pengeluaran</span>
          <b style="font-size:13px">{{ rp(cycle.total_expense) }}</b>
        </div>
        <div>
          <span>{{ cycle.remaining_funds >= 0 ? 'Sisa dana' : 'Selisih' }}</span>
          <b style="font-size:13px">{{ rp(Math.abs(cycle.remaining_funds)) }}</b>
        </div>
      </div>
    </section>

    <div class="action-pair">
      <button type="button" class="btn btn-out touch-cta" @click="openExpenseModal">
        <span v-html="ic('plus')" />Catat Belanja
      </button>
      <button type="button" class="btn btn-ghost touch-cta" aria-label="Atur Menu dan Target" @click="openInfoModal">
        <span v-html="ic('utensils')" />Atur
      </button>
    </div>

    <button type="button" class="btn btn-export is-ibu touch-cta" @click="openExportReport">
      <span v-html="ic('share')" />Export Laporan Jumat Berkah (WA)
    </button>

    <!-- Rincian Pengeluaran Belanja (Otomatis muncul di modal Lihat Laporan Jamaah) -->
    <div class="sec-head">
      <h2>Pengeluaran belanja pekan ini</h2>
      <span class="page-sub" style="margin-top:0">{{ cycle.expenses.length }} item</span>
    </div>
    <div class="list-card">
      <div v-for="exp in cycle.expenses" :key="exp.id" class="role-mgmt-row">
        <div class="role-mgmt-info">
          <b>{{ exp.title }}</b>
          <span class="c-out" style="font-weight:600">−{{ rp(exp.amount) }} · {{ fmt(exp.date, { day: 'numeric', month: 'short' }) }}</span>
        </div>
        <button type="button" class="ev-btn-del" @click="confirmDeleteExpense(exp)">Hapus</button>
      </div>
      <p v-if="!cycle.expenses.length" class="empty-state">Belum ada catatan belanja Jumat Berkah</p>
    </div>

    <!-- Verifikasi Kontribusi Internal (Nama donatur hanya terlihat oleh Bendahara MT) -->
    <div class="sec-head">
      <h2>Titipan masuk (internal Bendahara MT)</h2>
      <span class="page-sub" style="margin-top:0">{{ contributions.filter((c) => c.status !== 'verified').length }} pending</span>
    </div>
    <p class="form-helper-note" style="margin-top:0;margin-bottom:10px">
      Catatan ini bersifat privat khusus Bendahara Majelis Taklim. Nama penyumbang tidak ditampilkan di halaman Jamaah.
    </p>
    <div class="kabar-stack" style="margin-top:0">
      <article v-for="c in contributions" :key="c.id" class="verify-card">
        <div class="verify-top">
          <div>
            <span class="hc-badge" :class="c.status === 'verified' ? 'is-st-done' : 'is-st-progress'">
              {{ c.status === 'verified' ? 'Terverifikasi' : 'Menunggu verifikasi' }}
            </span>
            <p class="verify-amt">{{ c.portions }} porsi</p>
            <b class="verify-donor">{{ c.donor_name }}</b>
            <p class="verify-note">
              {{ c.type === 'antar_langsung' ? `Antar langsung (${c.delivery_eta})` : `Transfer / QRIS (${rp(c.portions * cycle.price_per_portion)})` }}
            </p>
          </div>

          <button
            v-if="c.proof_url"
            type="button"
            class="verify-thumb"
            aria-label="Perbesar bukti transfer"
            @click="zoomProofUrl = c.proof_url"
          >
            <img :src="c.proof_url" alt="Bukti transfer Jumat Berkah">
            <span>Lihat bukti</span>
          </button>
          <div v-else class="verify-wa-pill">
            <span v-html="ic(c.type === 'antar_langsung' ? 'utensils' : 'message-circle')" />
            <span>{{ c.type === 'antar_langsung' ? 'Antar langsung' : 'Bukti via WA' }}</span>
          </div>
        </div>

        <div v-if="c.status !== 'verified'" class="action-pair" style="margin-top:12px">
          <button type="button" class="btn btn-primary" style="min-height:44px" @click="verifyJumatContribution(c.id)">
            <span v-html="ic('check')" />Verifikasi
          </button>
          <button type="button" class="btn btn-danger-ghost" style="min-height:44px" @click="confirmRejectContribution(c)">
            Tolak
          </button>
        </div>
      </article>
    </div>

    <!-- Zoom Preview Bukti Transfer Jumat Berkah -->
    <Teleport to=".app">
    <div class="scrim" :class="{ 'is-open': !!zoomProofUrl }" :aria-hidden="!zoomProofUrl" @click.self="zoomProofUrl = ''">
      <div v-if="zoomProofUrl" class="sheet" role="dialog" aria-modal="true" aria-label="Bukti Transfer Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Bukti Transfer</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="zoomProofUrl = ''" v-html="ic('x')" />
        </div>
        <img :src="zoomProofUrl" alt="Bukti transfer ukuran penuh" class="proof-full-img">
        <button type="button" class="btn btn-primary touch-cta" style="margin-top:14px" @click="zoomProofUrl = ''">Tutup</button>
      </div>
    </div>

    <!-- Modal: Catat Belanja Jumat Berkah -->
    <div class="scrim" :class="{ 'is-open': expModal.open }" :aria-hidden="!expModal.open" @click.self="expModal.open = false">
      <div v-if="expModal.open" class="sheet" role="dialog" aria-modal="true" aria-label="Catat Pengeluaran Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Catat Belanja Jumat Berkah</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="expModal.open = false" v-html="ic('x')" />
        </div>
        <form novalidate @submit.prevent="submitExpense">
          <div class="field" style="margin-top:0">
            <label for="jb-exp-title">Keperluan belanja<span class="req-star" aria-hidden="true">*</span></label>
            <input id="jb-exp-title" v-model="expModal.title" type="text" maxlength="80" placeholder="Contoh: Belanja ayam, beras & bumbu (120 porsi)">
          </div>
          <div class="field">
            <label for="jb-exp-amt">Nominal (Rp)<span class="req-star" aria-hidden="true">*</span></label>
            <div class="amount-wrap">
              <span class="amount-prefix">Rp</span>
              <input id="jb-exp-amt" type="text" inputmode="numeric" class="out is-out" :value="expModal.amount" placeholder="0" @input="onAmountInput">
            </div>
          </div>
          <p class="err-msg" role="alert">{{ expModal.err }}</p>
          <button type="submit" class="btn btn-out touch-cta">Simpan Pengeluaran</button>
        </form>
      </div>
    </div>

    <!-- Modal: Atur Menu & Target Porsi -->
    <div class="scrim" :class="{ 'is-open': infoModal.open }" :aria-hidden="!infoModal.open" @click.self="infoModal.open = false">
      <div v-if="infoModal.open" class="sheet" role="dialog" aria-modal="true" aria-label="Atur Menu & Target Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Atur Menu & Target</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="infoModal.open = false" v-html="ic('x')" />
        </div>
        <form novalidate @submit.prevent="submitInfo">
          <div class="field-row" style="margin-top:0">
            <div class="field" style="margin-top:0">
              <label for="jb-target">Target porsi<span class="req-star" aria-hidden="true">*</span></label>
              <input id="jb-target" v-model="infoModal.target" type="number" min="10" max="1000">
            </div>
            <div class="field" style="margin-top:0">
              <label for="jb-price">Harga / porsi (Rp)<span class="req-star" aria-hidden="true">*</span></label>
              <input id="jb-price" v-model="infoModal.price" type="number" min="5000" step="1000">
            </div>
          </div>
          <div class="field">
            <label for="jb-menu">Daftar menu pekan ini (1 baris = 1 item)<span class="req-star" aria-hidden="true">*</span></label>
            <textarea id="jb-menu" v-model="infoModal.menuText" style="min-height:110px" />
          </div>
          <p class="err-msg" role="alert">{{ infoModal.err }}</p>
          <button type="submit" class="btn btn-primary touch-cta">Simpan Perubahan</button>
        </form>
      </div>
    </div>

    <!-- Modal: Export Template Laporan Jumat Berkah (WhatsApp) -->
    <div class="scrim" :class="{ 'is-open': exportModal.open }" :aria-hidden="!exportModal.open" @click.self="exportModal.open = false">
      <div v-if="exportModal.open" class="sheet" role="dialog" aria-modal="true" aria-label="Export Laporan Jumat Berkah">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Laporan Jumat Berkah (WA)</h2>
          <button type="button" class="btn-close" aria-label="Tutup" @click="exportModal.open = false" v-html="ic('x')" />
        </div>

        <div class="field" style="margin-top:0">
          <label>Nama Bendahara Majelis Taklim</label>
          <input v-model="exportModal.signer" type="text" maxlength="44" @input="refreshReportText">
        </div>

        <div class="field">
          <label>Pratinjau teks laporan (bisa diedit)</label>
          <textarea v-model="exportModal.text" class="wa-preview" spellcheck="false" />
        </div>

        <div class="action-pair" style="margin-top:14px">
          <button type="button" class="btn btn-primary touch-cta" @click="copyReport">
            <span v-html="ic('copy')" />Salin Laporan
          </button>
          <button type="button" class="btn btn-ghost touch-cta" @click="shareReportWa">
            <span v-html="ic('share')" />WhatsApp
          </button>
        </div>
      </div>
    </div>
    </Teleport>
  </div>
</template>

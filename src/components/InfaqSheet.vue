<script setup>
import { ref, computed, watch } from 'vue';
import {
  store, ui, closeInfaq, openDoaModal, FUND, DONATION, formatSalutation,
  submitPendingTransfer, buildTransferWaText, showToast
} from '../stores/appStore';
import { rp, buildQrisSvg, downloadQrisPng } from '../utils/format';
import { compressImageFile } from '../utils/imageCompress';
import { ic } from '../data/icons';

const info = computed(() => DONATION[ui.infaqSheet.fund] || DONATION.ops);
const qrisSvg = computed(() => buildQrisSvg(info.value.seed));

const amountText = ref('');
const donorName = ref(formatSalutation(store.profile.name, store.profile.gender));
const note = ref('');
const proofUrl = ref('');
const proofMeta = ref('');
const compressing = ref(false);
const err = ref('');

const PRESETS = [50000, 100000, 250000, 500000];

watch(() => ui.infaqSheet.open, (isOpen) => {
  if (isOpen) {
    amountText.value = '';
    donorName.value = formatSalutation(store.profile.name, store.profile.gender);
    note.value = '';
    proofUrl.value = '';
    proofMeta.value = '';
    err.value = '';
  }
});

const numericAmount = computed(() => Number(String(amountText.value).replace(/\D/g, '')) || 0);

function onAmountInput(e) {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
  amountText.value = digits ? Number(digits).toLocaleString('id-ID') : '';
}

function setPreset(val) {
  amountText.value = val.toLocaleString('id-ID');
}

function copyRek(num, code) {
  const clean = num.replace(/\s+/g, '');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(clean).catch(() => {});
  showToast(`Nomor rekening ${code} disalin`);
}

function downloadQris() {
  downloadQrisPng(ui.infaqSheet.fund, info.value, FUND[ui.infaqSheet.fund]);
  showToast('Gambar QRIS diunduh');
}

async function onProofFileChange(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  compressing.value = true;
  err.value = '';
  try {
    const res = await compressImageFile(file, 800, 0.78);
    proofUrl.value = res.dataUrl;
    proofMeta.value = `Bukti siap (${res.width}x${res.height} px, ${res.sizeKb} KB)`;
    showToast('Gambar bukti transfer siap dikirim');
  } catch (ex) {
    err.value = ex?.message || 'Gagal membaca gambar bukti transfer.';
  } finally {
    compressing.value = false;
  }
}

function submitWithUpload() {
  err.value = '';
  if (!numericAmount.value) {
    err.value = 'Isi nominal infaq terlebih dahulu.';
    return;
  }
  if (!proofUrl.value) {
    err.value = 'Unggah foto bukti transfer atau gunakan tombol Kirim Bukti via WhatsApp.';
    return;
  }
  const donor = donorName.value || 'Hamba Allah';
  const fundLabel = FUND[ui.infaqSheet.fund];
  const amt = numericAmount.value;
  submitPendingTransfer({
    fund: ui.infaqSheet.fund,
    donor_name: donor,
    amount: amt,
    method: ui.infaqSheet.method === 'qris' ? 'QRIS' : 'Transfer Bank',
    note: note.value || `Infaq ${fundLabel}`,
    proof_url: proofUrl.value,
    proof_via: 'upload'
  });
  closeInfaq();
  openDoaModal({ donor, purpose: fundLabel, summary: rp(amt) });
}

function confirmViaWa() {
  err.value = '';
  if (!numericAmount.value) {
    err.value = 'Isi nominal infaq agar template WhatsApp terisi otomatis.';
    return;
  }
  const donor = donorName.value || 'Hamba Allah';
  const fundLabel = FUND[ui.infaqSheet.fund];
  const amt = numericAmount.value;
  const methodLabel = ui.infaqSheet.method === 'qris' ? 'QRIS Masjid' : 'Transfer Bank';
  const msg = buildTransferWaText({
    purpose: fundLabel,
    amount: amt,
    donor,
    method: methodLabel,
    extra: note.value.trim()
  });

  submitPendingTransfer({
    fund: ui.infaqSheet.fund,
    donor_name: donor,
    amount: amt,
    method: ui.infaqSheet.method === 'qris' ? 'QRIS' : 'Transfer Bank',
    note: note.value || `Infaq ${fundLabel}`,
    proof_url: proofUrl.value || '',
    proof_via: 'wa'
  });
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  closeInfaq();
  openDoaModal({ donor, purpose: fundLabel, summary: rp(amt) });
}
</script>

<template>
  <div class="scrim" :class="{ 'is-open': ui.infaqSheet.open }" :aria-hidden="!ui.infaqSheet.open" @click.self="closeInfaq">
    <div v-if="ui.infaqSheet.open" class="sheet" role="dialog" aria-modal="true" aria-label="Salurkan Infaq & Donasi">
      <div class="sheet-handle" />
      <div class="sheet-head">
        <h2>Salurkan Infaq & Donasi</h2>
        <button type="button" class="btn-close" aria-label="Tutup" @click="closeInfaq" v-html="ic('x')" />
      </div>

      <div class="field" style="margin-top:0">
        <label>Pilih tujuan kas</label>
        <div class="apple-segment seg-tall is-3-kas-seg" role="group">
          <button type="button" :aria-pressed="ui.infaqSheet.fund === 'ops'" @click="ui.infaqSheet.fund = 'ops'">Operasional</button>
          <button type="button" :aria-pressed="ui.infaqSheet.fund === 'bangun'" @click="ui.infaqSheet.fund = 'bangun'">Pembangunan</button>
          <button type="button" data-seg-val="ibu" :aria-pressed="ui.infaqSheet.fund === 'taklim'" @click="ui.infaqSheet.fund = 'taklim'">MT</button>
        </div>
      </div>

      <div style="margin-top:12px">
        <div class="pill-tabs pill-tabs-lg" role="group">
          <button type="button" :aria-pressed="ui.infaqSheet.method === 'qris'" @click="ui.infaqSheet.method = 'qris'">QRIS Masjid</button>
          <button type="button" :aria-pressed="ui.infaqSheet.method === 'bank'" @click="ui.infaqSheet.method = 'bank'">Transfer Bank</button>
        </div>
      </div>

      <div v-if="ui.infaqSheet.method === 'qris'" class="qris-card">
        <div class="qris-head">
          <div class="qris-brand">
            <img src="/logo-masjid.png" alt="Logo Masjid">
            <div>
              <b>{{ info.merchant }}</b>
              <span>{{ FUND[ui.infaqSheet.fund] }}</span>
            </div>
          </div>
          <span class="qris-tag">QRIS</span>
        </div>
        <div class="qris-box" v-html="qrisSvg" />
        <p class="qris-nmid">NMID: {{ info.nmid }}</p>
        <p class="qris-apps">Scan melalui BSI Mobile, BCA, Mandiri, BRI, GoPay, OVO, DANA, atau ShopeePay</p>
        <button type="button" class="btn btn-ghost touch-cta" style="margin-top:12px" @click="downloadQris">
          <span v-html="ic('download')" />Unduh Gambar QRIS
        </button>
      </div>

      <div v-else class="bank-acc-list">
        <div v-for="b in info.banks" :key="b.number" class="bank-acc-card">
          <div class="bank-acc-top">
            <span class="bank-code">{{ b.code }}</span>
            <button type="button" class="btn-copy-sm" @click="copyRek(b.number, b.code)">
              <span v-html="ic('copy')" />Salin
            </button>
          </div>
          <p class="bank-acc-num">{{ b.number }}</p>
          <p class="bank-acc-holder">{{ b.name }} · a.n. {{ b.holder }}</p>
        </div>
      </div>

      <!-- Konfirmasi & Bukti Transfer -->
      <section class="proof-section">
        <h3 class="proof-section-title">Konfirmasi Bukti Transfer</h3>
        <p class="proof-section-sub">Lengkapi nominal lalu unggah bukti transfer atau kirim bukti langsung via WhatsApp agar Bendahara dapat memverifikasi.</p>

        <div class="field" style="margin-top:10px">
          <label for="infaq-amt">Nominal infaq (Rp)<span class="req-star" aria-hidden="true">*</span></label>
          <div class="amount-wrap">
            <span class="amount-prefix">Rp</span>
            <input
              id="infaq-amt"
              type="text"
              inputmode="numeric"
              class="in"
              :value="amountText"
              placeholder="0"
              @input="onAmountInput"
            >
          </div>
          <div class="presets presets-lg">
            <button v-for="v in PRESETS" :key="v" type="button" @click="setPreset(v)">
              {{ v >= 1000000 ? '1 jt' : (v / 1000) + ' rb' }}
            </button>
          </div>
        </div>

        <div class="field">
          <label for="infaq-donor">Atas nama (kosongkan untuk Hamba Allah)</label>
          <input id="infaq-donor" v-model="donorName" type="text" maxlength="50" placeholder="Hamba Allah">
        </div>

        <div class="field">
          <label for="infaq-note">Keterangan / niat infaq (opsional)</label>
          <input id="infaq-note" v-model="note" type="text" maxlength="70" :placeholder="`Contoh: Infaq ${FUND[ui.infaqSheet.fund]}`">
        </div>

        <div class="field">
          <label>Upload gambar bukti transfer<span class="req-star" aria-hidden="true">*</span></label>
          <label class="camera-upload-box">
            <input type="file" accept="image/*" hidden @change="onProofFileChange">
            <span v-html="ic('upload')" />
            <span>{{ compressing ? 'Memproses bukti...' : (proofUrl ? 'Ganti gambar bukti transfer' : 'Upload Bukti Transfer') }}</span>
          </label>
          <div v-if="proofUrl" class="compressed-preview">
            <img :src="proofUrl" alt="Pratinjau bukti transfer">
            <div class="compressed-meta">
              <span>{{ proofMeta }}</span>
              <button type="button" class="text-link" @click="proofUrl = ''; proofMeta = ''">Hapus</button>
            </div>
          </div>
        </div>

        <p class="err-msg" role="alert">{{ err }}</p>

        <button type="button" class="btn btn-primary touch-cta" :disabled="compressing" @click="submitWithUpload">
          <span v-html="ic('check')" />Kirim Konfirmasi & Bukti
        </button>

        <button type="button" class="btn btn-ghost touch-cta" style="margin-top:8px" @click="confirmViaWa">
          <span v-html="ic('share')" />Atau Kirim Bukti via WhatsApp
        </button>
      </section>
    </div>
  </div>
</template>

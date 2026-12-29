<script setup>
import { computed } from 'vue';
import { ui, closeInfaq, FUND, DONATION, showToast } from '../stores/appStore';
import { buildQrisSvg, downloadQrisPng } from '../utils/format';
import { ic } from '../data/icons';

const info = computed(() => DONATION[ui.infaqSheet.fund] || DONATION.ops);
const qrisSvg = computed(() => buildQrisSvg(info.value.seed));

function copyRek(num, code) {
  const clean = num.replace(/\s+/g, '');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(clean).catch(() => {});
  showToast(`Nomor rekening ${code} disalin`);
}

function downloadQris() {
  downloadQrisPng(ui.infaqSheet.fund, info.value, FUND[ui.infaqSheet.fund]);
  showToast('Gambar QRIS diunduh');
}

function confirmWa() {
  const msg = [
    '_Assalamu\'alaikum Warahmatullahi Wabarakatuh_',
    '',
    `Konfirmasi Infaq / Donasi *${FUND[ui.infaqSheet.fund]}* Masjid Babul Jannah`,
    `Metode : ${ui.infaqSheet.method === 'qris' ? 'QRIS Masjid' : 'Transfer Bank'}`,
    'Nominal : Rp ...',
    'Atas nama : Hamba Allah',
    '',
    'Semoga menjadi amal jariyah yang berkah. Aamiin.'
  ].join('\n');
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
}
</script>

<template>
  <div class="scrim" :class="{ 'is-open': ui.infaqSheet.open }" :aria-hidden="!ui.infaqSheet.open" @click.self="closeInfaq">
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Salurkan Infaq & Donasi">
      <div class="sheet-handle" />
      <div class="sheet-head">
        <h2>Salurkan Infaq & Donasi</h2>
        <button type="button" class="btn-close" aria-label="Tutup" @click="closeInfaq" v-html="ic('x')" />
      </div>

      <div class="field" style="margin-top:0">
        <label>Pilih tujuan kas</label>
        <div class="apple-segment" role="group">
          <button type="button" :aria-pressed="ui.infaqSheet.fund === 'ops'" @click="ui.infaqSheet.fund = 'ops'">Operasional</button>
          <button type="button" :aria-pressed="ui.infaqSheet.fund === 'bangun'" @click="ui.infaqSheet.fund = 'bangun'">Pembangunan</button>
          <button type="button" :aria-pressed="ui.infaqSheet.fund === 'taklim'" @click="ui.infaqSheet.fund = 'taklim'">Taklim</button>
        </div>
      </div>

      <div style="margin-top:12px">
        <div class="pill-tabs" role="group">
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
        <button type="button" class="btn btn-ghost" style="margin-top:14px" @click="downloadQris">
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

      <button type="button" class="btn btn-primary" style="margin-top:14px" @click="confirmWa">
        <span v-html="ic('share')" />Konfirmasi Infaq via WhatsApp
      </button>
    </div>
  </div>
</template>

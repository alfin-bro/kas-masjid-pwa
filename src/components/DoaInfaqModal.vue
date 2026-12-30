<script setup>
import { ui, closeDoaModal } from '../stores/appStore';
import { ic } from '../data/icons';
</script>

<template>
  <div
    class="scrim"
    :class="{ 'is-open': ui.doaModal.open }"
    :aria-hidden="!ui.doaModal.open"
    @click.self="closeDoaModal"
  >
    <div v-if="ui.doaModal.open" class="sheet doa-modal-sheet" role="dialog" aria-modal="true" aria-label="Doa dan Terima Kasih">
      <div class="sheet-handle" />

      <div class="doa-modal-head">
        <span class="doa-crest" v-html="ic('heart-handshake')" />
        <h2>Jazakumullahu Khairan Katsiran</h2>
        <p class="doa-thanks">Terima kasih, <strong>{{ ui.doaModal.donor }}</strong></p>
        <div v-if="ui.doaModal.purpose || ui.doaModal.summary" class="doa-summary-pill">
          <span>{{ ui.doaModal.purpose }}</span>
          <template v-if="ui.doaModal.summary">
            <span>·</span>
            <strong>{{ ui.doaModal.summary }}</strong>
          </template>
        </div>
      </div>

      <section class="doa-quote-card">
        <p class="doa-latin">
          “Aajarokallahu fiimaa a’thoita, wa baaraka fiimaa abqoita, wa ja’alahu laka thahuuraa.”
        </p>
        <p class="doa-meaning">
          Semoga Allah SWT menerima infaq dan sedekah Anda, melipatgandakan pahalanya, melimpahkan keberkahan atas rezeki yang tersisa, melapangkan pintu rezeki dari arah yang tidak disangka, serta menganugerahkan kesehatan lahir batin, ketenangan hati, dan perlindungan bagi Anda beserta seluruh keluarga tercinta. Aamiin Ya Rabbal ‘Alamiin.
        </p>
      </section>

      <p class="doa-verify-foot">
        Konfirmasi Anda telah diteruskan kepada Bendahara Masjid Babul Jannah untuk diverifikasi dan dicatat secara transparan.
      </p>

      <button type="button" class="btn btn-primary touch-cta" style="margin-top:16px" @click="closeDoaModal">
        Aamiin, Tutup
      </button>
    </div>
  </div>
</template>

<script setup>
import { FUND, store, saveStore, showToast, askConfirm } from '../stores/appStore';
import { rp, fmt } from '../utils/format';
import { ic } from '../data/icons';

const props = defineProps({
  tx: { type: Object, default: null },
  canVoid: { type: Boolean, default: false }
});
const emit = defineEmits(['close']);

function onVoid() {
  if (!props.tx) return;
  const txObj = props.tx;
  askConfirm({
    title: 'Batalkan Transaksi Ini?',
    itemLabel: `${txObj.title} (${txObj.type === 'in' ? '+' : '−'}${rp(txObj.amount)})`,
    message: 'Transaksi akan ditandai dibatalkan dan saldo kas akan otomatis dihitung ulang.',
    confirmLabel: 'Ya, Batalkan',
    onConfirm: () => {
      const target = store.tx.find((x) => x.id === txObj.id);
      if (target) { target.void = true; store.lastUpdated = Date.now(); saveStore(); }
      showToast('Transaksi dibatalkan');
      emit('close');
    }
  });
}
</script>

<template>
  <Teleport to=".app">
  <div class="scrim" :class="{ 'is-open': !!tx }" :aria-hidden="!tx" @click.self="emit('close')">
    <div v-if="tx" class="sheet" role="dialog" aria-modal="true" aria-label="Rincian transaksi">
      <div class="sheet-handle" />
      <div class="sheet-head">
        <h2>Rincian transaksi</h2>
        <button type="button" class="btn-close" aria-label="Tutup" @click="emit('close')" v-html="ic('x')" />
      </div>

      <section class="card">
        <p class="receipt-amt" :class="tx.type === 'in' ? 'c-in' : 'c-out'">
          {{ tx.type === 'in' ? '+' : '−' }}{{ rp(tx.amount) }}
        </p>
        <p class="receipt-title">{{ tx.title }}</p>
        <dl class="receipt-dl">
          <dt>No. referensi</dt><dd>#BJ-{{ String(tx.id).slice(-5) }}</dd>
          <dt>Status</dt><dd>{{ tx.void ? 'Dibatalkan' : 'Tercatat' }}</dd>
          <dt>Jenis kas</dt><dd>{{ FUND[tx.fund] || tx.fund }}</dd>
          <dt>Kategori</dt><dd>{{ tx.cat }}</dd>
          <dt>Tanggal</dt><dd>{{ fmt(tx.date, { day: 'numeric', month: 'long', year: 'numeric' }) }}</dd>
          <dt>Metode</dt><dd>{{ tx.method }}</dd>
          <template v-if="tx.type === 'in'">
            <dt>Donatur</dt><dd>{{ tx.donor || 'Hamba Allah' }}</dd>
          </template>
          <template v-if="tx.proof_via === 'wa' && !tx.proof_url">
            <dt>Bukti transfer</dt><dd>Dikonfirmasi via WhatsApp</dd>
          </template>
        </dl>

        <div v-if="tx.proof_url" class="tx-proof-box">
          <p class="tx-proof-label">Bukti transaksi / struk</p>
          <img :src="tx.proof_url" alt="Bukti transaksi">
        </div>
      </section>

      <button v-if="canVoid && !tx.void" type="button" class="btn btn-danger-ghost" style="margin-top:12px" @click="onVoid">
        Batalkan transaksi ini
      </button>
    </div>
  </div>
  </Teleport>
</template>

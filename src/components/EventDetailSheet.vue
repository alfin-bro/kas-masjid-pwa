<script setup>
import { computed } from 'vue';
import { store, GRP, toggleSavedEv, buildEventWaText, showToast } from '../stores/appStore';
import { fmt, evRelativeLabel, downloadEventIcs } from '../utils/format';
import { ic } from '../data/icons';

const props = defineProps({ ev: { type: Object, default: null } });
const emit = defineEmits(['close']);

const saved = computed(() => props.ev && store.savedEv.includes(props.ev.id));
const grpCls = computed(() => !props.ev ? '' : (props.ev.group === 'ibu' ? 'is-ibu' : (props.ev.group === 'umum' ? 'is-umum' : 'is-bapak')));

function shareWa() {
  if (!props.ev) return;
  const msg = buildEventWaText(props.ev);
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Undangan WhatsApp disiapkan & disalin');
}

function addIcs() {
  if (!props.ev) return;
  downloadEventIcs(props.ev, GRP[props.ev.group]);
  showToast('File kalender (.ics) diunduh');
}
</script>

<template>
  <Teleport to=".app">
  <div class="scrim" :class="{ 'is-open': !!ev }" :aria-hidden="!ev" @click.self="emit('close')">
    <div v-if="ev" class="sheet" role="dialog" aria-modal="true" aria-label="Detail Agenda">
      <div class="sheet-handle" />
      <div class="sheet-head">
        <h2>Detail Agenda</h2>
        <button type="button" class="btn-close" aria-label="Tutup" @click="emit('close')" v-html="ic('x')" />
      </div>

      <section class="card">
        <div class="ev-poster-full">
          <template v-if="ev.poster">
            <img :src="ev.poster" :alt="ev.title">
            <span class="poster-ratio-tag">Poster 4:5</span>
          </template>
          <div v-else class="poster-placeholder" :class="grpCls">
            <span v-html="ic('image')" />
            <b>Placeholder Poster</b>
            <small>Ukuran ideal: 1080 × 1350 px (4:5)</small>
          </div>
        </div>

        <div class="ev-badges">
          <span class="badge">{{ ev.kind }}</span>
          <span class="badge" :class="grpCls">{{ GRP[ev.group] }}</span>
          <span class="badge is-soon-live">{{ evRelativeLabel(ev.date) }}</span>
        </div>

        <h3 style="font-size:19px;font-weight:600;line-height:1.25;margin-top:8px;letter-spacing:-0.02em">{{ ev.title }}</h3>
        <div v-if="ev.desc" class="ev-detail-desc">{{ ev.desc }}</div>

        <dl class="receipt-dl">
          <dt>Pemateri</dt><dd>{{ ev.speaker }}</dd>
          <dt>Tanggal</dt><dd>{{ fmt(ev.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }}</dd>
          <dt>Waktu</dt><dd>{{ ev.time }}</dd>
          <dt>Lokasi</dt><dd>{{ ev.place }}</dd>
          <dt>Masjid</dt><dd>Masjid Babul Jannah</dd>
        </dl>
      </section>

      <button type="button" class="btn" :class="saved ? 'btn-ghost' : 'btn-primary'" style="margin-top:12px" @click="toggleSavedEv(ev.id)">
        <span v-html="ic(saved ? 'bookmark-fill' : 'bookmark')" />
        {{ saved ? 'Tersimpan di pengingat' : 'Simpan & ingatkan saya' }}
      </button>

      <div class="action-pair" style="margin-top:10px">
        <button type="button" class="btn btn-ghost" @click="addIcs">
          <span v-html="ic('calendar-plus')" />Kalender
        </button>
        <button type="button" class="btn btn-ghost" @click="shareWa">
          <span v-html="ic('share')" />Bagikan WA
        </button>
      </div>
    </div>
  </div>
  </Teleport>
</template>

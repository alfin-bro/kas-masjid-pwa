<script setup>
import { ref, computed } from 'vue';
import { store, GRP, FRIDAY_OFFICERS, upcomingEv, toggleSavedEv, buildEventWaText, showToast } from '../stores/appStore';
import { fmt, evRelativeLabel, getCycleFriday } from '../utils/format';
import { ic } from '../data/icons';
import EventDetailSheet from '../components/EventDetailSheet.vue';

const grp = ref('bapak');
const kind = ref('all');
const selectedEv = ref(null);

const allUp = computed(() => upcomingEv());
const counts = computed(() => ({
  bapak: allUp.value.filter((e) => e.group === 'bapak').length,
  ibu: allUp.value.filter((e) => e.group === 'ibu').length,
  umum: allUp.value.filter((e) => e.group === 'umum').length
}));

const grpItems = computed(() => allUp.value.filter((e) => e.group === grp.value));
const spotlight = computed(() => grpItems.value[0] || null);
const filtered = computed(() => grpItems.value.filter((e) => {
  if (kind.value === 'saved') return store.savedEv.includes(e.id);
  return kind.value === 'all' || e.kind === kind.value;
}));

const spotBg = computed(() => {
  const s = spotlight.value;
  if (!s) return '';
  if (s.poster) return s.poster;
  if (s.group === 'ibu') return '/assets/kajian-ibu.jpg';
  if (s.group === 'umum') return '/assets/jumat-berkah.jpg';
  return '/assets/kajian-bapak.jpg';
});

const friIso = computed(() => getCycleFriday(new Date(), 0));

function shareWa(e) {
  const msg = buildEventWaText(e);
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Undangan WhatsApp disiapkan & disalin');
}
</script>

<template>
  <div>
    <header>
      <h1 class="page-title">Kajian & Kegiatan</h1>
      <p class="page-sub">Program dakwah, sosial & pendidikan · ketuk untuk poster 4:5</p>
    </header>

    <div style="margin-top:16px">
      <div class="pill-tabs is-3" role="group">
        <button type="button" data-v="bapak" :aria-pressed="grp === 'bapak'" @click="grp = 'bapak'">
          Bapak-bapak<span class="pill-count">{{ counts.bapak }}</span>
        </button>
        <button type="button" data-v="ibu" :aria-pressed="grp === 'ibu'" @click="grp = 'ibu'">
          Ibu-ibu<span class="pill-count">{{ counts.ibu }}</span>
        </button>
        <button type="button" data-v="umum" :aria-pressed="grp === 'umum'" @click="grp = 'umum'">
          Umum<span class="pill-count">{{ counts.umum }}</span>
        </button>
      </div>
    </div>

    <section
      v-if="spotlight"
      class="ev-spotlight"
      :class="grp === 'ibu' ? 'is-ibu' : (grp === 'umum' ? 'is-umum' : '')"
      :style="{ backgroundImage: `url('${spotBg}')` }"
    >
      <div class="ev-spot-top">
        <span class="ev-spot-pill">{{ evRelativeLabel(spotlight.date) }} · {{ spotlight.kind }}</span>
        <span class="ev-spot-pill">{{ GRP[spotlight.group] }}</span>
      </div>
      <div>
        <h2 class="ev-spot-title">{{ spotlight.title }}</h2>
        <p class="ev-spot-speaker">{{ spotlight.speaker }}</p>
        <div class="ev-spot-meta">
          <span><span v-html="ic('calendar-days')" />{{ fmt(spotlight.date, { weekday: 'short', day: 'numeric', month: 'short' }) }}</span>
          <span><span v-html="ic('clock')" />{{ spotlight.time }}</span>
          <span><span v-html="ic('map-pin')" />{{ spotlight.place }}</span>
        </div>
        <div class="ev-spot-actions">
          <button
            type="button"
            class="ev-spot-btn"
            :class="store.savedEv.includes(spotlight.id) ? 'is-saved' : 'is-solid'"
            @click="toggleSavedEv(spotlight.id)"
          >
            <span v-html="ic(store.savedEv.includes(spotlight.id) ? 'bookmark-fill' : 'bookmark')" />
            {{ store.savedEv.includes(spotlight.id) ? 'Tersimpan' : 'Ingatkan saya' }}
          </button>
          <button type="button" class="ev-spot-btn" @click="shareWa(spotlight)">
            <span v-html="ic('share')" />Bagikan WA
          </button>
        </div>
      </div>
    </section>

    <div class="chips" role="group">
      <button type="button" :aria-pressed="kind === 'all'" @click="kind = 'all'">Semua</button>
      <button type="button" :aria-pressed="kind === 'Kajian'" @click="kind = 'Kajian'">Kajian</button>
      <button type="button" :aria-pressed="kind === 'Sosial'" @click="kind = 'Sosial'">Sosial</button>
      <button type="button" :aria-pressed="kind === 'Pendidikan'" @click="kind = 'Pendidikan'">Pendidikan</button>
      <button type="button" :aria-pressed="kind === 'saved'" @click="kind = 'saved'">Tersimpan</button>
    </div>

    <div class="sec-head" style="margin-top:16px">
      <h2>Jadwal {{ GRP[grp] }}</h2>
      <span class="page-sub" style="margin-top:0">{{ filtered.length }} agenda</span>
    </div>

    <div class="list-card">
      <article v-for="e in filtered" :key="e.id" class="ev-item is-tappable" @click="selectedEv = e">
        <div class="ev-poster-thumb">
          <img v-if="e.poster" :src="e.poster" :alt="e.title">
          <div v-else class="poster-placeholder" :class="e.group === 'ibu' ? 'is-ibu' : (e.group === 'umum' ? 'is-umum' : '')">
            <span v-html="ic('image')" /><small>Poster<br>4:5</small>
          </div>
        </div>
        <div class="ev-body">
          <div class="ev-row-top">
            <div class="ev-badges">
              <span class="badge">{{ e.kind }}</span>
              <span class="badge" :class="{ 'is-soon-live': ['Hari ini', 'Besok'].includes(evRelativeLabel(e.date)) }">{{ evRelativeLabel(e.date) }}</span>
            </div>
            <button
              type="button"
              class="ev-save-btn"
              :class="{ 'is-ibu': e.group === 'ibu' }"
              :aria-pressed="store.savedEv.includes(e.id)"
              @click.stop="toggleSavedEv(e.id)"
              v-html="ic(store.savedEv.includes(e.id) ? 'bookmark-fill' : 'bookmark')"
            />
          </div>
          <h3 class="ev-title">{{ e.title }}</h3>
          <p class="ev-speaker">{{ e.speaker }}</p>
          <p v-if="e.desc" class="ev-desc-preview">{{ e.desc }}</p>
          <div class="ev-meta">
            <span><span v-html="ic('calendar-days')" />{{ fmt(e.date, { weekday: 'short', day: 'numeric', month: 'short' }) }}</span>
            <span><span v-html="ic('clock')" />{{ e.time }}</span>
            <span><span v-html="ic('map-pin')" />{{ e.place }}</span>
          </div>
        </div>
      </article>
      <p v-if="!filtered.length" class="empty-state">
        {{ kind === 'saved' ? `Belum ada agenda ${GRP[grp]} yang disimpan` : `Belum ada agenda untuk ${GRP[grp]}` }}
      </p>
    </div>

    <section class="khotib-card" aria-label="Petugas shalat Jumat pekan ini">
      <div class="khotib-top">
        <b>Petugas Shalat Jum’at</b>
        <span class="badge is-bapak">{{ fmt(friIso, { day: 'numeric', month: 'short' }) }}</span>
      </div>
      <div class="khotib-grid">
        <div class="khotib-cell"><small>Khotib</small><b>{{ FRIDAY_OFFICERS.khotib }}</b></div>
        <div class="khotib-cell"><small>Imam</small><b>{{ FRIDAY_OFFICERS.imam }}</b></div>
      </div>
      <p class="khotib-theme">Tema: {{ FRIDAY_OFFICERS.theme }}</p>
    </section>

    <EventDetailSheet :ev="selectedEv" @close="selectedEv = null" />
  </div>
</template>

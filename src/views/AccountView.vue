<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  store, GRP, EV_KINDS, POSTER_PRESETS, DAILY_CHECKS, STAFF_POSITION_PRESETS,
  ANNOUNCEMENT_CATS, FACILITY_LOCATIONS, FACILITY_STATUS,
  upcomingEv, getRoleObj, isMasterSession, effectiveRoleId, formatSalutation, defaultEventPoster, getEventPoster,
  loginAsJamaah, loginAsPengurus, enterJamaahPreview, masterSwitchRole, logoutToGuest,
  toggleDailyCheck, shareEventWithImage, saveStore, showToast, askConfirm,
  setAnnouncementStatus, deleteAnnouncement, updateFacilityStatus, deleteFacilityReport
} from '../stores/appStore';
import { fmt, day } from '../utils/format';
import { ic } from '../data/icons';
import TreasuryDashboard from '../components/TreasuryDashboard.vue';
import TaklimJumatManager from '../components/TaklimJumatManager.vue';
import AppleDateInput from '../components/AppleDateInput.vue';

const router = useRouter();

// Guest / Login Form State
const loginMode = ref('jamaah'); // 'jamaah' | 'pengurus'
const loginName = ref(store.profile.name || '');
const loginGender = ref(store.profile.gender || 'pria'); // 'pria' | 'wanita'
const loginContact = ref('');
const loginCode = ref('');
const loginWaOpt = ref(store.waOptIn);
const loginErr = ref('');
const showDemoCodes = ref(false);

// Profile Form State (Jamaah ONLY)
const profErr = ref('');

// Media, Taklim & Master Tabs
const mediaTab = ref('events'); // 'events' | 'posts'
const mediaGrp = ref('bapak');
const taklimTab = ref('kas'); // 'kas' | 'jumat'
const masterTab = ref('kas'); // 'kas' | 'moderasi' | 'roles'
const masterSwitchOpen = ref(false);

function switchToJamaahView() {
  enterJamaahPreview();
  router.push('/');
}

// Modals for Media & Master
const evModal = ref({ open: false, id: 0, group: 'bapak', kind: 'Kajian', title: '', speaker: '', date: day(1), time: '', place: '', desc: '', poster: '', err: '' });
const postModal = ref({ open: false, id: 0, title: '', tag: 'Mutiara Hati', author: 'Bidang Media & Dakwah', body: '', err: '' });
const roleModal = ref({ open: false, id: '', name: '', code: '', desc: '', perms: ['kegiatan'], err: '' });
const staffModal = ref({ open: false, id: 0, name: '', gender: 'pria', position: '', contact: '', hasDashboardAccess: false, roleId: 'bendahara_ops', err: '' });

const activeRoleId = computed(() => effectiveRoleId());
const activeRoleObj = computed(() => getRoleObj(activeRoleId.value));
const isMaster = computed(() => isMasterSession());
const todayChecks = computed(() => store.checks[day(0)] || []);

const allUp = computed(() => upcomingEv());
const mediaEvents = computed(() => allUp.value.filter((e) => e.group === mediaGrp.value));
const sortedPosts = computed(() => [...store.posts].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id));

const permLabels = {
  kas_ops: 'Kas Operasional', kas_bangun: 'Kas Pembangunan', kas_taklim: 'Kas Taklim',
  kas_all: 'Semua Kas', kegiatan: 'Kegiatan', artikel: 'Mutiara Hati', roles: 'Kelola Role'
};

function submitLogin() {
  loginErr.value = '';
  const contact = loginContact.value.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isWa = /^(\+?62|0)8\d{7,12}$/.test(contact.replace(/[\s-]/g, ''));
  if (!isEmail && !isWa) {
    loginErr.value = 'Masukkan email atau nomor WhatsApp yang valid';
    return;
  }
  if (loginMode.value === 'jamaah') {
    if (!loginName.value.trim()) {
      loginErr.value = 'Nama lengkap wajib diisi';
      return;
    }
    if (!loginGender.value) {
      loginErr.value = 'Pilih jenis kelamin (Pria / Wanita)';
      return;
    }
    loginAsJamaah(loginName.value.trim(), contact, loginWaOpt.value, loginGender.value);
    loginContact.value = '';
  } else {
    if (!loginCode.value.trim()) {
      loginErr.value = 'Masukkan kode akses role pengurus';
      return;
    }
    const res = loginAsPengurus(contact, loginCode.value, loginWaOpt.value);
    if (!res.ok) { loginErr.value = res.error; return; }
    loginCode.value = '';
  }
}

function fillDemoCode(code) {
  loginMode.value = 'pengurus';
  if (!loginContact.value) loginContact.value = '081234567890';
  loginCode.value = code;
}

function quickLoginJamaah() {
  const defaultName = (store.profile.name || 'Budi Santoso').replace(/^(bpk\.?|bapak|ibu)\s+/i, '');
  loginAsJamaah(defaultName, store.profile.phone || '081288009911', true, store.profile.gender || 'pria');
}

function quickLoginRole(r) {
  const staffMatch = store.staff.find((s) => s.roleId === r.id);
  const contact = staffMatch?.contact || `${r.id}@babuljannah.id`;
  loginAsPengurus(contact, r.code, true);
}

function saveProfile() {
  profErr.value = '';
  if (!store.profile.name.trim()) { profErr.value = 'Nama lengkap wajib diisi'; return; }
  if (!store.profile.gender) { profErr.value = 'Jenis kelamin (Pria / Wanita) wajib dipilih'; return; }
  if (!store.profile.phone.trim()) { profErr.value = 'Nomor HP / WhatsApp wajib diisi'; return; }
  store.profile.name = store.profile.name.trim().replace(/^(bpk\.?|bapak|ibu)\s+/i, '');
  store.session.user = store.profile.phone.trim();
  saveStore();
  showToast('Profil jamaah berhasil disimpan');
}

// Media: Event CRUD + 4:5 Poster Upload
function openEvModal(e = null) {
  const grp = e?.group || mediaGrp.value;
  evModal.value = {
    open: true,
    id: e?.id || 0,
    group: grp,
    kind: e?.kind || 'Kajian',
    title: e?.title || '',
    speaker: e?.speaker || '',
    date: e?.date || day(1),
    time: e?.time || '',
    place: e?.place || '',
    desc: e?.desc || '',
    poster: e?.poster || defaultEventPoster(grp),
    err: ''
  };
}

function onPosterUpload(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const W = 540, H = 675;
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      const scale = Math.max(W / img.width, H / img.height);
      const sw = W / scale, sh = H / scale;
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, W, H);
      evModal.value.poster = canvas.toDataURL('image/jpeg', 0.82);
      showToast('Poster 4:5 siap digunakan');
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function submitEv() {
  const m = evModal.value;
  if (!m.title.trim() || !m.time.trim()) { m.err = 'Judul dan waktu wajib diisi'; return; }
  if (!m.date || m.date < day(0)) { m.err = 'Tanggal tidak valid atau sudah lewat'; return; }
  const item = {
    id: m.id || Date.now(), group: m.group, kind: m.kind, title: m.title.trim(),
    speaker: m.speaker.trim() || 'Pengurus DKM', date: m.date, time: m.time.trim(),
    place: m.place.trim() || 'Masjid Babul Jannah', desc: m.desc.trim(), poster: m.poster || defaultEventPoster(m.group)
  };
  const idx = store.ev.findIndex((x) => x.id === item.id);
  if (idx < 0) store.ev.push(item); else store.ev[idx] = item;
  mediaGrp.value = item.group;
  saveStore();
  m.open = false;
  showToast(m.id ? 'Agenda diperbarui' : 'Agenda baru ditambahkan');
}

function deleteEv(e) {
  askConfirm({
    title: 'Hapus Agenda Kegiatan?',
    itemLabel: e?.title || 'Agenda kegiatan',
    message: 'Agenda ini akan dihapus dari jadwal kajian & kegiatan masjid dan tidak dapat dikembalikan.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => {
      store.ev = store.ev.filter((x) => x.id !== e.id);
      saveStore();
      showToast('Agenda dihapus');
    }
  });
}

function shareEvWa(e) {
  shareEventWithImage(e);
}

// Media: Blog Mutiara Hati CRUD
function openPostModal(p = null) {
  postModal.value = {
    open: true, id: p?.id || 0, title: p?.title || '', tag: p?.tag || 'Mutiara Hati',
    author: p?.author || 'Bidang Media & Dakwah', body: p?.body || '', err: ''
  };
}

function submitPost() {
  const m = postModal.value;
  if (!m.title.trim() || !m.body.trim()) { m.err = 'Judul dan isi artikel wajib diisi'; return; }
  const item = {
    id: m.id || Date.now(), title: m.title.trim(), tag: m.tag,
    author: m.author.trim() || 'Bidang Media & Dakwah', date: day(0),
    cover: '/assets/kajian-bapak.jpg', likes: m.id ? (store.posts.find((x) => x.id === m.id)?.likes || 12) : 1,
    body: m.body.trim()
  };
  const idx = store.posts.findIndex((x) => x.id === item.id);
  if (idx < 0) store.posts.push(item); else store.posts[idx] = item;
  saveStore();
  m.open = false;
  showToast(m.id ? 'Artikel diperbarui' : 'Artikel Mutiara Hati diterbitkan');
}

function deletePost(p) {
  askConfirm({
    title: 'Hapus Artikel Mutiara Hati?',
    itemLabel: p?.title || 'Artikel',
    message: 'Artikel ini akan dihapus permanen dari halaman Mutiara Hati.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => {
      store.posts = store.posts.filter((x) => x.id !== p.id);
      saveStore();
      showToast('Artikel dihapus');
    }
  });
}

// Master: Manage Roles + Unique Access Codes
function openRoleModal(existing = null) {
  roleModal.value = {
    open: true,
    id: existing?.id || '',
    name: existing?.name || '',
    code: existing?.code || `ROLE-${String(Math.floor(100 + Math.random() * 900))}`,
    desc: existing?.desc || '',
    perms: existing ? [...existing.perms] : ['kegiatan'],
    err: ''
  };
}

function togglePerm(p) {
  const arr = roleModal.value.perms;
  const idx = arr.indexOf(p);
  if (idx >= 0) arr.splice(idx, 1); else arr.push(p);
}

function submitRole() {
  const m = roleModal.value;
  const code = m.code.trim().toUpperCase();
  if (!m.name.trim() || !code) { m.err = 'Nama role dan kode akses wajib diisi'; return; }
  const dup = store.roles.find((r) => r.code.toUpperCase() === code && r.id !== m.id);
  if (dup) { m.err = `Kode akses "${code}" sudah digunakan role lain`; return; }

  if (m.id) {
    const target = store.roles.find((r) => r.id === m.id);
    if (target) {
      target.name = m.name.trim();
      target.code = code;
      target.desc = m.desc.trim() || target.desc;
      if (!target.builtin) target.perms = [...m.perms];
    }
    showToast(`Kode & detail "${m.name}" diperbarui`);
  } else {
    if (!m.perms.length) { m.err = 'Pilih minimal 1 hak akses'; return; }
    store.roles.push({
      id: 'custom_' + Date.now(), code, name: m.name.trim(),
      desc: m.desc.trim() || 'Role kustom DKM', icon: 'shield',
      scope: m.perms.includes('kas_all') ? 'all' : null, perms: [...m.perms], builtin: false
    });
    showToast(`Role "${m.name}" (${code}) ditambahkan`);
  }
  saveStore();
  m.open = false;
}

function deleteRole(r) {
  askConfirm({
    title: 'Hapus Role Kustom?',
    itemLabel: `${r?.name || 'Role'} (${r?.code || ''})`,
    message: 'Kode akses role ini tidak lagi dapat digunakan untuk masuk ke dasbor.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => {
      store.roles = store.roles.filter((x) => x.id !== r.id);
      saveStore();
      showToast('Role kustom dihapus');
    }
  });
}

function openStaffModal(existing = null) {
  staffModal.value = {
    open: true,
    id: existing?.id || 0,
    name: existing?.name || '',
    gender: existing?.gender || 'pria',
    position: existing?.position || '',
    contact: existing?.contact || '',
    hasDashboardAccess: existing ? Boolean(existing.hasDashboardAccess && existing.roleId) : false,
    roleId: existing?.roleId || store.roles[0]?.id || 'bendahara_ops',
    err: ''
  };
}

function submitStaff() {
  const m = staffModal.value;
  if (!m.name.trim()) { m.err = 'Nama pengurus wajib diisi'; return; }
  if (!m.position.trim()) { m.err = 'Jabatan / bidang tugas wajib diisi'; return; }
  if (m.hasDashboardAccess && !m.roleId) { m.err = 'Pilih role akses dasbor'; return; }

  const payload = {
    id: m.id || Date.now(),
    name: m.name.trim(),
    gender: m.gender || 'pria',
    position: m.position.trim(),
    contact: m.contact.trim(),
    hasDashboardAccess: Boolean(m.hasDashboardAccess),
    roleId: m.hasDashboardAccess ? m.roleId : null
  };

  const idx = store.staff.findIndex((s) => s.id === payload.id);
  if (idx >= 0) {
    store.staff[idx] = payload;
    showToast(`Data "${payload.name}" diperbarui`);
  } else {
    store.staff.push(payload);
    showToast(`Pengurus "${payload.name}" ditambahkan`);
  }
  saveStore();
  m.open = false;
}

function deleteStaff(st) {
  askConfirm({
    title: 'Hapus Data Pengurus?',
    itemLabel: st?.name || 'Pengurus DKM',
    message: 'Data pengurus ini akan dihapus dari daftar kepengurusan DKM.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => {
      store.staff = store.staff.filter((s) => s.id !== st.id);
      saveStore();
      showToast('Pengurus dihapus');
    }
  });
}

function confirmDeleteAnnouncement(a) {
  askConfirm({
    title: 'Hapus Postingan Kabar Warga?',
    itemLabel: a?.title || 'Kabar warga',
    message: 'Kabar warga beserta titipan doa di dalamnya akan dihapus permanen dari papan kabar.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => deleteAnnouncement(a.id)
  });
}

function confirmDeleteFacility(r) {
  askConfirm({
    title: 'Hapus Laporan Fasilitas?',
    itemLabel: `${FACILITY_LOCATIONS[r?.location] || r?.location || 'Fasilitas'} - ${r?.note || ''}`.slice(0, 90),
    message: 'Laporan kerusakan fasilitas ini akan dihapus permanen dari daftar layanan.',
    confirmLabel: 'Ya, Hapus',
    onConfirm: () => deleteFacilityReport(r.id)
  });
}

function copyCode(code) {
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(code).catch(() => {});
  showToast(`Kode akses ${code} disalin`);
}
</script>

<template>
  <div>
    <!-- 1. GUEST MODE (Default on first visit - no forced dashboard!) -->
    <template v-if="store.session.type === 'guest'">
      <div class="login-hero">
        <img class="login-logo" src="/logo-masjid.png" alt="Logo Masjid Babul Jannah">
        <div>
          <span class="badge is-bapak" style="margin-bottom:6px">Mode Develop · Login Cepat</span>
          <h1 class="page-title">Masuk Akun</h1>
          <p class="page-sub">Pilih role langsung 1 klik untuk uji coba, atau gunakan form manual di bawah</p>
        </div>
      </div>

      <!-- Direct 1-Tap Login for All Roles (Develop Mode) -->
      <div class="sec-head" style="margin-top:4px">
        <h2>Masuk langsung (Pengurus & Jamaah)</h2>
      </div>
      <div class="list-card">
        <button
          v-for="r in store.roles"
          :key="r.id"
          type="button"
          class="role-row"
          @click="quickLoginRole(r)"
        >
          <span
            class="role-ic"
            :style="r.id === 'bendahara_taklim' ? 'background:var(--ibu-soft);color:var(--ibu-ink);border-color:var(--ibu-border)' : (r.id === 'master' ? 'background:#eceff2;color:#1f2937;border-color:rgba(31,41,55,0.16)' : '')"
            v-html="ic(r.icon || 'shield')"
          />
          <span class="role-info">
            <b>Login {{ r.name }}</b>
            <span>{{ r.desc }} · Kode {{ r.code }}</span>
          </span>
          <span v-html="ic('chevron-right')" style="color:var(--muted);flex-shrink:0" />
        </button>

        <button type="button" class="role-row" @click="quickLoginJamaah">
          <span class="role-ic" v-html="ic('user')" />
          <span class="role-info">
            <b>Login Jamaah (Warga)</b>
            <span>Akses profil warga, alamat, keluarga & ceklis ibadah</span>
          </span>
          <span v-html="ic('chevron-right')" style="color:var(--muted);flex-shrink:0" />
        </button>
      </div>

      <!-- Manual Login Form (Production-Ready Access Code Flow) -->
      <div class="sec-head">
        <h2>Masuk manual (Email / WA & Kode)</h2>
        <button type="button" class="text-link" @click="showDemoCodes = !showDemoCodes">
          {{ showDemoCodes ? 'Sembunyikan' : 'Buka form' }}
        </button>
      </div>

      <section v-if="showDemoCodes" class="card">
        <div style="margin-bottom:14px">
          <div class="pill-tabs" role="group">
            <button type="button" :aria-pressed="loginMode === 'jamaah'" @click="loginMode = 'jamaah'; loginErr = ''">Jamaah</button>
            <button type="button" :aria-pressed="loginMode === 'pengurus'" @click="loginMode = 'pengurus'; loginErr = ''">Pengurus DKM</button>
          </div>
        </div>

        <form novalidate @submit.prevent="submitLogin">
          <div v-if="loginMode === 'jamaah'" class="field" style="margin-top:0">
            <label for="j-name">Nama lengkap<span class="req-star" aria-hidden="true">*</span></label>
            <input id="j-name" v-model="loginName" type="text" maxlength="50" placeholder="Contoh: Budi Santoso">
          </div>

          <div v-if="loginMode === 'jamaah'" class="field">
            <label>Jenis kelamin<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-segment seg-tall" role="group">
              <button type="button" :aria-pressed="loginGender === 'pria'" @click="loginGender = 'pria'">Pria (Bpk.)</button>
              <button type="button" data-seg-val="ibu" :aria-pressed="loginGender === 'wanita'" @click="loginGender = 'wanita'">Wanita (Ibu)</button>
            </div>
          </div>

          <div class="field" :style="{ marginTop: loginMode === 'jamaah' ? '14px' : '0' }">
            <label for="who">Email atau nomor WhatsApp<span class="req-star" aria-hidden="true">*</span></label>
            <input id="who" v-model="loginContact" type="text" autocomplete="username" placeholder="nama@email.com atau 08123456789">
          </div>

          <div v-if="loginMode === 'pengurus'" class="field">
            <label for="role-code">Kode Akses Role<span class="req-star" aria-hidden="true">*</span></label>
            <input
              id="role-code"
              v-model="loginCode"
              type="text"
              maxlength="24"
              style="text-transform:uppercase;letter-spacing:0.06em;font-weight:600"
              placeholder="Contoh: OPS-2026"
              autocomplete="off"
            >
            <p class="page-sub" style="margin-top:5px">
              Setiap role memiliki kode sendiri dan tidak dapat membuka role lain kecuali Master Admin.
            </p>
          </div>

          <div class="wa-card">
            <span class="wa-icon" v-html="ic('bell')" />
            <div class="wa-copy">
              <div class="wa-copy-head">
                <b>Notifikasi WA Blast</b>
                <span class="badge is-soon">Segera hadir</span>
              </div>
              <p>Kontak Anda akan disiapkan untuk jadwal kajian, laporan kas Jum’at, info TPQ & Qurban otomatis via WhatsApp.</p>
              <label class="wa-check">
                <input v-model="loginWaOpt" type="checkbox">
                <span>Daftarkan kontak untuk WA Blast</span>
              </label>
            </div>
          </div>

          <p class="err-msg" role="alert">{{ loginErr }}</p>
          <button type="submit" class="btn btn-primary">
            {{ loginMode === 'jamaah' ? 'Masuk sebagai Jamaah' : 'Verifikasi Kode & Masuk' }}
          </button>
        </form>
      </section>
    </template>

    <!-- 2. JAMAAH PROFILE ONLY (Zero Dashboard!) -->
    <template v-else-if="store.session.type === 'jamaah'">
      <header style="margin-bottom:14px">
        <h1 class="page-title">Profil Jamaah</h1>
        <p class="page-sub">Data warga jamaah Masjid Babul Jannah</p>
      </header>

      <section class="profile-banner">
        <div class="profile-avatar">{{ (store.profile.name || store.session.user || 'J').slice(0, 2).toUpperCase() }}</div>
        <div class="profile-meta">
          <h2>{{ formatSalutation(store.profile.name, store.profile.gender) || 'Jamaah Babul Jannah' }}</h2>
          <p>{{ store.profile.houseNo ? `${store.profile.houseNo} · ` : '' }}{{ store.session.user }}</p>
        </div>
        <span class="badge" :class="store.profile.gender === 'wanita' ? 'is-ibu' : 'is-bapak'">
          {{ store.profile.gender === 'wanita' ? 'Ibu-ibu' : (store.profile.gender === 'pria' ? 'Bapak-bapak' : 'Jamaah') }}
        </span>
      </section>

      <section class="card">
        <form novalidate @submit.prevent="saveProfile">
          <div class="field" style="margin-top:0">
            <label for="p-name">Nama lengkap<span class="req-star" aria-hidden="true">*</span></label>
            <input id="p-name" v-model="store.profile.name" type="text" maxlength="50" placeholder="Contoh: Budi Santoso">
          </div>
          <div class="field">
            <label>Jenis kelamin<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-segment seg-tall" role="group">
              <button type="button" :aria-pressed="store.profile.gender === 'pria'" @click="store.profile.gender = 'pria'">Pria (Bpk.)</button>
              <button type="button" data-seg-val="ibu" :aria-pressed="store.profile.gender === 'wanita'" @click="store.profile.gender = 'wanita'">Wanita (Ibu)</button>
            </div>
          </div>
          <div class="field">
            <label for="p-phone">Nomor HP / WhatsApp<span class="req-star" aria-hidden="true">*</span></label>
            <input id="p-phone" v-model="store.profile.phone" type="text" maxlength="20" placeholder="0812xxxxxxxx">
          </div>
          <div class="field">
            <label for="p-email">Email (opsional)</label>
            <input id="p-email" v-model="store.profile.email" type="text" maxlength="60" placeholder="nama@email.com">
          </div>
          <div class="field">
            <label for="p-house">Blok / Nomor Rumah</label>
            <input id="p-house" v-model="store.profile.houseNo" type="text" maxlength="30" placeholder="Contoh: Blok B3 No. 12">
          </div>
          <div class="field">
            <label for="p-addr">Alamat lengkap</label>
            <textarea id="p-addr" v-model="store.profile.address" maxlength="160" placeholder="Perumahan / RT / RW" />
          </div>
          <div class="field">
            <label>Jumlah anggota keluarga</label>
            <div class="stepper-wrap">
              <span class="stepper-val">{{ store.profile.familyCount }} orang</span>
              <div class="stepper-btns">
                <button type="button" @click="store.profile.familyCount = Math.max(1, store.profile.familyCount - 1)">−</button>
                <button type="button" @click="store.profile.familyCount = Math.min(20, store.profile.familyCount + 1)">+</button>
              </div>
            </div>
          </div>
          <label class="wa-check" style="margin-top:14px">
            <input v-model="store.waOptIn" type="checkbox">
            <span>Aktifkan info kajian & laporan kas via WA Blast</span>
          </label>
          <p class="err-msg" role="alert">{{ profErr }}</p>
          <button type="submit" class="btn btn-primary">Simpan profil</button>
        </form>
      </section>

      <div class="sec-head">
        <h2>Ceklis ibadah hari ini</h2>
        <span class="checklist-count">{{ todayChecks.length }}/{{ DAILY_CHECKS.length }}</span>
      </div>
      <section class="checklist-card">
        <div class="checklist-grid">
          <button
            v-for="item in DAILY_CHECKS"
            :key="item.id"
            type="button"
            class="check-pill"
            :aria-pressed="todayChecks.includes(item.id)"
            @click="toggleDailyCheck(item.id)"
          >
            <span class="check-box" v-html="ic('check')" />
            <span>{{ item.label }}</span>
          </button>
        </div>
      </section>

      <button type="button" class="btn btn-ghost" style="margin-top:20px" @click="logoutToGuest">Keluar ke Mode Tamu</button>
    </template>

    <!-- 3. PENGURUS DKM DASHBOARD (Strictly Isolated by Access Code; ONLY Master can switch roles!) -->
    <template v-else-if="activeRoleObj">
      <header class="dash-head">
        <div class="dash-identity">
          <span
            class="dash-role-pill"
            :class="{ 'is-ibu': activeRoleId === 'bendahara_taklim', 'is-master': activeRoleId === 'master' }"
          >
            {{ activeRoleObj.name }}
          </span>
          <h1 class="page-title">
            {{
              activeRoleId === 'bendahara_ops' ? 'Kas Operasional' :
              activeRoleId === 'bendahara_bangun' ? 'Kas Pembangunan' :
              activeRoleId === 'bendahara_taklim' ? 'Kas Majelis Taklim' :
              activeRoleId === 'media' ? 'Media & Dakwah' :
              activeRoleId === 'master' ? 'Panel Master' : activeRoleObj.name
            }}
          </h1>
          <p class="dash-user">{{ store.session.user }} · Kode {{ activeRoleObj.code }}</p>
        </div>

        <!-- ONLY Master Admin gets "Ganti role"! Non-Master roles are 100% locked to their own role. -->
        <div class="dash-head-actions" style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
          <button type="button" class="btn-chip" @click="switchToJamaahView">Ubah ke Mode Jamaah</button>
          <button v-if="isMaster" type="button" class="btn-chip" @click="masterSwitchOpen = true">Ganti role</button>
        </div>
      </header>

      <!-- Master Impersonation Banner (when Master is previewing another role) -->
      <div v-if="isMaster && activeRoleId !== 'master'" class="master-banner">
        <span>Melihat sebagai <b>{{ activeRoleObj.name }}</b></span>
        <button type="button" class="btn-chip" @click="masterSwitchRole('master')">Kembali ke Master</button>
      </div>

      <!-- Role: Bendahara Operasional / Pembangunan -->
      <TreasuryDashboard
        v-if="activeRoleId === 'bendahara_ops'"
        fund-scope="ops"
        :allow-fund-switch="false"
      />
      <TreasuryDashboard
        v-else-if="activeRoleId === 'bendahara_bangun'"
        fund-scope="bangun"
        :allow-fund-switch="false"
      />

      <!-- Role: Bendahara Majelis Taklim (Eksklusif kelola Kas Taklim + Jumat Berkah) -->
      <template v-else-if="activeRoleId === 'bendahara_taklim'">
        <div style="margin-bottom:14px">
          <div class="pill-tabs" role="group">
            <button type="button" data-v="ibu" :aria-pressed="taklimTab === 'kas'" @click="taklimTab = 'kas'">Kas Majelis Taklim</button>
            <button type="button" data-v="ibu" :aria-pressed="taklimTab === 'jumat'" @click="taklimTab = 'jumat'">Jumat Berkah</button>
          </div>
        </div>
        <TreasuryDashboard
          v-if="taklimTab === 'kas'"
          fund-scope="taklim"
          :allow-fund-switch="false"
        />
        <TaklimJumatManager v-else />
      </template>

      <!-- Role: Bagian Media & Dakwah -->
      <template v-else-if="activeRoleId === 'media'">
        <div style="margin-bottom:14px">
          <div class="pill-tabs is-3" role="group">
            <button type="button" :aria-pressed="mediaTab === 'events'" @click="mediaTab = 'events'">Kegiatan</button>
            <button type="button" :aria-pressed="mediaTab === 'posts'" @click="mediaTab = 'posts'">Artikel</button>
            <button type="button" :aria-pressed="mediaTab === 'kabar'" @click="mediaTab = 'kabar'">Kabar</button>
          </div>
        </div>

        <template v-if="mediaTab === 'events'">
          <div class="stat-pair">
            <div class="stat-card"><span>Bapak-bapak</span><b>{{ allUp.filter((e) => e.group === 'bapak').length }}</b></div>
            <div class="stat-card is-ibu"><span>Ibu-ibu</span><b>{{ allUp.filter((e) => e.group === 'ibu').length }}</b></div>
          </div>

          <button type="button" class="btn btn-primary" @click="openEvModal()">
            <span v-html="ic('plus')" />Tambah kajian / acara + poster
          </button>

          <div style="margin-top:16px">
            <div class="pill-tabs is-3" role="group">
              <button type="button" data-v="bapak" :aria-pressed="mediaGrp === 'bapak'" @click="mediaGrp = 'bapak'">Bapak-bapak</button>
              <button type="button" data-v="ibu" :aria-pressed="mediaGrp === 'ibu'" @click="mediaGrp = 'ibu'">Ibu-ibu</button>
              <button type="button" data-v="umum" :aria-pressed="mediaGrp === 'umum'" @click="mediaGrp = 'umum'">Umum</button>
            </div>
          </div>

          <div class="list-card" style="margin-top:12px">
            <article v-for="e in mediaEvents" :key="e.id" class="ev-item">
              <div class="ev-poster-thumb">
                <img :src="getEventPoster(e)" :alt="`Poster ${e.title}`" loading="lazy">
              </div>
              <div class="ev-body">
                <div class="ev-badges">
                  <span class="badge">{{ e.kind }}</span>
                  <span class="badge" :class="e.group === 'ibu' ? 'is-ibu' : (e.group === 'umum' ? 'is-umum' : 'is-bapak')">{{ GRP[e.group] }}</span>
                </div>
                <h3 class="ev-title">{{ e.title }}</h3>
                <p class="ev-speaker">{{ e.speaker }}</p>
                <div class="ev-meta">
                  <span>{{ fmt(e.date, { day: 'numeric', month: 'short' }) }}, {{ e.time }}</span>
                </div>
                <div class="ev-actions">
                  <button type="button" class="ev-btn-edit" @click="openEvModal(e)">Ubah</button>
                  <button type="button" class="ev-btn-del" @click="deleteEv(e)">Hapus</button>
                  <button type="button" class="ev-btn-share" @click="shareEvWa(e)"><span v-html="ic('share')" />Bagikan</button>
                </div>
              </div>
            </article>
            <p v-if="!mediaEvents.length" class="empty-state">Belum ada agenda {{ GRP[mediaGrp] }}</p>
          </div>
        </template>

        <template v-else-if="mediaTab === 'posts'">
          <button type="button" class="btn btn-primary" @click="openPostModal()">
            <span v-html="ic('plus')" />Tulis artikel Mutiara Hati
          </button>

          <div class="sec-head">
            <h2>Artikel terpublikasi</h2>
            <span class="page-sub" style="margin-top:0">{{ sortedPosts.length }} artikel</span>
          </div>

          <div class="list-card">
            <article v-for="p in sortedPosts" :key="p.id" class="ev-item">
              <div class="ev-body">
                <div class="ev-badges">
                  <span class="badge is-bapak">{{ p.tag || 'Mutiara Hati' }}</span>
                  <span class="badge">{{ fmt(p.date, { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
                </div>
                <h3 class="ev-title">{{ p.title }}</h3>
                <p class="ev-speaker">{{ p.author }}</p>
                <p class="ev-desc-preview">{{ p.body }}</p>
                <div class="ev-actions">
                  <button type="button" class="ev-btn-edit" @click="openPostModal(p)">Ubah</button>
                  <button type="button" class="ev-btn-del" @click="deletePost(p)">Hapus</button>
                </div>
              </div>
            </article>
          </div>
        </template>

        <template v-else>
          <div class="sec-head" style="margin-top:4px">
            <h2>Moderasi Kabar Warga</h2>
            <span class="page-sub" style="margin-top:0">{{ store.announcements.filter((a) => a.status === 'pending').length }} menunggu</span>
          </div>
          <div class="list-card">
            <div v-for="a in store.announcements" :key="a.id" class="role-mgmt-row" style="flex-direction:column;align-items:stretch;gap:8px">
              <div class="kabar-top">
                <span class="hc-badge" :class="ANNOUNCEMENT_CATS[a.category]?.badgeClass">{{ ANNOUNCEMENT_CATS[a.category]?.label }}</span>
                <span class="hc-badge" :class="a.status === 'approved' ? 'is-st-done' : 'is-st-progress'">
                  {{ a.status === 'approved' ? 'Publik' : 'Menunggu' }}
                </span>
              </div>
              <b style="font-size:15px">{{ a.title }}</b>
              <span style="font-size:13.5px;color:var(--ink-2);line-height:1.45">{{ a.description }}</span>
              <div class="ev-actions" style="margin-top:4px">
                <button v-if="a.status === 'pending'" type="button" class="ev-btn-edit" @click="setAnnouncementStatus(a.id, 'approved')">Setujui</button>
                <button type="button" class="ev-btn-del" @click="confirmDeleteAnnouncement(a)">Hapus</button>
              </div>
            </div>
            <p v-if="!store.announcements.length" class="empty-state">Belum ada kabar warga</p>
          </div>
        </template>
      </template>

      <!-- Role: Master (Super Admin - All Funds + Moderasi Warga + Role & Access Code Manager) -->
      <template v-else-if="activeRoleId === 'master'">
        <div style="margin-bottom:14px">
          <div class="pill-tabs is-3" role="group">
            <button type="button" :aria-pressed="masterTab === 'kas'" @click="masterTab = 'kas'">Keuangan</button>
            <button type="button" :aria-pressed="masterTab === 'moderasi'" @click="masterTab = 'moderasi'">Moderasi</button>
            <button type="button" :aria-pressed="masterTab === 'roles'" @click="masterTab = 'roles'">Role & Kode</button>
          </div>
        </div>

        <TreasuryDashboard v-if="masterTab === 'kas'" fund-scope="all" :allow-fund-switch="true" />

        <template v-else-if="masterTab === 'moderasi'">
          <div class="sec-head" style="margin-top:4px">
            <h2>Moderasi Kabar Warga</h2>
            <span class="page-sub" style="margin-top:0">{{ store.announcements.filter((a) => a.status === 'pending').length }} menunggu</span>
          </div>
          <div class="list-card">
            <div v-for="a in store.announcements" :key="a.id" class="role-mgmt-row" style="flex-direction:column;align-items:stretch;gap:8px">
              <div class="kabar-top">
                <span class="hc-badge" :class="ANNOUNCEMENT_CATS[a.category]?.badgeClass">{{ ANNOUNCEMENT_CATS[a.category]?.label }}</span>
                <span class="hc-badge" :class="a.status === 'approved' ? 'is-st-done' : 'is-st-progress'">
                  {{ a.status === 'approved' ? 'Publik' : 'Menunggu' }}
                </span>
              </div>
              <b style="font-size:15px">{{ a.title }}</b>
              <span style="font-size:13.5px;color:var(--ink-2);line-height:1.45">{{ a.description }}</span>
              <div class="ev-actions" style="margin-top:4px">
                <button v-if="a.status === 'pending'" type="button" class="ev-btn-edit" @click="setAnnouncementStatus(a.id, 'approved')">Setujui</button>
                <button type="button" class="ev-btn-del" @click="confirmDeleteAnnouncement(a)">Hapus</button>
              </div>
            </div>
            <p v-if="!store.announcements.length" class="empty-state">Belum ada kabar warga</p>
          </div>

          <div class="sec-head">
            <h2>Status Lapor Fasilitas (Marbot)</h2>
          </div>
          <div class="list-card">
            <div v-for="r in store.facility_reports" :key="r.id" class="role-mgmt-row" style="flex-direction:column;align-items:stretch;gap:8px">
              <div class="kabar-top">
                <b>{{ FACILITY_LOCATIONS[r.location] || r.location }}</b>
                <div style="display:inline-flex;align-items:center;gap:6px">
                  <span class="hc-badge" :class="FACILITY_STATUS[r.status]?.badgeClass">{{ FACILITY_STATUS[r.status]?.label }}</span>
                  <button type="button" class="ev-btn-del" @click="confirmDeleteFacility(r)">Hapus</button>
                </div>
              </div>
              <span style="font-size:13.5px;color:var(--ink-2);line-height:1.45">{{ r.note }}</span>
              <div class="apple-segment">
                <button
                  v-for="(meta, stKey) in FACILITY_STATUS"
                  :key="stKey"
                  type="button"
                  :aria-pressed="r.status === stKey"
                  @click="updateFacilityStatus(r.id, stKey)"
                >
                  {{ meta.label }}
                </button>
              </div>
            </div>
            <p v-if="!store.facility_reports.length" class="empty-state">Belum ada laporan fasilitas</p>
          </div>
        </template>

        <template v-else>
          <div class="action-pair" style="margin-top:0">
            <button type="button" class="btn btn-primary" @click="openRoleModal()">
              <span v-html="ic('plus')" />Tambah Role
            </button>
            <button type="button" class="btn btn-ghost" @click="openStaffModal()">
              <span v-html="ic('users')" />Pengurus
            </button>
          </div>

          <div class="sec-head">
            <h2>Daftar role & kode akses ({{ store.roles.length }})</h2>
          </div>
          <div class="list-card">
            <div v-for="r in store.roles" :key="r.id" class="role-mgmt-row">
              <div class="role-mgmt-info">
                <b>{{ r.name }}</b>
                <span>{{ r.desc }}</span>
                <div class="perm-tags">
                  <button type="button" class="code-badge" @click="copyCode(r.code)">
                    <span v-html="ic('key')" />{{ r.code }}
                  </button>
                  <span v-for="pm in r.perms" :key="pm" class="perm-tag">{{ permLabels[pm] || pm }}</span>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end">
                <button type="button" class="ev-btn-edit" @click="openRoleModal(r)">Ubah kode</button>
                <button v-if="!r.builtin" type="button" class="ev-btn-del" @click="deleteRole(r)">Hapus</button>
              </div>
            </div>
          </div>

          <div class="sec-head">
            <h2>Pengurus terdaftar ({{ store.staff.length }})</h2>
          </div>
          <div class="list-card">
            <div v-for="st in store.staff" :key="st.id" class="role-mgmt-row">
              <div class="role-mgmt-info">
                <b>{{ formatSalutation(st.name, st.gender) }}</b>
                <span>{{ st.position || getRoleObj(st.roleId)?.name || 'Pengurus DKM' }}{{ st.contact ? ` · ${st.contact}` : '' }}</span>
                <div>
                  <span v-if="st.hasDashboardAccess && st.roleId" class="staff-access-pill is-dash">
                    Dasbor: {{ getRoleObj(st.roleId)?.name || st.roleId }}
                  </span>
                  <span v-else class="staff-access-pill">
                    Struktural / Non-Dasbor
                  </span>
                </div>
              </div>
              <div style="display:flex;flex-direction:column;gap:4px;align-items:flex-end;flex-shrink:0">
                <button type="button" class="ev-btn-edit" @click="openStaffModal(st)">Ubah</button>
                <button type="button" class="ev-btn-del" @click="deleteStaff(st)">Hapus</button>
              </div>
            </div>
          </div>
        </template>
      </template>

      <!-- Custom Role created by Master -->
      <template v-else>
        <section class="card" style="margin-bottom:14px">
          <b style="font-size:14px">Akses Role Kustom</b>
          <p class="page-sub" style="margin-top:4px">{{ activeRoleObj.desc }}</p>
        </section>
        <TreasuryDashboard v-if="(activeRoleObj.perms || []).some((p) => p.startsWith('kas'))" fund-scope="all" :allow-fund-switch="true" />
        <button v-if="(activeRoleObj.perms || []).includes('kegiatan')" type="button" class="btn btn-primary" style="margin-top:14px" @click="openEvModal()">
          <span v-html="ic('plus')" />Tambah kajian / acara
        </button>
        <button v-if="(activeRoleObj.perms || []).includes('artikel')" type="button" class="btn btn-ghost" style="margin-top:10px" @click="openPostModal()">
          <span v-html="ic('file-text')" />Tulis artikel Mutiara Hati
        </button>
      </template>

      <button type="button" class="btn btn-ghost" style="margin-top:20px" @click="logoutToGuest">Keluar ke Mode Tamu</button>
    </template>

    <!-- Master-Only Role Switcher Sheet -->
    <Teleport to=".app">
    <div v-if="isMaster" class="scrim" :class="{ 'is-open': masterSwitchOpen }" :aria-hidden="!masterSwitchOpen" @click.self="masterSwitchOpen = false">
      <div v-if="masterSwitchOpen" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>Ganti Tampilan Role (Master)</h2>
          <button type="button" class="btn-close" @click="masterSwitchOpen = false" v-html="ic('x')" />
        </div>
        <div class="list-card">
          <button
            v-for="r in store.roles"
            :key="r.id"
            type="button"
            class="role-row"
            @click="masterSwitchRole(r.id); masterSwitchOpen = false"
          >
            <span class="role-ic" v-html="ic(r.icon || 'shield')" />
            <span class="role-info">
              <b>{{ r.name }}</b>
              <span>Kode: {{ r.code }}</span>
            </span>
            <span v-if="activeRoleId === r.id" v-html="ic('check')" style="color:var(--primary)" />
          </button>
        </div>
      </div>
    </div>

    <!-- Sheet: Tambah / Ubah Agenda + 4:5 Poster -->
    <div class="scrim" :class="{ 'is-open': evModal.open }" :aria-hidden="!evModal.open" @click.self="evModal.open = false">
      <div v-if="evModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ evModal.id ? 'Ubah agenda' : 'Tambah kajian atau acara' }}</h2>
          <button type="button" class="btn-close" @click="evModal.open = false" v-html="ic('x')" />
        </div>

        <form novalidate @submit.prevent="submitEv">
          <div class="field" style="margin-top:0">
            <label>Poster kegiatan (rasio 4:5 · 1080 × 1350 px)</label>
            <div class="poster-picker">
              <div class="poster-preview-mini">
                <img v-if="evModal.poster" :src="evModal.poster" alt="Preview poster">
                <div v-else class="poster-placeholder" :class="evModal.group === 'ibu' ? 'is-ibu' : (evModal.group === 'umum' ? 'is-umum' : '')">
                  <span v-html="ic('image')" /><small>Poster<br>4:5</small>
                </div>
              </div>
              <div class="poster-controls">
                <p class="poster-spec">Gunakan placeholder bawaan atau unggah poster 4:5 (1080 × 1350 px).</p>
                <label class="poster-upload-label" for="vue-poster-file">
                  <span v-html="ic('upload')" />Unggah poster
                  <input id="vue-poster-file" type="file" accept="image/*" hidden @change="onPosterUpload">
                </label>
                <div class="poster-presets">
                  <button
                    v-for="pr in POSTER_PRESETS"
                    :key="pr.key"
                    type="button"
                    class="poster-preset-btn"
                    :aria-pressed="evModal.poster === pr.src"
                    @click="evModal.poster = pr.src"
                  >
                    {{ pr.label }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="field">
            <label>Kategori jamaah</label>
            <div class="apple-segment">
              <button v-for="(lbl, k) in GRP" :key="k" type="button" :data-seg-val="k" :aria-pressed="evModal.group === k" @click="evModal.group = k">{{ lbl }}</button>
            </div>
          </div>

          <div class="field">
            <label>Jenis agenda</label>
            <div class="apple-segment">
              <button v-for="(lbl, k) in EV_KINDS" :key="k" type="button" :aria-pressed="evModal.kind === k" @click="evModal.kind = k">{{ lbl }}</button>
            </div>
          </div>

          <div class="field">
            <label>Judul agenda<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="evModal.title" type="text" maxlength="60" placeholder="Contoh: Kajian Tafsir Juz Amma">
          </div>

          <div class="field">
            <label>Pemateri atau penanggung jawab<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="evModal.speaker" type="text" maxlength="44" placeholder="Ust. / Ustzh. ...">
          </div>

          <AppleDateInput id="ev-dt" v-model="evModal.date" label="Tanggal pelaksanaan (ketik HH/BB/TTTT atau kalender)" :min="day(0)" :required="true" />

          <div class="field">
            <label>Waktu<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="evModal.time" type="text" maxlength="24" placeholder="Ba’da Maghrib atau 09.00 WIB">
          </div>

          <div class="field">
            <label>Lokasi<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="evModal.place" type="text" maxlength="40" placeholder="Ruang Utama">
          </div>

          <div class="field">
            <label>Ringkasan materi / catatan (opsional)</label>
            <textarea v-model="evModal.desc" maxlength="260" placeholder="Catatan untuk jamaah..." />
          </div>

          <p class="err-msg" role="alert">{{ evModal.err }}</p>
          <button type="submit" class="btn btn-primary">Simpan agenda</button>
        </form>
      </div>
    </div>

    <!-- Sheet: Artikel Mutiara Hati -->
    <div class="scrim" :class="{ 'is-open': postModal.open }" :aria-hidden="!postModal.open" @click.self="postModal.open = false">
      <div v-if="postModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ postModal.id ? 'Ubah artikel' : 'Tulis artikel Mutiara Hati' }}</h2>
          <button type="button" class="btn-close" @click="postModal.open = false" v-html="ic('x')" />
        </div>
        <form novalidate @submit.prevent="submitPost">
          <div class="field" style="margin-top:0">
            <label>Judul artikel<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="postModal.title" type="text" maxlength="80" placeholder="Judul tulisan">
          </div>
          <div class="field">
            <label>Kategori</label>
            <div class="apple-segment">
              <button v-for="t in ['Mutiara Hati', 'Tausiyah', 'Info DKM']" :key="t" type="button" :aria-pressed="postModal.tag === t" @click="postModal.tag = t">{{ t }}</button>
            </div>
          </div>
          <div class="field">
            <label>Penulis</label>
            <input v-model="postModal.author" type="text" maxlength="44">
          </div>
          <div class="field">
            <label>Isi tulisan<span class="req-star" aria-hidden="true">*</span></label>
            <textarea v-model="postModal.body" style="min-height:150px" maxlength="2000" placeholder="Tulis renungan di sini..." />
          </div>
          <p class="err-msg" role="alert">{{ postModal.err }}</p>
          <button type="submit" class="btn btn-primary">Terbitkan artikel</button>
        </form>
      </div>
    </div>

    <!-- Sheet: Master Add / Edit Role + Access Code -->
    <div class="scrim" :class="{ 'is-open': roleModal.open }" :aria-hidden="!roleModal.open" @click.self="roleModal.open = false">
      <div v-if="roleModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ roleModal.id ? 'Ubah Kode & Role' : 'Tambah Role Baru' }}</h2>
          <button type="button" class="btn-close" @click="roleModal.open = false" v-html="ic('x')" />
        </div>
        <form novalidate @submit.prevent="submitRole">
          <div class="field" style="margin-top:0">
            <label>Nama role<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="roleModal.name" type="text" maxlength="40" placeholder="Contoh: Koordinator TPQ">
          </div>
          <div class="field">
            <label>Kode Akses Unik<span class="req-star" aria-hidden="true">*</span></label>
            <input v-model="roleModal.code" type="text" maxlength="20" style="text-transform:uppercase;letter-spacing:0.06em;font-weight:600" placeholder="Contoh: TPQ-2026">
          </div>
          <div class="field">
            <label>Deskripsi tugas</label>
            <input v-model="roleModal.desc" type="text" maxlength="70" placeholder="Ringkasan tanggung jawab">
          </div>
          <div v-if="!roleModal.id" class="field">
            <label>Hak akses modul</label>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
              <label class="wa-check" style="margin-top:0"><input type="checkbox" :checked="roleModal.perms.includes('kas_all')" @change="togglePerm('kas_all')"><span>Akses keuangan & pencatatan kas</span></label>
              <label class="wa-check" style="margin-top:0"><input type="checkbox" :checked="roleModal.perms.includes('kegiatan')" @change="togglePerm('kegiatan')"><span>Kelola kajian, acara & poster</span></label>
              <label class="wa-check" style="margin-top:0"><input type="checkbox" :checked="roleModal.perms.includes('artikel')" @change="togglePerm('artikel')"><span>Kelola artikel Mutiara Hati</span></label>
            </div>
          </div>
          <p class="err-msg" role="alert">{{ roleModal.err }}</p>
          <button type="submit" class="btn btn-primary">Simpan role</button>
        </form>
      </div>
    </div>

    <!-- Sheet: Master Add / Edit Staff (Dashboard OR Non-Dashboard Structural Staff) -->
    <div class="scrim" :class="{ 'is-open': staffModal.open }" :aria-hidden="!staffModal.open" @click.self="staffModal.open = false">
      <div v-if="staffModal.open" class="sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle" />
        <div class="sheet-head">
          <h2>{{ staffModal.id ? 'Ubah Pengurus DKM' : 'Tambah Pengurus DKM' }}</h2>
          <button type="button" class="btn-close" @click="staffModal.open = false" v-html="ic('x')" />
        </div>
        <form novalidate @submit.prevent="submitStaff">
          <div class="field" style="margin-top:0">
            <label for="st-name">Nama pengurus<span class="req-star" aria-hidden="true">*</span></label>
            <input id="st-name" v-model="staffModal.name" type="text" maxlength="44" placeholder="Contoh: Rahmat Hidayat">
          </div>

          <div class="field">
            <label>Jenis kelamin<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-segment seg-tall" role="group">
              <button type="button" :aria-pressed="staffModal.gender === 'pria'" @click="staffModal.gender = 'pria'">Pria (Bpk.)</button>
              <button type="button" data-seg-val="ibu" :aria-pressed="staffModal.gender === 'wanita'" @click="staffModal.gender = 'wanita'">Wanita (Ibu)</button>
            </div>
          </div>

          <div class="field">
            <label for="st-pos">Jabatan / bidang tugas<span class="req-star" aria-hidden="true">*</span></label>
            <input id="st-pos" v-model="staffModal.position" type="text" maxlength="50" placeholder="Contoh: Bagian Konsumsi, Ketua TPQ, Ketua Panitia Kurban">
            <div class="presets" style="margin-top:8px">
              <button v-for="pos in STAFF_POSITION_PRESETS" :key="pos" type="button" @click="staffModal.position = pos">
                {{ pos }}
              </button>
            </div>
          </div>

          <div class="field">
            <label for="st-contact">Nomor HP / WhatsApp (opsional)</label>
            <input id="st-contact" v-model="staffModal.contact" type="text" maxlength="44" placeholder="0812xxxxxxxx">
          </div>

          <div class="field">
            <label>Akses dasbor aplikasi</label>
            <div class="apple-segment seg-tall" role="group">
              <button type="button" :aria-pressed="!staffModal.hasDashboardAccess" @click="staffModal.hasDashboardAccess = false">Tanpa Dasbor</button>
              <button type="button" :aria-pressed="staffModal.hasDashboardAccess" @click="staffModal.hasDashboardAccess = true">Akses Dasbor</button>
            </div>
            <p class="form-helper-note" style="margin-top:6px">
              {{ staffModal.hasDashboardAccess ? 'Pengurus dapat masuk dasbor menggunakan kode akses role yang dipilih.' : 'Pengurus hanya tercatat di struktur DKM (contoh: Konsumsi, Ketua TPQ, Ketua MT, Panitia Kurban) tanpa akses dasbor.' }}
            </p>
          </div>

          <div v-if="staffModal.hasDashboardAccess" class="field">
            <label>Tetapkan role dasbor<span class="req-star" aria-hidden="true">*</span></label>
            <div class="apple-option-grid">
              <button
                v-for="r in store.roles"
                :key="r.id"
                type="button"
                class="apple-option-chip"
                :aria-pressed="staffModal.roleId === r.id"
                @click="staffModal.roleId = r.id"
              >
                {{ r.name }}
              </button>
            </div>
          </div>

          <p class="err-msg" role="alert">{{ staffModal.err }}</p>
          <button type="submit" class="btn btn-primary touch-cta">
            {{ staffModal.id ? 'Simpan perubahan' : 'Simpan pengurus' }}
          </button>
        </form>
      </div>
    </div>
    </Teleport>
  </div>
</template>

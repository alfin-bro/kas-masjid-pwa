<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { store, formatSalutation, getRoleObj, openInfaq } from '../stores/appStore';
import { fmt } from '../utils/format';
import { ic } from '../data/icons';

const router = useRouter();
const sortedPosts = computed(() => [...store.posts].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id));
</script>

<template>
  <div>
    <section class="masjid-hero-card">
      <img src="/assets/masjid-hero.jpg" alt="Masjid Babul Jannah Mustika Park Place">
      <div class="masjid-hero-scrim">
        <h1>Masjid Babul Jannah</h1>
        <p>Mustika Park Place, Setu - Bekasi · Transparan & Memakmurkan</p>
      </div>
    </section>

    <div class="sec-head">
      <h2>Mutiara hati & artikel</h2>
    </div>
    <div class="list-card">
      <button
        v-for="post in sortedPosts"
        :key="post.id"
        type="button"
        class="blog-row"
        @click="router.push(`/mutiara-hati/${post.id}`)"
      >
        <div class="blog-body">
          <b>{{ post.title }}</b>
          <span>{{ fmt(post.date, { day: 'numeric', month: 'short', year: 'numeric' }) }} · {{ post.author }}</span>
          <span class="blog-like-mini" :class="{ 'is-liked': store.likedPosts.includes(post.id) }">
            <span v-html="ic(store.likedPosts.includes(post.id) ? 'heart-fill' : 'heart')" />
            {{ (post.likes || 12) + (store.likedPosts.includes(post.id) ? 1 : 0) }} suka
          </span>
        </div>
        <span v-html="ic('chevron-right')" />
      </button>
    </div>

    <div class="sec-head">
      <h2>Susunan kepengurusan DKM</h2>
    </div>
    <div class="list-card">
      <div v-for="st in store.staff" :key="st.id" class="dkm-row">
        <b>{{ st.position || getRoleObj(st.roleId)?.name || 'Pengurus DKM' }}</b>
        <span>{{ formatSalutation(st.name, st.gender) }}</span>
      </div>
    </div>

    <section class="card" style="margin-top:16px">
      <div class="cashflow-top">
        <div>
          <b style="font-size:15px">Infaq & Wakaf Masjid</b>
          <p class="page-sub" style="margin-top:3px">Salurkan donasi operasional maupun pembangunan secara transparan</p>
        </div>
      </div>
      <button type="button" class="btn btn-primary touch-cta" style="margin-top:12px" @click="openInfaq('ops')">
        <span v-html="ic('qr-code')" />Salurkan Infaq
      </button>
    </section>
  </div>
</template>

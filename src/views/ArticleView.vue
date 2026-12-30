<script setup>
import { computed, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { store, toggleLikePost, toggleSavePost, showToast } from '../stores/appStore';
import { fmt } from '../utils/format';
import { updateSeoMeta, DEFAULT_OG_IMAGE } from '../utils/seo';
import { ic } from '../data/icons';

const route = useRoute();
const router = useRouter();

const post = computed(() => store.posts.find((p) => String(p.id) === String(route.params.id)) || store.posts[0]);
const liked = computed(() => post.value && store.likedPosts.includes(post.value.id));
const saved = computed(() => post.value && store.savedPosts.includes(post.value.id));
const likeCount = computed(() => (post.value?.likes || 12) + (liked.value ? 1 : 0));
const paragraphs = computed(() => String(post.value?.body || '').split(/\n\s*\n/).filter(Boolean));
const readMins = computed(() => Math.max(1, Math.round(String(post.value?.body || '').split(/\s+/).length / 130)));

watchEffect(() => {
  if (!post.value) return;
  updateSeoMeta({
    title: `${post.value.title} - Mutiara Hati Masjid Babul Jannah`,
    description: String(post.value.body || '').replace(/\s+/g, ' ').slice(0, 155),
    path: `/mutiara-hati/${post.value.id}`,
    image: post.value.cover || DEFAULT_OG_IMAGE,
    imageAlt: post.value.title,
    type: 'article'
  });
});

function sharePost() {
  if (!post.value) return;
  const msg = [`*${post.value.title}*`, `${post.value.tag || 'Mutiara Hati'} - Masjid Babul Jannah`, '', post.value.body.slice(0, 240) + '...', '', `${location.origin}/mutiara-hati/${post.value.id}`].join('\n');
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(msg).catch(() => {});
  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  showToast('Artikel disalin & siap dibagikan');
}
</script>

<template>
  <div v-if="post" class="screen-push">
    <div class="sub-topbar">
      <button type="button" class="back-btn" @click="router.push('/masjid')"><span v-html="ic('chevron-left')" />Kembali</button>
      <span class="badge is-bapak">{{ post.tag || 'Mutiara Hati' }}</span>
    </div>

    <img v-if="post.cover" class="reader-cover" :src="post.cover" :alt="post.title">

    <h1 class="reader-title">{{ post.title }}</h1>
    <div class="reader-meta">
      <span>{{ post.author }}</span>
      <span>·</span>
      <span>{{ fmt(post.date, { day: 'numeric', month: 'long', year: 'numeric' }) }}</span>
      <span>·</span>
      <span>{{ readMins }} mnt baca</span>
    </div>

    <article class="reader-card">
      <div class="reader-prose">
        <p v-for="(p, idx) in paragraphs" :key="idx">{{ p }}</p>
      </div>
    </article>

    <div class="engage-bar">
      <button type="button" class="like-btn" :aria-pressed="liked" @click="toggleLikePost(post.id)">
        <span v-html="ic(liked ? 'heart-fill' : 'heart')" />
        <span>{{ liked ? 'Disukai' : 'Suka' }} · {{ likeCount }}</span>
      </button>
      <button type="button" class="ev-save-btn" :aria-pressed="saved" style="width:42px;height:42px" aria-label="Simpan" @click="toggleSavePost(post.id)" v-html="ic(saved ? 'bookmark-fill' : 'bookmark')" />
      <button type="button" class="ev-save-btn" style="width:42px;height:42px" aria-label="Bagikan" @click="sharePost" v-html="ic('share')" />
    </div>
  </div>
</template>

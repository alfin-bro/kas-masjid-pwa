<script setup>
import { ui, closeConfirm, runConfirm } from '../stores/appStore';
import { ic } from '../data/icons';
</script>

<template>
  <div
    class="scrim confirm-scrim"
    :class="{ 'is-open': ui.confirmModal.open }"
    :aria-hidden="!ui.confirmModal.open"
    @click.self="closeConfirm"
  >
    <div
      v-if="ui.confirmModal.open"
      class="sheet confirm-modal-sheet"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-desc"
    >
      <div class="sheet-handle" />

      <div class="confirm-modal-head">
        <span class="confirm-crest" v-html="ic('trash')" />
        <h2 id="confirm-modal-title">{{ ui.confirmModal.title }}</h2>
      </div>

      <div v-if="ui.confirmModal.itemLabel" class="confirm-item-box">
        {{ ui.confirmModal.itemLabel }}
      </div>

      <p id="confirm-modal-desc" class="confirm-modal-desc">
        {{ ui.confirmModal.message }}
      </p>

      <div class="confirm-modal-actions">
        <button type="button" class="btn btn-ghost touch-cta" @click="closeConfirm">
          {{ ui.confirmModal.cancelLabel || 'Batal' }}
        </button>
        <button type="button" class="btn btn-out touch-cta" @click="runConfirm">
          {{ ui.confirmModal.confirmLabel || 'Ya, Hapus' }}
        </button>
      </div>
    </div>
  </div>
</template>

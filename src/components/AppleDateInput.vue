<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { isoToDisplay, displayToIso, day, at, pad2 } from '../utils/format';
import { ic } from '../data/icons';

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Tanggal' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  id: { type: String, default: 'date-field' },
  required: { type: Boolean, default: false }
});
const emit = defineEmits(['update:modelValue']);

const textVal = ref(isoToDisplay(props.modelValue));
const open = ref(false);
const calRef = ref(null);
const initD = at(props.modelValue || day(0));
const viewYear = ref(initD.getFullYear());
const viewMonth = ref(initD.getMonth());

function toggleCal() {
  open.value = !open.value;
  if (open.value) {
    nextTick(() => calRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
  }
}

watch(() => props.modelValue, (val) => {
  if (val && displayToIso(textVal.value) !== val) {
    textVal.value = isoToDisplay(val);
    const d = at(val);
    viewYear.value = d.getFullYear();
    viewMonth.value = d.getMonth();
  }
});

function onManualInput(e) {
  let digits = e.target.value.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 4) textVal.value = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
  else if (digits.length > 2) textVal.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
  else textVal.value = digits;

  const parsed = displayToIso(textVal.value);
  if (parsed) {
    emit('update:modelValue', parsed);
    const d = at(parsed);
    viewYear.value = d.getFullYear();
    viewMonth.value = d.getMonth();
  } else {
    emit('update:modelValue', '');
  }
}

const monthTitle = computed(() =>
  new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
);

const cells = computed(() => {
  const firstDay = new Date(viewYear.value, viewMonth.value, 1).getDay();
  const count = new Date(viewYear.value, viewMonth.value + 1, 0).getDate();
  const todayIso = day(0);
  const out = [];
  for (let i = 0; i < firstDay; i++) out.push({ empty: true });
  for (let d = 1; d <= count; d++) {
    const cur = `${viewYear.value}-${pad2(viewMonth.value + 1)}-${pad2(d)}`;
    const disabled = (props.min && cur < props.min) || (props.max && cur > props.max);
    out.push({ day: d, iso: cur, disabled, isToday: cur === todayIso, isSelected: cur === props.modelValue });
  }
  return out;
});

const canToday = computed(() => (!props.min || day(0) >= props.min) && (!props.max || day(0) <= props.max));
const canTomorrow = computed(() => (!props.min || day(1) >= props.min) && (!props.max || day(1) <= props.max));

function stepMonth(delta) {
  viewMonth.value += delta;
  if (viewMonth.value < 0) { viewMonth.value = 11; viewYear.value -= 1; }
  if (viewMonth.value > 11) { viewMonth.value = 0; viewYear.value += 1; }
}

function pick(isoStr) {
  textVal.value = isoToDisplay(isoStr);
  emit('update:modelValue', isoStr);
  open.value = false;
}
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}<span v-if="required" class="req-star" aria-hidden="true">*</span></label>
    <div class="date-combo">
      <input
        :id="id"
        type="text"
        inputmode="numeric"
        maxlength="10"
        :value="textVal"
        placeholder="HH/BB/TTTT"
        autocomplete="off"
        @input="onManualInput"
      >
      <button type="button" class="date-cal-btn" aria-label="Buka kalender" @click="toggleCal" v-html="ic('calendar-days')" />
    </div>
    <div v-if="open" ref="calRef" class="apple-cal">
      <div class="cal-head">
        <span class="cal-month">{{ monthTitle }}</span>
        <div class="cal-nav">
          <button type="button" aria-label="Bulan sebelumnya" @click="stepMonth(-1)" v-html="ic('chevron-left')" />
          <button type="button" aria-label="Bulan berikutnya" @click="stepMonth(1)" v-html="ic('chevron-right')" />
        </div>
      </div>
      <div class="cal-weekdays">
        <span>Min</span><span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span>
      </div>
      <div class="cal-days">
        <template v-for="(c, idx) in cells" :key="idx">
          <span v-if="c.empty" />
          <button
            v-else
            type="button"
            class="cal-day"
            :class="{ 'is-today': c.isToday, 'is-selected': c.isSelected }"
            :disabled="c.disabled"
            @click="pick(c.iso)"
          >
            {{ c.day }}
          </button>
        </template>
      </div>
      <div class="cal-quick">
        <button v-if="canToday" type="button" @click="pick(day(0))">Hari ini</button>
        <button v-if="canTomorrow" type="button" @click="pick(day(1))">Besok</button>
      </div>
    </div>
  </div>
</template>

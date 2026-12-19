<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import QRCode from 'qrcode'
import type { Room, Result } from '../model'
import { link } from '../state'
import ResultChart from './ResultChart.vue'
const props = defineProps<{ room: Room; result: Result; example?: boolean }>()
const qr = ref('')
const c = computed(() => props.room.current)
const q = computed(() => c.value?.question)
const title = computed(() => props.room.title.trim().split(/\s+/))
watch(
  () => props.room.session,
  async (session, _, clean) => {
    if (props.example) return
    let valid = true
    clean(() => {
      valid = false
    })
    const code = await QRCode.toDataURL(link('join', session), {
      margin: 4,
      scale: 28,
      errorCorrectionLevel: 'M',
      color: { dark: '#101128', light: '#ffffff' },
    })
    if (valid) qr.value = code
  },
  { immediate: true },
)
</script>
<template>
  <section class="projector" :class="'theme' + room.theme">
    <div v-if="!c || room.pause || room.qr === 'large'" class="lobby">
      <div class="invite">
        <div class="statusline">
          <span class="dot" />{{
            room.pause
              ? 'Es geht gleich weiter'
              : !c
                ? 'Gleich geht’s los'
                : c.open
                  ? 'Abstimmung läuft'
                  : 'Abstimmung geschlossen'
          }}
        </div>
        <h2 :class="{ long: room.title.length > 20, longer: room.title.length > 40 }">
          {{ title.slice(0, -1).join(' ') }} <span>{{ title.at(-1) }}</span>
        </h2>
        <div class="scan-instructions">
          <strong>QR-Code scannen &amp; mitmachen</strong>
          <p>Einmal für alle Fragen. Ohne Anmeldung.</p>
        </div>
      </div>
      <img v-if="qr" :src="qr" alt="QR-Code zur Teilnahme" class="qr" />
    </div>
    <div v-else-if="c && q" class="deck" :class="{ dense: q.options.length > 5 || q.text.length > 95 }">
      <div class="between">
        <span>Frage {{ c.position + 1 }} von {{ room.total }}</span
        ><span class="mint">{{
          example ? 'Beispieldaten' : c.open ? 'Abstimmung offen' : 'Abstimmung geschlossen'
        }}</span>
      </div>
      <div class="deckbody" :class="{ centered: q.type === 'cloud' }">
        <h2 :class="{ long: q.text.length > 65 }">{{ q.text || 'Deine Frage' }}</h2>
        <ResultChart v-if="c.visible" :question="q" :result="result" />
        <p v-else-if="q.type === 'cloud' && c.open">Ihr könnt mehrere Begriffe nacheinander senden.</p>
        <p v-else-if="q.type === 'cloud'">Die Abstimmung ist beendet.</p>
        <div v-else-if="q.type === 'scale'" class="between scale">
          <span>Gar nicht</span> 1 · 2 · 3 · 4 · 5 <span>Sehr</span>
        </div>
        <div v-else class="answers">
          <div class="answer" v-for="(opt, i) in q.options" :key="i">
            <b>{{ String.fromCharCode(65 + i) }}</b
            >{{ opt }}
          </div>
        </div>
      </div>
      <div class="between">
        <span>{{ result.count }} {{ result.count === 1 ? 'Abgabe' : 'Abgaben' }}</span>
        <div class="row" v-if="room.qr === 'small' && qr">
          Mitmachen <img :src="qr" class="qr" alt="QR-Code zur Teilnahme" />
        </div>
      </div>
    </div>
  </section>
</template>

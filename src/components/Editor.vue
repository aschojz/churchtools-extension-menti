<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import {
  issue,
  types,
  themes,
  newQuestion,
  surveySchema,
  type Survey,
  type Question,
  type Stored,
  type Room,
  type Result,
} from '../model'
import { saveTemplate } from '../utils/kv-store'
import { working, describe } from '../state'
import Projector from './Projector.vue'
const props = defineProps<{ item: Stored<Survey>; active: boolean; inUse: boolean }>()
const emit = defineEmits<{ saved: []; start: [Stored<Survey>] }>()
const draft = ref(surveySchema.parse(props.item))
const selected = ref(0),
  mode = ref<'screen' | 'phone'>('screen'),
  adding = ref(false)
const q = computed(() => draft.value.questions[selected.value]!)
const invalid = computed(() => issue(draft.value))
const saved = ref(JSON.stringify(draft.value)),
  status = ref('Gespeichert'),
  failure = ref('')
const dirty = computed(() => saved.value !== JSON.stringify(draft.value))
let timer: ReturnType<typeof setTimeout>, writing: Promise<boolean> | undefined
async function flush(): Promise<boolean> {
  clearTimeout(timer)
  if (writing) {
    if (!(await writing)) return false
    return flush()
  }
  if (!dirty.value) {
    status.value = 'Gespeichert'
    failure.value = ''
    return true
  }
  const snapshot = JSON.stringify(draft.value)
  status.value = 'Speichert …'
  failure.value = ''
  writing = saveTemplate(JSON.parse(snapshot), props.item.id)
    .then(() => {
      saved.value = snapshot
      status.value = 'Gespeichert'
      emit('saved')
      return true
    })
    .catch((e) => {
      status.value = 'Nicht gespeichert'
      failure.value = describe(e)
      return false
    })
    .finally(() => {
      writing = undefined
    })
  if (!(await writing)) return false
  return dirty.value ? flush() : true
}
watch(
  draft,
  () => {
    clearTimeout(timer)
    status.value = 'Änderungen …'
    timer = setTimeout(flush, 650)
  },
  { deep: true },
)
const leave = async () => (await flush()) || confirm('Nicht gespeicherte Änderungen verwerfen?')
onBeforeRouteLeave(leave)
onBeforeRouteUpdate(leave)
function warn(e: BeforeUnloadEvent) {
  if (dirty.value) {
    e.preventDefault()
    e.returnValue = true
  }
}
window.addEventListener('beforeunload', warn)
onBeforeUnmount(() => {
  clearTimeout(timer)
  window.removeEventListener('beforeunload', warn)
})
function selectQuestion(index: number) {
  selected.value = index
  adding.value = false
}
function add(kind: Question['type']) {
  draft.value.questions.push(newQuestion(kind))
  selected.value = draft.value.questions.length - 1
  adding.value = false
}
function changeType(e: Event) {
  const kind = (e.target as HTMLSelectElement).value as Question['type']
  const previous = q.value
  if (
    previous.options.some((o) => o.trim()) &&
    !['single', 'multi'].includes(kind) &&
    !confirm('Antwortoptionen für den neuen Fragetyp verwerfen?')
  ) {
    ;(e.target as HTMLSelectElement).value = previous.type
    return
  }
  const next = newQuestion(kind)
  next.text = previous.text
  if (next.options.length && previous.options.length) next.options = previous.options
  draft.value.questions[selected.value] = next
}
function move(step: number) {
  const list = draft.value.questions
  list.splice(selected.value + step, 0, ...list.splice(selected.value, 1))
  selected.value += step
}
function duplicate() {
  draft.value.questions.splice(selected.value + 1, 0, JSON.parse(JSON.stringify(q.value)))
  selected.value++
}
function remove() {
  if (!confirm('Diese Frage wirklich löschen?')) return
  draft.value.questions.splice(selected.value, 1)
  selected.value = Math.min(selected.value, draft.value.questions.length - 1)
}
function removeOption(i: number) {
  q.value.options.splice(i, 1)
  q.value.limit = Math.min(q.value.limit, q.value.options.length)
}
async function launch() {
  if (!invalid.value && (await flush())) emit('start', { ...draft.value, id: props.item.id })
}
const example = computed<Room>(() => ({
  session: '',
  revision: '',
  title: draft.value.title,
  total: draft.value.questions.length,
  theme: draft.value.theme,
  qr: 'hidden',
  pause: false,
  current: { round: '', position: selected.value, question: q.value, open: true, visible: true },
}))
const sample = computed<Result>(() => {
  const counts =
    q.value.type === 'scale' ? [2, 3, 4, 10, 12] : q.value.options.map((_, i) => Math.max(1, 12 - i * 2))
  return {
    count: q.value.type === 'cloud' ? 44 : counts.reduce((sum, n) => sum + n, 0),
    counts,
    words: [
      ['Gemeinschaft', 15],
      ['Freude', 8],
      ['Familie', 6],
      ['Hoffnung', 4],
      ['Vertrauen', 4],
      ['Musik', 3],
      ['Lachen', 2],
      ['Begegnung', 2],
    ],
  }
})
</script>
<template>
  <div class="between">
    <div class="row grow">
      <RouterLink to="/" class="button plain" aria-label="Zur Übersicht"
        ><UIcon name="i-lucide-arrow-left"
      /></RouterLink>
      <input
        v-model="draft.title"
        aria-label="Titel der Umfrage"
        maxlength="70"
        class="title"
        placeholder="Titel der Umfrage"
      />
    </div>
    <div class="row">
      <small role="status">{{ status }}</small
      ><RouterLink v-if="active" class="button" to="/moderate">Zur Moderation</RouterLink>
      <button v-else class="primary" :disabled="working || !!invalid" @click="launch">
        <UIcon name="i-lucide-play" />Durchführen
      </button>
    </div>
  </div>
  <div v-if="failure" class="error" role="alert">
    {{ failure }} <button @click="flush()">Erneut versuchen</button>
  </div>
  <div v-if="inUse" class="callout">
    Diese Vorlage wird gerade verwendet. Änderungen gelten ab der nächsten Durchführung.
  </div>
  <div class="editor">
    <aside class="rail stack">
      <div class="between">
        <h3>Fragen</h3>
        <small>{{ draft.questions.length }}</small>
      </div>
      <div class="question-list">
        <button
          class="qrow stack"
          v-for="(question, i) in draft.questions"
          :key="i"
          :aria-pressed="selected === i"
          @click="selectQuestion(i)"
        >
          <span class="between"
            ><span class="row"
              ><span class="type" :class="question.type"
                ><UIcon v-if="question.type === 'cloud'" name="i-lucide-cloud" /><UIcon
                  v-else-if="question.type === 'scale'"
                  name="i-lucide-sliders-horizontal" /><UIcon
                  v-else-if="question.type === 'multi'"
                  name="i-lucide-list-checks" /><UIcon v-else name="i-lucide-circle-dot" /></span
              >{{ types[question.type] }}</span
            ><small>{{ i + 1 }}</small></span
          >
          <span>{{ question.text || 'Neue Frage' }}</span>
        </button>
      </div>
      <button class="light" @click="adding = !adding">
        {{ adding ? 'Abbrechen' : '+ Frage hinzufügen' }}
      </button>
      <template v-if="adding"
        ><button v-for="(label, kind) in types" :key="kind" @click="add(kind)">{{ label }}</button></template
      >
    </aside>
    <section class="stack preview">
      <div class="between">
        <h3>Vorschau</h3>
        <div class="segment">
          <button :aria-pressed="mode === 'screen'" @click="mode = 'screen'">
            <UIcon name="i-lucide-monitor" />Beamer</button
          ><button :aria-pressed="mode === 'phone'" @click="mode = 'phone'">
            <UIcon name="i-lucide-smartphone" />Handy
          </button>
        </div>
      </div>
      <Projector v-if="mode === 'screen'" :room="example" :result="sample" example />
      <div v-else class="phone stack">
        <small>Frage {{ selected + 1 }} von {{ draft.questions.length }}</small>
        <h3>{{ q.text || 'Deine Frage' }}</h3>
        <template v-if="q.type === 'cloud'">
          <p>Du kannst mehrere Begriffe nacheinander senden.</p>
          <div class="field">Dein Begriff</div>
        </template>
        <div v-else-if="q.type === 'scale'" class="field">1　2　3　4　5</div>
        <template v-else
          ><div class="field" v-for="(o, i) in q.options" :key="i">
            {{ o || 'Option ' + (i + 1) }}
          </div></template
        ><button class="primary" disabled>Absenden</button>
      </div>
      <small>Beispielansicht · Nur für dich sichtbar</small>
    </section>
    <section class="panel pad settings stack">
      <select aria-label="Fragetyp" :class="['type', q.type]" :value="q.type" @change="changeType">
        <option v-for="(label, kind) in types" :key="kind" :value="kind">{{ label }}</option>
      </select>
      <label
        >Fragetext<textarea v-model="q.text" maxlength="160" placeholder="Was möchtest du fragen?" rows="3" />
      </label>
      <template v-if="q.options.length">
        <strong>Antwortoptionen</strong>
        <div v-for="(_, i) in q.options" :key="i" class="line">
          <input
            v-model="q.options[i]"
            :placeholder="'Option ' + (i + 1)"
            :aria-label="'Option ' + (i + 1)"
            maxlength="60"
          /><button
            class="plain"
            :aria-label="'Option ' + (i + 1) + ' löschen'"
            :disabled="q.options.length < 3"
            @click="removeOption(i)"
          >
            ×
          </button>
        </div>
        <button v-if="q.options.length < 10" @click="q.options.push('')">Option ergänzen</button>
      </template>
      <label v-if="q.type === 'multi'"
        >Maximale Auswahl
        <select v-model.number="q.limit">
          <option v-for="n in q.options.length" :key="n" :value="n">{{ n }}</option>
        </select></label
      >
      <p v-if="q.type === 'cloud'">
        Solange die Frage offen ist, können alle beliebig viele Begriffe einzeln senden.
      </p>
      <p v-if="q.type === 'scale'">1 (gar nicht) bis 5 (sehr)</p>
      <hr />
      <label class="toggle">Ergebnis sofort zeigen<input type="checkbox" v-model="q.show" /></label>
      <label v-if="q.type === 'cloud'" class="toggle"
        >Begriffe vorab prüfen<input type="checkbox" v-model="q.review"
      /></label>
      <hr />
      <b>Beamerfarben</b>
      <div class="row">
        <button
          v-for="(name, i) in themes"
          :key="name"
          class="swatch"
          :class="'theme' + i"
          :aria-label="name"
          :aria-pressed="draft.theme === i"
          @click="draft.theme = i"
        >
          <UIcon v-if="draft.theme === i" name="i-lucide-check" />
        </button>
      </div>
      <hr />
      <div class="between">
        <div class="row">
          <button class="plain" aria-label="Frage nach oben" :disabled="selected === 0" @click="move(-1)">
            <UIcon name="i-lucide-arrow-up" />
          </button>
          <button
            class="plain"
            aria-label="Frage nach unten"
            :disabled="selected === draft.questions.length - 1"
            @click="move(1)"
          >
            <UIcon name="i-lucide-arrow-down" />
          </button>
          <button class="plain" aria-label="Frage duplizieren" @click="duplicate">
            <UIcon name="i-lucide-copy" />
          </button>
        </div>
        <button
          class="danger plain"
          aria-label="Frage löschen"
          :disabled="draft.questions.length === 1"
          @click="remove"
        >
          <UIcon name="i-lucide-trash-2" />
        </button>
      </div>
    </section>
  </div>
  <p v-if="invalid" class="error" role="status">{{ invalid }}</p>
</template>

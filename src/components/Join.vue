<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useRoom, describe } from '../state'
import { submit, key } from '../utils/kv-store'
import { uid, validAnswer, type Vote } from '../model'
const route = useRoute()
const { data, isError, refetch, isPending } = useRoom(String(route.params.session))
const room = computed(() => (data.value?.session === route.params.session ? data.value : null))
const current = computed(() => room.value?.current)
const q = computed(() => current.value?.question)
const termInput = ref<HTMLInputElement>()
const term = ref('')
const lastTerm = ref('')
const choices = ref<number[]>([]),
  sent = ref(false),
  sending = ref(false),
  error = ref('')
let submission = ''
const storageKey = (round: string) => key + ':vote:' + round
watch(
  () => current.value?.round,
  (id) => {
    choices.value = []
    term.value = ''
    lastTerm.value = ''
    error.value = ''
    sent.value = false
    submission = uid()
    if (id && q.value?.type !== 'cloud')
      try {
        const token = localStorage.getItem(storageKey(id))
        if (token === 'done') sent.value = true
        else if (token) submission = token
      } catch {
        /* Local storage may be blocked. */
      }
  },
  { immediate: true },
)
const answer = computed(() => (q.value?.type === 'cloud' ? [term.value.trim()] : choices.value))
function choose(i: number) {
  if (q.value?.type !== 'multi') {
    choices.value = [i]
    return
  }
  if (choices.value.includes(i)) choices.value = choices.value.filter((n) => n !== i)
  else if (choices.value.length < q.value.limit) choices.value.push(i)
}
async function send() {
  const c = current.value
  if (!c?.open || sending.value || sent.value || !validAnswer(c.question, answer.value)) return
  const vote: Vote = { round: c.round, submission, answer: [...answer.value] }
  const cloud = c.question.type === 'cloud'
  sending.value = true
  error.value = ''
  try {
    if (!cloud) {
      try {
        localStorage.setItem(storageKey(c.round), submission)
      } catch {}
    }
    await submit(vote)
    if (cloud) {
      if (current.value?.round !== c.round) return
      lastTerm.value = term.value.trim()
      term.value = ''
      submission = uid()
    } else {
      if (current.value?.round === c.round) sent.value = true
      try {
        localStorage.setItem(storageKey(c.round), 'done')
      } catch {}
    }
  } catch (e) {
    if (current.value?.round === c.round) error.value = describe(e)
    await refetch()
  } finally {
    sending.value = false
    await nextTick()
    if (cloud && current.value?.round === c.round) termInput.value?.focus()
  }
}
</script>
<template>
  <div class="guest" :class="'theme' + (room?.theme || 0)">
    <main class="join panel stack">
      <div v-if="isError" class="error" role="alert">
        Verbindung unterbrochen. <button @click="refetch()">Aktualisieren</button>
      </div>
      <p v-if="isPending">Umfrage wird geladen …</p>
      <div v-else-if="!room && !isError" class="stack">
        <h1>Vielen Dank!</h1>
        <p>Diese Umfrage ist beendet.</p>
      </div>
      <template v-if="room">
        <div class="between">
          <b>{{ room.title }}</b
          ><small v-if="current">Frage {{ current.position + 1 }} von {{ room.total }}</small>
        </div>
        <template v-if="!current || room.pause"
          ><h1>{{ room.pause ? 'Kurze Pause' : 'Du bist dabei!' }}</h1>
          <p>Die nächste Frage erscheint hier automatisch.</p></template
        >
        <template v-else-if="!current.open || sent"
          ><h1>{{ !current.open ? 'Abstimmung beendet' : 'Antwort gesendet!' }}</h1>
          <p>Danke fürs Mitmachen. Es geht gleich weiter.</p></template
        >
        <form v-else-if="q" class="stack" @submit.prevent="send">
          <h1>{{ q.text }}</h1>
          <fieldset :disabled="sending && q.type !== 'cloud'" class="stack">
            <template v-if="q.type === 'cloud'">
              <p>Du kannst mehrere Begriffe nacheinander senden.</p>
              <input
                ref="termInput"
                v-model="term"
                :readonly="sending"
                maxlength="32"
                enterkeyhint="send"
                autocomplete="off"
                placeholder="Dein Begriff"
                aria-label="Dein Begriff"
              />
            </template>
            <template v-else-if="q.type === 'scale'">
              <div class="between"><span>Gar nicht</span><span>Sehr</span></div>
              <div class="scale-buttons">
                <button
                  type="button"
                  v-for="n in 5"
                  :key="n"
                  :aria-pressed="choices.includes(n)"
                  @click="choose(n)"
                >
                  {{ n }}
                </button>
              </div>
            </template>
            <template v-else>
              <p v-if="q.type === 'multi'">Wähle bis zu {{ q.limit }} Optionen.</p>
              <button
                type="button"
                class="pick"
                v-for="(o, i) in q.options"
                :key="i"
                :aria-pressed="choices.includes(i)"
                :disabled="q.type === 'multi' && choices.length >= q.limit && !choices.includes(i)"
                @click="choose(i)"
              >
                <span>{{ String.fromCharCode(65 + i) }}</span
                >{{ o }}<UIcon v-if="choices.includes(i)" name="i-lucide-check" />
              </button>
            </template>
          </fieldset>
          <p v-if="error" class="error" role="alert">{{ error }}</p>
          <button type="submit" class="primary big" :disabled="sending || !validAnswer(q, answer)">
            {{ sending ? 'Wird gesendet …' : error ? 'Erneut senden' : 'Absenden' }}
          </button>
          <p v-if="q.type === 'cloud'" class="confirmation" role="status">
            <template v-if="lastTerm && !term && !error">„{{ lastTerm }}“ gesendet.</template>
          </p>
        </form>
      </template>
      <button v-if="room && !isError && (!current?.open || sent)" class="plain" @click="refetch()">
        Aktualisieren
      </button>
    </main>
  </div>
</template>

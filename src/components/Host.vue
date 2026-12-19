<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import * as db from '../utils/kv-store'
import { approved, issue, newQuestion, normalize, types, type Stored, type Survey } from '../model'
import { action, demo, link, useStage, working } from '../state'
import Projector from './Projector.vue'
import ResultChart from './ResultChart.vue'
import Editor from './Editor.vue'
const route = useRoute(),
  router = useRouter()
const {
  data: items,
  isError: templateError,
  refetch: reload,
} = useQuery({ queryKey: ['surveys'], queryFn: db.templates, retry: false })
const {
  room,
  current,
  rounds,
  runs,
  records,
  thisRun,
  raw,
  result,
  decisions,
  decisionsFor,
  ready,
  offline,
  refresh,
  start,
  open,
  decide,
  close,
  toggle,
  finish,
} = useStage()
const editId = computed(() => Number(route.params.id))
const template = computed(() => items.value?.find((t) => t.id === editId.value))
const history = computed(() =>
  runs.value
    .filter((x) => x.source === editId.value && x.session !== room.value?.session)
    .sort((a, b) => b.started.localeCompare(a.started)),
)
const seen = (session: string, id: number) =>
  rounds.value.find((x) => x.session === session && x.position === id)
const selected = ref(-1)
const available = computed(
  () =>
    thisRun.value?.survey.questions
      .map((q, i) => ({ q, i }))
      .filter(({ i }) => i !== current.value?.position && !seen(room.value!.session, i)) || [],
)
const upcoming = computed(() => available.value.find((x) => x.i === selected.value) || available.value[0])
const joined = ref(false)
const reviewing = ref(false)
const terms = computed(() =>
  raw.value.words.map(([word, count]) => ({
    word,
    count,
    allowed:
      decisions.value.find((x) => normalize(x.word) === normalize(word))?.allow ??
      (current.value?.question.review ? undefined : true),
  })),
)
const pending = computed(() => terms.value.filter((x) => x.allowed === undefined))
const linkTo = (page: 'screen' | 'join') => link(page, room.value!.session)
const date = (s: string) => new Date(s).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })
watch(
  () => current.value?.round,
  () => {
    selected.value = -1
    reviewing.value = false
  },
)
async function refreshAll() {
  await Promise.all([refresh(), reload()])
}
async function create() {
  const id = await db.saveTemplate({ title: '', theme: 0, questions: [newQuestion('single')] })
  await reload({ throwOnError: true })
  await router.push('/edit/' + id)
}
async function begin(item: Stored<Survey>) {
  await start(item)
  await router.push('/moderate')
}
async function end() {
  if (
    !thisRun.value ||
    !confirm('„' + thisRun.value.survey.title + '“ für alle beenden und Ergebnisse speichern?')
  )
    return
  const id = thisRun.value.source
  await finish()
  await router.push('/results/' + id)
}
async function copyLink() {
  await navigator.clipboard.writeText(linkTo('join'))
  joined.value = true
  setTimeout(() => (joined.value = false), 2000)
}
function next() {
  const next = upcoming.value
  if (next) void action(() => open(next.i, next.q))
}
</script>
<template>
  <div class="workspace">
    <header class="shell">
      <RouterLink class="brand row" to="/"><UIcon name="i-lucide-audio-lines" />Live-Umfragen</RouterLink>
      <nav class="row">
        <RouterLink to="/">Übersicht</RouterLink>
        <RouterLink v-if="items?.length" :to="'/edit/' + (template?.id || thisRun?.source || items[0]!.id)"
          >Editor</RouterLink
        >
        <RouterLink v-if="room" to="/moderate"><span class="dot" />Moderation</RouterLink>
      </nav>
      <small v-if="demo" class="demo">Lokale Demo</small>
    </header>
    <main class="wrap stack">
      <div v-if="templateError || offline" class="error between" role="status">
        Verbindung oder Daten prüfen. Letzter Stand bleibt sichtbar.<button @click="refreshAll">
          Aktualisieren
        </button>
      </div>
      <p v-if="!items || (!ready && !records.length && !room)">Umfragen werden geladen …</p>
      <template v-else-if="route.name === 'home'">
        <div class="between">
          <h1>Meine Umfragen</h1>
          <button class="primary" :disabled="working" @click="action(create)">
            <UIcon name="i-lucide-plus" />Neue Umfrage
          </button>
        </div>
        <section class="hero between" v-if="room">
          <div class="stack">
            <b class="row mint"><span class="dot" />Laufende Durchführung</b>
            <h2>{{ room.title }}</h2>
            <p v-if="!current">Warteraum</p>
            <p v-else-if="room.pause">Pause</p>
            <p v-else>
              Frage {{ current.position + 1 }} von {{ room.total }} · {{ types[current.question.type] }} ·
              {{ raw.count }} {{ raw.count === 1 ? 'Abgabe' : 'Abgaben' }}
            </p>
            <RouterLink class="button bright" to="/moderate"
              ><UIcon name="i-lucide-play" />Moderation fortsetzen</RouterLink
            >
          </div>
          <div v-if="current && !room.pause && current.visible && raw.count" class="hero-results">
            <ResultChart :question="current.question" :result="result" />
          </div>
        </section>
        <div class="between">
          <h2>Vorlagen</h2>
          <small>{{ items.length }} {{ items.length === 1 ? 'Umfrage' : 'Umfragen' }}</small>
        </div>
        <div class="library">
          <article v-for="(item, i) in items" :key="item.id" class="panel card stack">
            <div class="band" :class="'band' + (i % 4)"></div>
            <RouterLink :to="'/edit/' + item.id"
              ><h3>{{ item.title || 'Ohne Titel' }}</h3></RouterLink
            >
            <small
              >{{ item.questions.length }} {{ item.questions.length === 1 ? 'Frage' : 'Fragen' }} ·
              {{
                issue(item) ? 'Entwurf' : room && thisRun?.source === item.id ? 'In Verwendung' : 'Bereit'
              }}</small
            >
            <div class="row">
              <RouterLink class="button" :to="'/edit/' + item.id"
                ><UIcon name="i-lucide-pencil" />Bearbeiten</RouterLink
              >
              <RouterLink
                v-if="runs.some((x) => x.source === item.id && x.session !== room?.session)"
                :to="'/results/' + item.id"
                class="button plain"
                >Ergebnisse</RouterLink
              >
              <button
                v-if="!room && !issue(item)"
                class="primary"
                :disabled="working || offline"
                @click="action(() => begin(item))"
              >
                <UIcon name="i-lucide-play" />Starten
              </button>
            </div>
          </article>
        </div>
        <p class="empty" v-if="!items.length">Erstelle deine erste Umfrage mit „Neue Umfrage“.</p>
      </template>
      <template v-else-if="route.name === 'edit'">
        <Editor
          v-if="template"
          :key="template.id"
          :item="template"
          :active="!!room"
          :in-use="thisRun?.source === template.id"
          @start="(item) => action(() => begin(item))"
          @saved="reload()"
        />
        <p v-else>Vorlage nicht gefunden.</p>
      </template>
      <template v-else-if="route.name === 'moderate'">
        <p v-if="!room">Keine laufende Durchführung. <RouterLink to="/">Zur Übersicht</RouterLink></p>
        <template v-else-if="thisRun">
          <div class="between">
            <div>
              <small>Moderation · {{ date(thisRun.started) }}</small>
              <h1>{{ room.title }}</h1>
            </div>
            <div class="row">
              <a class="button" target="_blank" rel="noopener" :href="linkTo('screen')"
                ><UIcon name="i-lucide-monitor" />Beamer öffnen</a
              >
              <button class="danger plain" :disabled="working" @click="action(end)">
                Durchführung beenden
              </button>
            </div>
          </div>
          <div class="moderation">
            <section class="panel pad stack public">
              <div class="between">
                <h3>Jetzt im Saal</h3>
                <small>{{
                  room.pause
                    ? 'Pause'
                    : !current
                      ? 'Warteraum'
                      : room.qr === 'large'
                        ? 'QR-Code'
                        : current.visible
                          ? 'Ergebnis sichtbar'
                          : 'Ergebnis verdeckt'
                }}</small>
              </div>
              <Projector :room="room" :result="result" />
              <div class="row">
                <a class="button plain" target="_blank" rel="noopener" :href="linkTo('join')"
                  >Teilnahme öffnen <UIcon name="i-lucide-external-link" /></a
                ><button class="plain" @click="action(copyLink)">
                  {{ joined ? 'Kopiert' : 'Link kopieren' }}
                </button>
              </div>
            </section>
            <fieldset :disabled="working || offline" class="controls stack">
              <section class="panel pad stack">
                <div class="between">
                  <span class="chip">{{
                    !current ? 'Warteraum' : current.open ? 'Abstimmung offen' : 'Geschlossen'
                  }}</span
                  ><b v-if="current">{{ raw.count }} {{ raw.count === 1 ? 'Abgabe' : 'Abgaben' }}</b>
                </div>
                <h3 v-if="current">{{ current.question.text }}</h3>
                <button v-if="current?.open" class="primary big" @click="action(close)">
                  Abstimmung schließen
                </button>
                <button v-else-if="upcoming" class="primary big" @click="next">
                  {{ current ? 'Nächste Frage öffnen' : 'Erste Frage öffnen' }}
                </button>
                <button v-else class="primary big" @click="action(end)">Zum Abschluss</button>
                <template v-if="current">
                  <div class="actions" v-if="!room.pause">
                    <button :disabled="room.qr === 'large'" @click="action(() => toggle('visible'))">
                      Ergebnis {{ current.visible ? 'ausblenden' : 'zeigen' }}
                    </button>
                    <button @click="action(() => toggle('qr', room?.qr === 'hidden' ? 'small' : 'hidden'))">
                      QR-Code {{ room.qr === 'hidden' ? 'zeigen' : 'ausblenden' }}
                    </button>
                  </div>
                  <button
                    v-if="!room.pause && room.qr !== 'hidden'"
                    class="plain"
                    @click="action(() => toggle('qr', room?.qr === 'large' ? 'small' : 'large'))"
                  >
                    {{ room.qr === 'large' ? 'Zur Frage' : 'QR-Code vergrößern' }}
                  </button>
                  <button v-if="!current.open" @click="action(() => toggle('pause'))">
                    {{ room.pause ? 'Zurück zur Frage' : 'Wartebild zeigen' }}
                  </button>
                </template>
              </section>
              <section v-if="upcoming" class="callout pad stack">
                <h3>{{ current ? 'Als Nächstes' : 'Erste Frage' }}</h3>
                <small>Frage {{ upcoming.i + 1 }} · {{ types[upcoming.q.type] }}</small>
                <b>{{ upcoming.q.text }}</b>
                <label v-if="available.length > 1"
                  >Frage vormerken<select
                    :value="upcoming.i"
                    @change="selected = Number(($event.target as HTMLSelectElement).value)"
                  >
                    <option v-for="a in available" :key="a.i" :value="a.i">
                      {{ a.i + 1 }} · {{ a.q.text }}
                    </option>
                  </select></label
                >
              </section>
            </fieldset>
            <div class="private stack">
              <section v-if="current && current.question.type === 'cloud'" class="panel pad stack">
                <div class="between">
                  <h3>{{ current.question.review ? 'Begriffe prüfen' : 'Begriffe verwalten' }}</h3>
                  <span v-if="current.question.review" class="chip">{{ pending.length }} offen</span>
                  <span v-else class="chip">Keine Freigabe notwendig</span>
                </div>
                <div v-for="term in pending" :key="term.word" class="review">
                  <b>{{ term.word }} ({{ term.count }})</b>
                  <button class="allow" :disabled="working" @click="action(() => decide(term.word, true))">
                    Freigeben
                  </button>
                  <button
                    :aria-label="term.word + ' ausblenden'"
                    :disabled="working"
                    @click="action(() => decide(term.word, false))"
                  >
                    Ausblenden
                  </button>
                </div>
                <button class="plain" v-if="terms.length > pending.length" @click="reviewing = !reviewing">
                  {{ reviewing ? 'Liste schließen' : 'Freigegebene und ausgeblendete Begriffe' }}
                </button>
                <template v-if="reviewing">
                  <div
                    class="between"
                    v-for="term in terms.filter((x) => x.allowed !== undefined)"
                    :key="term.word"
                  >
                    <span>{{ term.word }} ({{ term.count }})</span
                    ><button :disabled="working" @click="action(() => decide(term.word, !term.allowed))">
                      {{ term.allowed ? 'Ausblenden' : 'Freigeben' }}
                    </button>
                  </div>
                </template>
              </section>
              <section
                class="panel pad stack"
                v-if="current && (!current.visible || room.pause || room.qr === 'large')"
              >
                <h3>Ergebnis · Nur für dich</h3>
                <div class="chart-panel"><ResultChart :question="current.question" :result="result" /></div>
              </section>
            </div>
          </div>
        </template>
        <p v-else>Durchführung wird geladen … <button @click="refresh">Aktualisieren</button></p>
      </template>
      <template v-else-if="route.name === 'results'">
        <RouterLink to="/">← Übersicht</RouterLink>
        <h1>Ergebnisse · {{ template?.title }}</h1>
        <p v-if="!history.length">Es gibt noch keine abgeschlossenen Durchführungen.</p>
        <article v-for="run in history" :key="run.session" class="panel pad stack">
          <h2>{{ run.survey.title }} · {{ date(run.started) }}</h2>
          <section v-for="(q, i) in run.survey.questions" :key="i" class="stack archived">
            <h3>{{ i + 1 }}. {{ q.text }}</h3>
            <p v-if="!seen(run.session, i)">Nicht gestellt</p>
            <template
              v-for="row in rounds.filter((x) => x.session === run.session && x.position === i)"
              :key="row.id"
            >
              <small>{{ row.result.count }} {{ row.result.count === 1 ? 'Abgabe' : 'Abgaben' }}</small>
              <div class="chart-panel">
                <ResultChart :question="q" :result="approved(q, row.result, decisionsFor(row.round))" />
              </div>
              <details v-if="q.type === 'cloud'">
                <summary>Alle Eingaben einschließlich ausgeblendeter Begriffe</summary>
                <div class="row">
                  <span class="chip" v-for="[word, n] in row.result.words" :key="word"
                    >{{ word }} · {{ n }}</span
                  >
                </div>
              </details>
            </template>
          </section>
        </article>
      </template>
    </main>
  </div>
</template>

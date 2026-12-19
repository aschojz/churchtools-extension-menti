import { computed, ref } from 'vue'
import { useQuery, useQueryClient } from '@tanstack/vue-query'
import * as db from './utils/kv-store'
import {
  aggregate,
  approved,
  issue,
  normalize,
  uid,
  type Room,
  type Stored,
  type Run,
  type Round,
  type Decision,
  type Survey,
  type Question,
  type Result,
} from './model'

export const demo = __DEMO__
export const message = ref('')
export const working = ref(false)
export const link = (page: 'screen' | 'join', session: string) =>
  new URL(import.meta.env.BASE_URL + '#/' + page + '/' + session, location.origin).href
export function describe(err: unknown) {
  return err instanceof Error && err.name === 'Error' && err.message.length < 240
    ? err.message
    : 'ChurchTools konnte die Anfrage nicht abschließen. Bitte Verbindung und Rechte prüfen.'
}
export async function action(fn: () => Promise<unknown>) {
  if (working.value) return
  working.value = true
  message.value = ''
  try {
    await fn()
  } catch (err) {
    message.value = describe(err)
  } finally {
    working.value = false
  }
}
export function useRoom(session?: string) {
  return useQuery({
    queryKey: session ? ['participation', session] : ['room'],
    queryFn: db.readRoom,
    retry: false,
    refetchInterval: session
      ? (query) =>
          query.state.status === 'success' && query.state.data?.session !== session
            ? false
            : 4500 + Math.random() * 1000
      : 2000,
    refetchOnWindowFocus: true,
  })
}
export function useStage() {
  const client = useQueryClient()
  const roomQuery = useRoom()
  const room = computed(() => roomQuery.data.value ?? null)
  const current = computed(() => room.value?.current)
  const archive = useQuery({
    queryKey: ['archive'],
    queryFn: db.archive,
    retry: false,
    refetchInterval: computed(() => (room.value ? 3000 : false)),
  })
  const records = computed(() => archive.data.value || [])
  const runs = computed(() => records.value.filter((a): a is Stored<Run> => a.kind === 'run'))
  const rounds = computed(() => records.value.filter((a): a is Stored<Round> => a.kind === 'result'))
  const thisRun = computed(() => runs.value.find((x) => x.session === room.value?.session))
  const closed = computed(() => rounds.value.find((x) => x.round === current.value?.round))
  const submissions = useQuery({
    queryKey: ['votes'],
    queryFn: db.votes,
    enabled: computed(() => !!current.value && !closed.value),
    refetchInterval: 2000,
    retry: false,
  })
  const decisionsFor = (round?: string) =>
    records.value.filter((x): x is Stored<Decision> => x.kind === 'decision' && x.round === round)
  const decisions = computed(() => decisionsFor(current.value?.round))
  const raw = computed<Result>(
    () =>
      closed.value?.result ??
      (current.value
        ? aggregate(current.value.round, current.value.question, submissions.data.value || [])
        : { count: 0, counts: [], words: [] }),
  )
  const result = computed(() =>
    current.value ? approved(current.value.question, raw.value, decisions.value) : raw.value,
  )
  const offline = computed(
    () =>
      roomQuery.isError.value ||
      archive.isError.value ||
      (!closed.value && !!current.value && submissions.isError.value),
  )
  const refresh = async () => {
    await Promise.all([roomQuery.refetch(), archive.refetch(), current.value && submissions.refetch()])
  }
  const reloadArchive = () => archive.refetch({ throwOnError: true })
  async function change(previous: Room | null, next: Room | null) {
    const updated = await db.publish(previous, next)
    await client.cancelQueries({ queryKey: ['room'] })
    client.setQueryData(['room'], updated)
  }
  async function start(s: Stored<Survey>) {
    if (room.value) throw Error('Es läuft bereits eine Durchführung.')
    const error = issue(s)
    if (error) throw Error(error)
    await db.checkGuests()
    await db.ensureCurrent(null)
    const session = uid()
    await db.record({ kind: 'run', session, started: new Date().toISOString(), source: s.id, survey: s })
    await reloadArchive()
    await change(null, {
      session,
      revision: uid(),
      title: s.title,
      theme: s.theme,
      total: s.questions.length,
      current: null,
      qr: 'large',
      pause: false,
    })
  }
  async function open(position: number, q: Question) {
    const prev = room.value
    if (!prev || prev.current?.open) return
    await change(prev, {
      ...prev,
      // Older templates may still specify up to three words per submission.
      current: {
        round: uid(),
        position,
        open: true,
        visible: q.show,
        question: q.type === 'cloud' ? { ...q, limit: 1 } : q,
      },
      pause: false,
      qr: 'small',
    })
  }
  async function toggle(field: 'visible' | 'pause' | 'qr', qr?: Room['qr']) {
    const prev = room.value
    if (!prev?.current) return
    const next = { ...prev }
    if (field === 'visible') next.current = { ...prev.current, visible: !prev.current.visible }
    if (field === 'pause') next.pause = !prev.pause
    if (field === 'qr' && qr) next.qr = qr
    await change(prev, next)
  }
  async function decide(word: string, allow: boolean) {
    const prev = room.value
    if (!prev?.current) return
    await db.ensureCurrent(prev)
    const existing = decisions.value.find((x) => normalize(x.word) === normalize(word))
    await db.record({ kind: 'decision', round: prev.current.round, word, allow }, existing?.id)
    await reloadArchive()
  }
  async function close() {
    const prev = room.value,
      c = prev?.current
    if (!prev || !c?.open) return
    await db.ensureCurrent(prev)
    await reloadArchive()
    if (!closed.value) {
      const tally = aggregate(c.round, c.question, await db.votes())
      await db.record({
        kind: 'result',
        session: prev.session,
        round: c.round,
        position: c.position,
        result: tally,
        time: new Date().toISOString(),
      })
      await reloadArchive()
    }
    await change(prev, {
      ...prev,
      current: { ...c, open: false },
      qr: prev.qr === 'large' ? 'small' : prev.qr,
    })
  }
  async function finish() {
    if (current.value?.open) await close()
    const prev = room.value
    if (!prev) return
    await change(prev, null)
  }
  return {
    room,
    current,
    records,
    runs,
    rounds,
    thisRun,
    raw,
    result,
    decisions,
    decisionsFor,
    offline,
    refresh,
    start,
    open,
    toggle,
    close,
    finish,
    decide,
    ready: computed(() => roomQuery.isSuccess.value && archive.isSuccess.value),
  }
}

import { churchtoolsClient as api } from '@churchtools/churchtools-client'
import { z } from 'zod'
import { allowed, checkPublicAccess, type Permission } from './permissions'
import {
  archiveSchema,
  saveRecord,
  restoreRecords,
  encode,
  roomSchema,
  surveySchema,
  uid,
  type Room,
  type Survey,
  type Vote,
  type RecordData,
} from '../model'

export const key = import.meta.env.VITE_KEY || 'menti'
const url = new URL(
  (window as Window & { settings?: { base_url?: string } }).settings?.base_url ||
    (import.meta.env.DEV && import.meta.env.VITE_BASE_URL) ||
    location.origin,
  location.origin,
)
api.setBaseUrl(url.href)
if (url.origin !== location.origin) api.setLoadCSRFForAPI()
type Category = { id: number; shorty: string; name: string; description: string; data: string | null }
type Row = { id: number; dataCategoryId: number; value: string }

const names = { surveys: 'Vorlagen', archive: 'Durchführungen', live: 'Live' }
type Area = keyof typeof names
let moduleId: number
let categories: Category[] = []
const path = () => '/custommodules/' + moduleId + '/customdatacategories'
function find(area: Area, list = categories) {
  const matches = list.filter((c) => c.shorty === area)
  if (matches.length > 1) throw Error('Doppelte Kategorie ' + area + '. Bitte Einrichtung prüfen.')
  return matches[0]
}
function category(area: Area) {
  const c = find(area)
  if (!c) throw Error('Kategorie ' + area + ' fehlt oder ist nicht freigegeben.')
  return c
}
const valuesPath = (area: Area) => path() + '/' + category(area).id + '/customdatavalues'
export async function connect() {
  const module = await api.get<{ id: number }>('/custommodules/' + key)
  moduleId = z.number().int().positive().parse(module.id)
  categories = await api.get<Category[]>(path())
}
export async function access() {
  const user = await api.get<{ id: number }>('/whoami')
  if (user.id <= 0) return 'guest'
  const perms = (await api.get<Record<string, Permission>>('/permissions/global'))[key] || {}
  const has = (p: string, id?: number) => allowed(perms, p, id)
  if (!find('surveys') || !find('archive') || !find('live'))
    return has('create custom category') ? 'setup' : 'guest'
  if (!has('view custom data', category('archive').id) || !has('view custom data', category('live').id))
    return 'guest'
  if (!has('edit custom category', category('live').id)) return 'screen'
  return 'host'
}
export async function setup() {
  await connect()
  for (const area of Object.keys(names) as Area[]) {
    if (find(area)) continue
    await api.post(path(), {
      customModuleId: moduleId,
      shorty: area,
      name: names[area],
      description: 'Live-Umfragen · ' + names[area],
      data: '{}',
    })
  }
  await connect()
}
export async function checkGuests() {
  if (__DEMO__) return
  const get = async (route: string) => {
    const response = await fetch(new URL('/api' + route, url), { credentials: 'omit', cache: 'no-store' })
    if (!response.ok) throw Error('Die öffentliche Freigabe konnte nicht geprüft werden.')
    return (await response.json()).data
  }
  const list: Category[] = await get(path())
  const p: Permission = (await get('/permissions/global'))[key] || {}
  const live = category('live').id
  checkPublicAccess(
    p,
    live,
    list.map((c) => c.id),
  )
}
export async function readRoom(): Promise<Room | null> {
  const rows = await api.get<Category[]>(path())
  const live = find('live', rows)
  if (!live || live.id !== category('live').id) throw Error('Der Live-Raum ist nicht freigegeben.')
  return (
    z
      .object({ room: roomSchema.nullish() })
      .strict()
      .parse(JSON.parse(live.data || '{}')).room ?? null
  )
}
export async function ensureCurrent(room: Room | null) {
  const active = await readRoom()
  if (active?.revision !== room?.revision)
    throw Error('Der Raum wurde inzwischen geändert. Bitte aktualisieren.')
}
export async function publish(previous: Room | null, next: Room | null) {
  await ensureCurrent(previous)
  const c = category('live')
  const room = next ? { ...next, revision: uid() } : null
  const data = encode({ room: roomSchema.nullable().parse(room) }, 2000)
  await api.put(path() + '/' + c.id, {
    customModuleId: moduleId,
    dataCategoryId: c.id,
    shorty: c.shorty,
    name: c.name,
    description: c.description || 'Live',
    data,
  })
  return room
}
async function rows(area: Area) {
  const entries = await api.get<Row[]>(valuesPath(area))
  return entries.filter((row) => row.dataCategoryId === category(area).id)
}
async function write(area: Area, data: unknown, id?: number) {
  const body = { dataCategoryId: category(area).id, value: encode(data) }
  const result = id
    ? await api.put<Row>(valuesPath(area) + '/' + id, body)
    : await api.post<Row>(valuesPath(area), body)
  return result.id
}
async function load<T>(area: Area, schema: z.ZodType<T>) {
  return (await rows(area)).map((row) => ({ ...schema.parse(JSON.parse(row.value)), id: row.id }))
}
export const templates = () => load('surveys', surveySchema)
export const saveTemplate = (s: Survey, id?: number) => write('surveys', surveySchema.parse(s), id)
export const archive = async () => restoreRecords(await load('archive', archiveSchema))
export const record = (r: RecordData, id?: number) => saveRecord(r, (data) => write('archive', data, id))
export async function votes() {
  return (await rows('live')).flatMap((row) => {
    try {
      return [JSON.parse(row.value)]
    } catch {
      return []
    }
  })
}
export async function submit(vote: Vote) {
  const room = await readRoom()
  if (!room?.current?.open || room.current.round !== vote.round)
    throw Error('Diese Fragerunde ist bereits beendet.')
  await write('live', vote)
}

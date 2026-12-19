export type Permission = Record<string, boolean | number[]>
export function allowed(p: Permission, right: string, id?: number) {
  const v = p[right]
  return v === true || (Array.isArray(v) && (v.includes(-1) || (id !== undefined && v.includes(id))))
}

export function checkPublicAccess(p: Permission, live: number, visible: number[]) {
  if (
    !visible.includes(live) ||
    !allowed(p, 'create custom data', live) ||
    !allowed(p, 'view custom category', live) ||
    !allowed(p, 'view')
  ) {
    throw Error(
      'Gastrechte fehlen. Bitte Modulansicht, Kategorieansicht Live und Anlegen von Daten in Live freigeben.',
    )
  }
  const onlyLive = (key: string) => {
    const v = p[key]
    return Array.isArray(v) && v.length === 1 && v[0] === live
  }
  const disallowed = Object.entries(p).some(([right, value]) => {
    if (right === 'view') return false
    if (right === 'view custom category' || right === 'create custom data') return !onlyLive(right)
    return value === true || (Array.isArray(value) && value.length > 0)
  })
  if (disallowed || visible.length !== 1)
    throw Error(
      'Öffentliche Rechte sind zu weit gefasst. Gäste dürfen nur Live sehen und dort Antworten anlegen.',
    )
}

import { expect, it } from 'vitest'
import { checkPublicAccess, type Permission } from '../../src/utils/permissions'
const rights = { view: true, 'view custom category': [3], 'create custom data': [3] }
it('erlaubt die öffentliche Kategorie mit reinem Schreibzugriff auf Antworten', () => {
  expect(() => checkPublicAccess({ ...rights, 'view custom data': [] }, 3, [3])).not.toThrow()
})
it('sperrt den Start bei fehlender Freigabe und bei Zugriff auf interne Kategorien', () => {
  for (const visible of [[], [1, 3], [2, 3]]) expect(() => checkPublicAccess(rights, 3, visible)).toThrow()
  const unsafe: Permission[] = [
    { view: false },
    { 'create custom data': [] },
    { 'create custom data': [-1] },
    { 'view custom category': true },
    { 'edit custom category': [3] },
    { 'view custom data': [3] },
    { 'create custom category': true },
  ]
  for (const permission of unsafe)
    expect(() => checkPublicAccess({ ...rights, ...permission }, 3, [3])).toThrow()
})

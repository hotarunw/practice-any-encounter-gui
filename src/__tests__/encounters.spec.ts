import { describe, expect, it } from 'vitest'

import { getEncounterName, getSheetListText } from '../encounters'

describe('encounters', () => {
  it('gets the encounter name from SheetList text', () => {
    expect(getEncounterName(getSheetListText('farrah0'))).toBe('farrah0')
  })

  it('rejects invalid SheetList text', () => {
    expect(() => getEncounterName('invalid')).toThrow('Invalid file format')
  })
})

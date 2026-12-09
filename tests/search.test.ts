import { describe, expect, test } from 'bun:test'
import { icons } from '../packages/core/src'
import { distance, searchIcons, stem, suggest } from '../src/lib/search'

const top = (q: string, n = 5) => searchIcons(icons, q).slice(0, n).map((i) => i.name)

describe('search', () => {
  test('an exact name ranks first', () => {
    expect(top('bell')[0]).toBe('bell')
    expect(top('arrow up')[0]).toBe('arrow-up')
    expect(top('arrow-up')[0]).toBe('arrow-up')
  })

  test('every word must hit', () => {
    expect(searchIcons(icons, 'calendar zzzzqq')).toHaveLength(0)
  })

  test('plurals and verb endings fold to their stem', () => {
    expect(stem('photos')).toBe('photo')
    expect(stem('batteries')).toBe('battery')
    expect(stem('boxes')).toBe('box')
    expect(top('settings')).toContain('settings')
    expect(top('bells')).toContain('bell')
  })

  test('synonyms reach the words the set uses', () => {
    expect(top('gear')).toContain('settings')
    expect(top('profile')).toContain('user')
    expect(top('bin')).toContain('trash')
    expect(top('photo')).toContain('camera')
    expect(top('hamburger')).toContain('menu')
  })

  test('typos still land', () => {
    expect(top('calender')).toContain('calendar')
    expect(top('setings')).toContain('settings')
    expect(top('bookmrk')).toContain('bookmark')
  })

  test('distance counts swaps as one edit', () => {
    expect(distance('teh', 'the')).toBe(1)
    expect(distance('kitten', 'sitting', 5)).toBe(3)
  })

  test('suggest offers a corrected query that finds something', () => {
    const s = suggest(icons, 'umbrela')
    expect(s[0]).toBe('umbrella')
  })

  test('empty query returns the list untouched', () => {
    expect(searchIcons(icons, '   ')).toBe(icons)
  })
})

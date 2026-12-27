import { describe, expect, it } from 'vitest'
import { BGS, GLASSES, HATS, HOLDABLE, ITEMS, SETS } from '../shared/ids'
import { cleanScene } from '../shared/scene'
import { skyYear } from '../src/art/fire'
import { daysOf } from '../src/i18n'
import { MOODS, starter, TREE_MOODS } from '../src/presets'
import { eveNow, untilNew } from '../src/season'

const at = (s: string) => new Date(s).getTime()
describe('the nights around New Year', () => {
  it('begins on 24 December and ends on 4 January, by the guest’s own clock', () => {
    expect(eveNow(at('2026-12-23T23:59:00'))).toBe(false); expect(eveNow(at('2026-12-24T00:01:00'))).toBe(true); expect(eveNow(at('2027-01-03T23:59:00'))).toBe(true); expect(eveNow(at('2027-01-04T00:01:00'))).toBe(false)
  })
  it('counts days first, then the clock, then nothing', () => {
    expect(untilNew(at('2026-12-27T05:00:00'))).toMatchObject({ days: 5 }); expect(untilNew(at('2026-12-30T23:59:59'))).toMatchObject({ days: 2 }); expect(untilNew(at('2026-12-31T00:00:00'))).toEqual({ days: 0, clock: '24:00:00' }); expect(untilNew(at('2026-12-31T23:59:59'))).toEqual({ days: 0, clock: '00:00:01' }); expect(untilNew(at('2027-01-01T00:00:00'))).toBe(null)
  })
  it('counts days out loud in both languages', () => { expect([1, 2, 3, 8].map(n => daysOf('ar', n))).toEqual(['يوم واحد', 'يومين', '3 أيام', '8 أيام']); expect([1, 2].map(n => daysOf('en', n))).toEqual(['1 day', '2 days']) })
  it('opens under the fireworks only then', () => { for (const m of ['man', 'tree', 'both'] as const) { expect(starter(m, 'هلا', true).bg).toBe('eve'); expect(starter(m, 'هلا', false).bg).not.toBe('eve'); expect(starter(m, 'هلا', true).text.greet).toBe('هلا') } })
  it('writes the year once: in the sky, or on somebody', () => {
    const s = starter('man', '', true), wear = (o: object) => ({ ...s.man, ...o }); expect(skyYear([s.man], [])).toBe(true); expect(skyYear([s.man, wear({ hat: 'h2027' })], [])).toBe(false); expect(skyYear([wear({ hat: 'h2027', off: ['hat'] })], [])).toBe(true); expect(skyYear([wear({ glasses: 'g2027' })], [])).toBe(false)
    const b27 = cleanScene({ items: [{ id: 'a', k: 'b27', x: 0.5, y: 0.5, s: 1, r: 0 }] }, 'man').items; expect(b27).toHaveLength(1); expect(skyYear([s.man], b27)).toBe(false); expect(skyYear([s.man], b27.map(i => ({ ...i, h: true })))).toBe(true)
  })
  it('has a look and a tree of its own, and every piece on its shelf exists', () => { expect(MOODS[0].make().man.hat).toBe('h2027'); expect(TREE_MOODS[0].make().bg).toBe('eve'); for (const k of SETS.newyear) expect(ITEMS).toContain(k) })
  // links that are already on people's phones point into these lists by number
  it('never moves a piece that links point to', () => { expect([BGS.indexOf('eve'), HATS.indexOf('h2027'), GLASSES.indexOf('g2027'), HOLDABLE.indexOf('clock'), ITEMS.indexOf('ball'), ITEMS.indexOf('gift'), ITEMS.indexOf('book'), ITEMS.indexOf('popper'), ITEMS.indexOf('b20'), ITEMS.indexOf('firework')]).toMatchInlineSnapshot(`
    [
      7,
      19,
      10,
      34,
      0,
      99,
      117,
      135,
      136,
      139,
    ]
  `) })
})

/** The nights around New Year. Midnight is the guest's own, wherever they are. */
export const YEAR = 2027
const MIDNIGHT = new Date(YEAR, 0, 1).getTime(), DAY = 864e5
/** From 24 December to 3 January the site opens under the clock tower instead of in the street. */
export const eveNow = (now = Date.now()) => now > MIDNIGHT - 8 * DAY && now < MIDNIGHT + 3 * DAY
/** What is left of the year: whole days while there are any, then the clock itself. */
export const untilNew = (now = Date.now()): { days: number; clock: string } | null => {
  const s = Math.ceil((MIDNIGHT - now) / 1000); if (s <= 0) return null
  const two = (v: number) => String(Math.floor(v)).padStart(2, '0')
  return { days: s > 86400 ? Math.ceil(s / 86400) : 0, clock: `${two(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}` }
}

/** The decorating bar has six sections with a short second row. Tests name the inner drawer and this finds its section first. */
const HOME = { mood: 'mood', body: 'form', arms: 'form', eyes: 'face', mouth: 'face', nose: 'face', cheeks: 'face', hat: 'wear', outfit: 'wear', scarf: 'wear', glasses: 'wear', feet: 'wear', extra: 'wear', pins: 'deco', hold: 'deco', props: 'deco', bg: 'card', text: 'card', shape: 'fir', stand: 'fir', orn: 'hang', garland: 'hang', topper: 'hang', lights: 'glow', tprops: 'under' }
export const nav = p => {
  const click = p.click.bind(p)
  p.click = async (s, o) => { const t = /^\[data-t=(\w+)\]$/.exec(s)?.[1]; if (!t) return click(s, o); if (!(await p.$(s))) await click(`[data-grp=${HOME[t]}]`, o); if (await p.$(s)) await click(s, o) }
  return p
}
/** Every drawer the bar leads to, in order. */
export const drawers = async p => { const out = []; for (const g of await p.$$('.groups button')) { await g.click(); const l = await p.$$eval('.tabs button', a => a.map(x => x.dataset.t)); out.push(...(l.length ? l : [await p.getAttribute('.studio', 'data-tab')])) } return out }

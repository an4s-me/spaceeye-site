import * as T from 'three'
import { item } from '../art/items'
import { DEFS } from '../art/paint'

/** Held things keep their own illustration: a picture that always faces us. */
const all = new Map<string, { map: T.CanvasTexture; size: number; ok: boolean; wait: (() => void)[] }>()
export const itemTexture = (k: string, ready: () => void) => {
  let e = all.get(k)
  if (!e) {
    const N = 320, size = 260, c = document.createElement('canvas'); c.width = c.height = N; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4
    const q = { map, size, ok: false, wait: [] as (() => void)[] }; e = q; all.set(k, e)
    const i = new Image(), u = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="-130 -130 260 260"><defs>${DEFS}</defs>${item(k, 1)}</svg>`], { type: 'image/svg+xml' }))
    i.onload = () => { c.getContext('2d')!.drawImage(i, 0, 0, N, N); map.needsUpdate = true; q.ok = true; URL.revokeObjectURL(u); q.wait.splice(0).forEach(f => f()) }; i.onerror = () => URL.revokeObjectURL(u); i.src = u
  }
  if (!e.ok) e.wait.push(ready)
  return e
}
export const picReady = (k: string) => k === 'none' || !!all.get(k)?.ok

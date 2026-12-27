import { ls } from './store'

/** Pictures people hang on their tree. They stay in this browser: nothing here ever talks to a server. */
const K = 'thaljati:img:', mem = new Map<string, string>()
const safe = (s: string | null) => (s && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '')
export const photo = (id = '') => { let s = mem.get(id); if (s === undefined) { s = safe(ls.get(K + id)); mem.set(id, s) } return s }
/** 'visit' means the browser has no room for it: it hangs now but will be gone after a refresh. */
export const keepPhoto = (id: string, data: string): '' | 'visit' | 'kept' => { const s = safe(data); if (!s) return ''; mem.set(id, s); return ls.set(K + id, s) ? 'kept' : 'visit' }
/** Drop pictures no draft uses any more. Runs once at start, when no undo history can still want them. */
export const sweepPhotos = (used: Set<string>) => { try { Object.keys(localStorage).filter(k => k.startsWith(K) && !used.has(k.slice(K.length))).forEach(k => localStorage.removeItem(k)) } catch { /* storage blocked */ } }
export const loadPicture = (f: File) => new Promise<HTMLImageElement>((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => ok(i); i.onerror = () => { URL.revokeObjectURL(u); no(new Error('picture')) }; i.src = u })

import { Component, lazy, type ComponentType, type ReactNode } from 'react'
import { asset } from '../export'
import { T, type Lang } from '../i18n'
import { ls } from '../store'

const rest = (ms: number) => new Promise(r => setTimeout(r, ms)), KEY = 'thaljati:fresh'
/** A new version was put online while this page was open, so the piece it asks for no longer exists. Drafts and seats are saved, so one fresh start is safe; never twice in a minute. */
const afresh = () => { try { const t = Number(sessionStorage.getItem(KEY) ?? 0); if (!navigator.onLine || Date.now() - t < 60_000) return false; sessionStorage.setItem(KEY, String(Date.now())); location.reload(); return true } catch { return false } }
/** A part of the site that is fetched when somebody opens it. A dropped line is tried again before anything is said about it. */
export const part = <C extends ComponentType<any>>(f: () => Promise<{ default: C }>) => lazy(async (): Promise<{ default: C }> => {
  for (const wait of [700, 1800]) { try { return await f() } catch { await rest(wait) } }
  try { return await f() } catch (e) { if (afresh()) return new Promise<never>(() => undefined); throw e }
})

/** Whatever breaks, nobody is left with an empty page: say it plainly and offer the way back. */
export class Safe extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() {
    if (!this.state.bad) return this.props.children
    const t = T((ls.get('thaljati:lang') === 'en' ? 'en' : 'ar') as Lang)
    return <main className="lobby"><img className="back" src={asset('bg/night.webp')} alt="" /><div className="card" role="alert"><h1>{t('brokeT')}</h1><p>{t('brokeB')}</p><button className="felt big" onClick={() => location.reload()}>{t('retry')}</button><button className="felt quiet" onClick={() => { history.replaceState(null, '', location.pathname + location.search); location.reload() }}>{t('home')}</button></div></main>
  }
}

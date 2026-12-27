const KEY = 'thaljati:fresh'
/** A new version was put online while this page was open, so the piece it asks for no longer exists. Drafts and seats are saved, so one fresh start is safe; never twice in a minute. */
export const afresh = () => { try { const t = Number(sessionStorage.getItem(KEY) ?? 0); if (!navigator.onLine || Date.now() - t < 60_000) return false; sessionStorage.setItem(KEY, String(Date.now())); location.reload(); return true } catch { return false } }

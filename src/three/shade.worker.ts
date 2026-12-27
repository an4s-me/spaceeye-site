import { shade, type Cut } from './shade'
self.onmessage = (e: MessageEvent<{ id: number; cut: Cut }>) => { const u = shade(e.data.cut); (self as unknown as Worker).postMessage({ id: e.data.id, u }, [u.buffer]) }

import { ls } from '../store'
/** Small sounds made on the spot, so nothing has to be downloaded. Silent until the first touch, as browsers ask. */
type K = 'throw' | 'ice' | 'hit' | 'hurt' | 'splat' | 'pick' | 'go' | 'out' | 'step' | 'beep' | 'win' | 'end'
let ac: AudioContext | null = null, out: GainNode, noiseB: AudioBuffer, mute = ls.get('thaljati:mute') === '1'
export const muted = () => mute
export const setMuted = (v: boolean) => { mute = v; ls.set('thaljati:mute', v ? '1' : '0'); if (out) out.gain.value = v ? 0 : 0.5 }
export const unlock = () => {
  try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noiseB = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } if (ac.state === 'suspended') void ac.resume() } catch { ac = null }
}
const tone = (f: number, to: number, len: number, vol: number, type: OscillatorType = 'sine', at = 0) => { const t = ac!.currentTime + at, o = ac!.createOscillator(), g = ac!.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02) }
const hiss = (f: number, to: number, len: number, vol: number, q = 1, at = 0) => { const t = ac!.currentTime + at, s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), g = ac!.createGain(); s.buffer = noiseB; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.2); s.stop(t + len) }
export const play = (k: K, near = 1) => {
  if (!ac || mute || ac.state !== 'running' || near < 0.05) return; const v = near
  switch (k) {
    case 'throw': hiss(700, 2100, 0.16, 0.22 * v, 1.4); break
    case 'ice': hiss(1500, 3800, 0.2, 0.22 * v, 3); tone(1500, 2300, 0.14, 0.06 * v, 'triangle'); break
    case 'splat': hiss(1300, 320, 0.12, 0.26 * v, 0.8); break
    case 'hit': hiss(1700, 260, 0.17, 0.5 * v, 0.7); tone(220, 90, 0.12, 0.28 * v); break
    case 'hurt': hiss(900, 180, 0.22, 0.6, 0.7); tone(300, 120, 0.2, 0.34, 'triangle'); break
    case 'pick': [880, 1175, 1568].forEach((f, i) => tone(f, f, 0.16, 0.13 * v, 'triangle', i * 0.055)); break
    case 'beep': tone(620, 620, 0.12, 0.2, 'triangle'); break
    case 'go': tone(930, 930, 0.3, 0.24, 'triangle'); tone(1395, 1395, 0.3, 0.12, 'triangle'); break
    case 'out': [520, 390, 262].forEach((f, i) => tone(f, f * 0.94, 0.2, 0.2 * v, 'triangle', i * 0.1)); hiss(600, 150, 0.4, 0.3 * v); break
    case 'step': hiss(2600, 1300, 0.05, 0.05 * v, 0.8); break
    case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.34, 0.17, 'triangle', i * 0.1)); break
    case 'end': [523, 440, 392].forEach((f, i) => tone(f, f, 0.3, 0.15, 'triangle', i * 0.13)); break
  }
}

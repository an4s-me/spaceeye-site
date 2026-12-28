import { ls } from '../store'
/** Small sounds made on the spot, so nothing has to be downloaded. Silent until the first touch, as browsers ask. */
type K = 'throw' | 'ice' | 'hit' | 'hurt' | 'splat' | 'pick' | 'go' | 'out' | 'step' | 'beep' | 'win' | 'end' | 'wings' | 'bang' | 'pop' | 'launch' | 'boom' | 'baby' | 'fire' | 'heal' | 'arm'
let ac: AudioContext | null = null, out: GainNode, noiseB: AudioBuffer, mute = ls.get('thaljati:mute') === '1'
export const muted = () => mute
export const setMuted = (v: boolean) => { mute = v; ls.set('thaljati:mute', v ? '1' : '0'); if (out) out.gain.value = v ? 0 : 0.5 }
export const unlock = () => {
  try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = mute ? 0 : 0.5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noiseB = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } if (ac.state !== 'running' && !document.hidden) void ac.resume().catch(() => undefined) } catch { ac = null }
}
/** Quiet while the page is out of sight. A call or another app can also stop the sound (iOS says «interrupted»); the next touch brings it back. */
export const still = (hidden: boolean) => { if (!ac) return; if (hidden) void ac.suspend().catch(() => undefined); else if (ac.state !== 'running') void ac.resume().catch(() => undefined) }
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
    case 'wings': for (let i = 0; i < 7; i++) hiss(900 + i * 60, 500, 0.05, 0.1 * v, 1.2, i * 0.065); break
    case 'bang': tone(110, 40, 0.5, 0.2 * v); hiss(500, 120, 0.7, 0.16 * v, 0.6); for (let i = 0; i < 6; i++) hiss(3200, 2400, 0.04, 0.05 * v, 2, 0.3 + i * 0.07 + Math.random() * 0.05); break
    case 'pop': tone(980, 240, 0.09, 0.2 * v, 'triangle'); hiss(2600, 900, 0.06, 0.2 * v, 1.2); break
    case 'launch': tone(190, 60, 0.3, 0.34 * v); hiss(420, 1900, 0.42, 0.34 * v, 0.7); break
    case 'boom': tone(120, 32, 0.6, 0.5 * v); tone(74, 28, 0.8, 0.3 * v, 'triangle'); hiss(900, 110, 0.6, 0.55 * v, 0.5); hiss(3400, 1200, 0.28, 0.14 * v, 0.9, 0.05); break
    // two little hiccups of laughter
    case 'baby': for (const [f, at] of [[720, 0], [860, 0.1], [780, 0.21]] as const) { tone(f, f * 1.28, 0.08, 0.13 * v, 'triangle', at); tone(f * 2.02, f * 2.4, 0.07, 0.04 * v, 'sine', at) } break
    case 'fire': hiss(260 + Math.random() * 120, 700, 0.22, 0.26 * v, 0.5); hiss(1800, 900, 0.14, 0.06 * v, 0.7); break
    case 'heal': [659, 831, 988, 1319].forEach((f, i) => tone(f, f, 0.24, 0.11 * v, 'sine', i * 0.07)); break
    case 'arm': tone(330, 494, 0.12, 0.16 * v, 'triangle'); tone(660, 988, 0.2, 0.12 * v, 'triangle', 0.09); hiss(2400, 3600, 0.08, 0.12 * v, 3, 0.03); break
    case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.34, 0.17, 'triangle', i * 0.1)); break
    case 'end': [523, 440, 392].forEach((f, i) => tone(f, f, 0.3, 0.15, 'triangle', i * 0.13)); break
  }
}

/**
 * A small tune for the town, plucked like a santur: minor, unhurried, written for this game. It hurries a little when the snow thickens.
 * Notes are planned a moment ahead so a busy phone never drops the beat.
 */
const TUNE = [0, 7, 12, 14, 15, 14, 12, 7, 8, 12, 15, 17, 15, 12, 5, 8, 12, 15, 17, 15, 12, 8, 7, 11, 14, 17, 19, 17, 14, 11, 0, 7, 12, 15, 19, 20, 19, 15, 14, 12, 8, 12, 15, 20, 19, 17, 7, 11, 14, 19, 17, 14, 0, 12, 7, 15, 12, 7], BASS = [-12, -4, -7, -5, -12, -4, -5, -12]
let timer = 0, nextAt = 0, step = 0, haste = 0, bus: GainNode | null = null, wind: AudioBufferSourceNode | null = null
const pluck = (n: number, t: number, vol: number, long = 1.1) => { const f = 293.66 * 2 ** (n / 12); for (const [m, g, d] of [[1, 1, 0], [1.004, 0.7, 0.004], [2, 0.34, 0], [3.01, 0.13, 0]] as const) { const o = ac!.createOscillator(), e = ac!.createGain(); o.type = m < 1.5 ? 'triangle' : 'sine'; o.frequency.value = f * m; e.gain.setValueAtTime(0.0001, t + d); e.gain.exponentialRampToValueAtTime(vol * g, t + d + 0.005); e.gain.exponentialRampToValueAtTime(0.0001, t + d + long / Math.sqrt(m)); o.connect(e); e.connect(bus!); o.start(t + d); o.stop(t + d + long + 0.05) } }
export const tune = (on: boolean, hurry = 0) => {
  haste = hurry; if (!on || timer) return
  timer = window.setInterval(() => {
    if (!ac || ac.state !== 'running' || mute) { nextAt = 0; return }
    if (!bus) { bus = ac.createGain(); bus.connect(out) } if (bus.gain.value !== 0.5) bus.gain.value = 0.5
    if (!wind) { wind = ac.createBufferSource(); wind.buffer = noiseB; wind.loop = true; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0.045; wind.connect(f); f.connect(g); g.connect(bus); wind.start() }
    if (nextAt < ac.currentTime) nextAt = ac.currentTime + 0.08
    while (nextAt < ac.currentTime + 0.35) { const len = haste ? 0.17 : 0.235, i = step % 64, n = TUNE[i]; if (n !== undefined && !(i % 8 === 7 && step % 3)) { pluck(n, nextAt, i % 8 ? 0.042 : 0.06); if (i % 16 === 12) for (const d of [0.06, 0.12]) pluck(n, nextAt + d, 0.022, 0.5) } if (i % 8 === 0) pluck(BASS[(i / 8) % 8], nextAt, 0.07, 1.9); if (haste && i % 4 === 0) hiss(220, 90, 0.09, 0.12, 0.8, nextAt - ac.currentTime); step++; nextAt += len }
  }, 120)
}
export const hush = () => { clearInterval(timer); timer = 0; nextAt = 0; step = 0; try { wind?.stop() } catch { /* already quiet */ } wind = null; bus?.disconnect(); bus = null }

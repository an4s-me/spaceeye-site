import { synth } from '../war/sound'
import type { Say } from './world'
/** Every sound of the race is made here, on the spot. There is no music in it. */
type Loop = { s: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode }
let wind: Loop | null = null, skid: Loop | null = null, hum: { o: OscillatorNode; o2: OscillatorNode; g: GainNode } | null = null, from: AudioContext | null = null
const loop = (q: NonNullable<ReturnType<typeof synth>>, type: BiquadFilterType, f0: number, Q: number): Loop => { const s = q.ac.createBufferSource(), f = q.ac.createBiquadFilter(), g = q.ac.createGain(); s.buffer = q.noise; s.loop = true; f.type = type; f.frequency.value = f0; f.Q.value = Q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(q.out); s.start(); return { s, f, g } }
/** Snow under the runners: `v` 0 to 1.3 of the full speed, `d` how hard he slides, `air` when nothing touches the ground. */
export const ride = (v: number, d: number, air: boolean, ground: string, push: boolean) => {
  const q = synth(); if (!q) return; if (!wind || from !== q.ac) { quiet(); from = q.ac; wind = loop(q, 'lowpass', 300, 0.4); skid = loop(q, 'bandpass', 1400, 1.1); const o = q.ac.createOscillator(), o2 = q.ac.createOscillator(), g = q.ac.createGain(); o.type = 'triangle'; o2.type = 'sine'; g.gain.value = 0; o.connect(g); o2.connect(g); g.connect(q.out); o.start(); o2.start(); hum = { o, o2, g } }
  const t = q.ac.currentTime, hard = ground === 'tile' || ground === 'ice' || ground === 'stone' || ground === 'wood'
  wind.f.frequency.setTargetAtTime(220 + v * (push ? 1500 : 900), t, 0.12); wind.g.gain.setTargetAtTime(Math.min(1.2, v) ** 2 * 0.15 + (push ? 0.05 : 0), t, 0.1)
  skid!.f.frequency.setTargetAtTime(air ? 500 : (hard ? 2100 : 900) + d * 1100 + v * 300, t, 0.05); skid!.g.gain.setTargetAtTime(air ? 0 : v * 0.06 + d * 0.16, t, air ? 0.03 : 0.07)
  hum!.o.frequency.setTargetAtTime(58 + v * 74 + (push ? 22 : 0), t, 0.09); hum!.o2.frequency.setTargetAtTime(116 + v * 150, t, 0.09); hum!.g.gain.setTargetAtTime(v < 0.02 ? 0 : 0.02 + v * 0.03, t, 0.1)
}
export const quiet = () => { for (const l of [wind, skid]) if (l) { try { l.s.stop() } catch { /* already */ } l.g.disconnect() } if (hum) { try { hum.o.stop(); hum.o2.stop() } catch { /* already */ } hum.g.disconnect() } wind = skid = null; hum = null; from = null }
export const bell = (n: number) => { const q = synth(); if (!q) return; const f = n > 0 ? 440 : 880; q.tone(f, f, n > 0 ? 0.16 : 0.5, 0.26, 'triangle'); q.tone(f * 2, f * 2, n > 0 ? 0.1 : 0.4, 0.1); q.hiss(n > 0 ? 1200 : 700, n > 0 ? 900 : 3600, n > 0 ? 0.05 : 0.45, 0.12, 1) }
export const make: Say = (k, near, n = 0) => {
  const q = synth(); if (!q || near < 0.05) return; const { tone, hiss } = q, v = near
  switch (k) {
    case 'level': tone([0, 620, 830, 1110][n] ?? 620, ([0, 620, 830, 1110][n] ?? 620) * 1.5, 0.12, 0.13, 'triangle'); hiss(2600, 5200, 0.1, 0.08, 3); break
    case 'boost': hiss(500, 4200, 0.5, 0.34, 0.8); tone(180, 760, 0.34, 0.2, 'sawtooth'); break
    case 'turbo': hiss(500, 3200, 0.35, 0.2 * v, 0.8); break
    case 'bump': hiss(900, 200, 0.12, 0.35 * v, 0.7); tone(150, 70, 0.1, 0.3 * v); break
    case 'land': hiss(1000, 180, 0.2, 0.42 * v, 0.6); tone(120, 52, 0.16, 0.34 * v); break
    case 'spin': [900, 760, 640, 520, 420].forEach((f, i) => tone(f, f * 0.8, 0.13, 0.13 * v, 'triangle', i * 0.11)); hiss(1500, 300, 0.5, 0.26 * v, 0.8); break
    case 'box': [1320, 1760, 2349].forEach((f, i) => tone(f, f * 1.02, 0.14, 0.1 * v, 'triangle', i * 0.04)); hiss(4200, 7000, 0.18, 0.1 * v, 2); break
    case 'got': tone([0, 523, 659, 392, 740][n] ?? 523, [0, 1046, 988, 523, 1480][n] ?? 1046, 0.22, 0.17, 'triangle'); break
    case 'use': if (n === 2) { tone(420, 980, 0.3, 0.14 * v); tone(630, 1470, 0.3, 0.08 * v, 'sine', 0.05) } else if (n === 4) hiss(5200, 700, 0.5, 0.2 * v, 2) ; else { hiss(600, 4600, 0.55, 0.32 * v, 0.8); tone(200, 880, 0.4, 0.16 * v, 'sawtooth') } break
    case 'ball': hiss(420, 160, 0.4, 0.4 * v, 0.7); tone(170, 90, 0.3, 0.26 * v); break
    case 'burst': hiss(1900, 240, 0.34, 0.5 * v, 0.6); tone(160, 60, 0.2, 0.3 * v); break
    case 'block': tone(1500, 2600, 0.12, 0.16 * v, 'triangle'); tone(2100, 1300, 0.26, 0.12 * v, 'triangle', 0.05); hiss(3000, 6000, 0.16, 0.16 * v, 3); break
    case 'soft': hiss(2200, 900, 0.24, 0.26 * v, 0.7); hiss(3600, 1800, 0.2, 0.12 * v, 1.4, 0.06); break
    case 'lap': [784, 988, 1318].forEach((f, i) => tone(f, f, 0.2, 0.17 * v, 'triangle', i * 0.08)); break
    case 'done': (n <= 3 ? [659, 784, 988, 1318, 1568] : [523, 659, 784]).forEach((f, i) => { tone(f, f, 0.4, 0.17, 'triangle', i * 0.1); tone(f / 2, f / 2, 0.4, 0.08, 'sine', i * 0.1) }); break
    case 'fall': tone(700, 120, 0.7, 0.2 * v); break
    case 'back': tone(330, 990, 0.35, 0.14 * v, 'triangle'); hiss(900, 4000, 0.35, 0.14 * v, 1.4); break
    case 'go': break
  }
}

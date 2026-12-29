import { ls } from '../store'
/** Small sounds made on the spot, so nothing has to be downloaded. Silent until the first touch, as browsers ask. */
type K = 'throw' | 'ice' | 'hit' | 'hurt' | 'splat' | 'pick' | 'go' | 'out' | 'step' | 'beep' | 'win' | 'end' | 'wings' | 'bang' | 'pop' | 'launch' | 'boom' | 'baby' | 'fire' | 'heal' | 'arm' | 'wood' | 'glide' | 'skid' | 'dash' | 'drip' | 'paper' | 'cup' | 'tick' | 'ring' | 'cry' | 'drink' | 'shade' | 'bell' | 'bump' | 'yawn' | 'vanish' | 'carpet' | 'crystal' | 'whoosh' | 'shell' | 'freeze' | 'powend'
let ac: AudioContext | null = null, out: GainNode, noiseB: AudioBuffer, mute = ls.get('thaljati:mute') === '1', loud = Math.min(1, Math.max(0, Number(ls.get('thaljati:loud') ?? 1) || 0)), music = ls.get('thaljati:tune') !== '0'
const level = () => (mute ? 0 : 0.5 * loud * loud)
export const muted = () => mute
export const setMuted = (v: boolean) => { mute = v; ls.set('thaljati:mute', v ? '1' : '0'); if (out) out.gain.value = level() }
/** 0 to 1, squared on the way out so the slider feels even. */
export const volume = () => loud
export const setVolume = (v: number) => { loud = Math.min(1, Math.max(0, v)); ls.set('thaljati:loud', String(loud)); if (out) out.gain.value = level() }
export const tuned = () => music
export const setTuned = (v: boolean) => { music = v; ls.set('thaljati:tune', v ? '1' : '0'); if (bus) bus.gain.value = v ? 0.5 : 0 }
export const unlock = () => {
  try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = level(); const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); noiseB = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } if (ac.state !== 'running' && !document.hidden) void ac.resume().catch(() => undefined) } catch { ac = null }
}
/** Quiet while the page is out of sight. A call or another app can also stop the sound (iOS says «interrupted»); the next touch brings it back. */
export const still = (hidden: boolean) => { if (!ac) return; if (hidden) void ac.suspend().catch(() => undefined); else if (ac.state !== 'running') void ac.resume().catch(() => undefined) }
const tone = (f: number, to: number, len: number, vol: number, type: OscillatorType = 'sine', at = 0) => { const t = ac!.currentTime + at, o = ac!.createOscillator(), g = ac!.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02) }
const hiss = (f: number, to: number, len: number, vol: number, q = 1, at = 0) => { const t = ac!.currentTime + at, s = ac!.createBufferSource(), b = ac!.createBiquadFilter(), g = ac!.createGain(); s.buffer = noiseB; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 0.2); s.stop(t + len) }
/** For other parts of the game that make sounds of their own. */
export const synth = () => (ac && !mute && ac.state === 'running' ? { ac, out, noise: noiseB, tone, hiss } : null)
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
    // dry snow gives way in a handful of tiny cracks over a soft thud
    case 'step': hiss(420, 210, 0.09, 0.2 * v, 0.7); for (let i = 0; i < 5; i++) hiss(2300 + Math.random() * 2400, 1500, 0.022 + Math.random() * 0.02, 0.17 * v, 2.2, i * 0.016 + Math.random() * 0.012); break
    case 'wood': tone(190 + Math.random() * 30, 110, 0.09, 0.2 * v, 'triangle'); hiss(900, 400, 0.04, 0.12 * v, 1.4); break
    case 'glide': hiss(5200, 3100, 0.16, 0.07 * v, 2.6); break
    case 'skid': hiss(1900, 700, 0.3, 0.2 * v, 0.7); for (let i = 0; i < 6; i++) hiss(3000 + Math.random() * 1500, 1800, 0.03, 0.08 * v, 2, i * 0.03); break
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
    // a belly on snow: one long breath of it, rising
    case 'dash': hiss(520, 2600, 0.24, 0.42 * v, 0.6); hiss(3000, 1100, 0.2, 0.12 * v, 1.4, 0.07); break
    // three fat drops and a sniff
    case 'drip': tone(1250 + Math.random() * 500, 620, 0.06, 0.1 * v); hiss(2600, 1500, 0.07, 0.1 * v, 2.4); break
    case 'paper': for (let i = 0; i < 7; i++) hiss(2600 + Math.random() * 2600, 1700, 0.035 + Math.random() * 0.03, 0.17 * v, 1.6, i * 0.03 + Math.random() * 0.02); break
    // a spoon against the glass
    case 'cup': for (const [f, at] of [[2350, 0], [3120, 0.06], [2350, 0.15]] as const) { tone(f, f * 0.995, 0.24, 0.07 * v, 'sine', at); tone(f * 2.76, f * 2.75, 0.1, 0.022 * v, 'sine', at) } hiss(1500, 500, 0.2, 0.12 * v, 0.8); break
    case 'tick': tone(1900, 1500, 0.03, 0.13 * v, 'square'); hiss(4200, 3000, 0.02, 0.1 * v, 3); break
    case 'ring': for (let i = 0; i < 12; i++) tone(i % 2 ? 1865 : 2217, i % 2 ? 1850 : 2200, 0.05, 0.12 * v, 'square', i * 0.045); tone(120, 40, 0.4, 0.3 * v); break
    // «وااع»: a pupil who has seen the list
    case 'cry': tone(520, 760, 0.12, 0.13 * v, 'sawtooth'); tone(760, 390, 0.34, 0.11 * v, 'triangle', 0.11); tone(1530, 800, 0.3, 0.03 * v, 'sine', 0.11); break
    case 'drink': for (let i = 0; i < 4; i++) tone(260 + i * 60, 420 + i * 70, 0.08, 0.17 * v, 'sine', i * 0.1); [784, 988, 1319].forEach((f, i) => tone(f, f, 0.18, 0.08 * v, 'triangle', 0.42 + i * 0.06)); break
    case 'shade': hiss(700, 3000, 0.09, 0.3 * v, 0.9); tone(180, 260, 0.08, 0.14 * v, 'triangle', 0.05); break
    case 'bell': for (const [f, g] of [[880, 0.12], [1108, 0.07], [1760, 0.05], [2637, 0.03]] as const) for (const at of [0, 0.34]) tone(f, f * 0.998, 0.8, g * v, 'sine', at); break
    case 'bump': tone(170, 80, 0.12, 0.3 * v, 'triangle'); hiss(700, 260, 0.09, 0.22 * v, 0.8); break
    case 'yawn': tone(330, 470, 0.3, 0.09 * v, 'triangle'); tone(470, 210, 0.5, 0.09 * v, 'triangle', 0.28); break
    // the frost powers: a breath that goes out, a cloth shaken in the wind, glass bells, a rush of air, a bubble closing, ice taking hold
    case 'vanish': hiss(3800, 420, 0.5, 0.3 * v, 0.8); [1568, 1175, 784].forEach((f, i) => tone(f, f * 0.97, 0.22, 0.07 * v, 'sine', i * 0.08)); break
    case 'carpet': for (let i = 0; i < 4; i++) hiss(420 + i * 90, 210, 0.09, 0.3 * v, 0.7, i * 0.085); tone(294, 587, 0.42, 0.09 * v, 'triangle', 0.05); break
    case 'crystal': for (let i = 0; i < 7; i++) { const f = [1175, 1397, 1760, 2093, 2349, 2794, 3520][i]; tone(f, f * 1.003, 0.36, 0.055 * v, 'sine', i * 0.045) } hiss(5200, 7800, 0.4, 0.05 * v, 2); break
    case 'whoosh': hiss(300, 3400, 0.5, 0.42 * v, 0.6); tone(180, 520, 0.4, 0.12 * v, 'triangle'); break
    case 'shell': tone(392, 784, 0.18, 0.16 * v, 'sine'); tone(784, 1568, 0.26, 0.09 * v, 'sine', 0.06); hiss(2600, 5200, 0.22, 0.09 * v, 2.5); break
    case 'freeze': for (let i = 0; i < 9; i++) hiss(2400 + Math.random() * 3600, 1500, 0.03 + Math.random() * 0.04, 0.2 * v, 3, i * 0.028); tone(1200, 260, 0.34, 0.14 * v, 'triangle'); tone(90, 50, 0.3, 0.3 * v); break
    case 'powend': tone(784, 392, 0.2, 0.08 * v, 'triangle'); break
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
    if (!bus) { bus = ac.createGain(); bus.gain.value = music ? 0.5 : 0; bus.connect(out) } if (!music) return
    if (!wind) { wind = ac.createBufferSource(); wind.buffer = noiseB; wind.loop = true; const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0.045; wind.connect(f); f.connect(g); g.connect(bus); wind.start() }
    if (nextAt < ac.currentTime) nextAt = ac.currentTime + 0.08
    while (nextAt < ac.currentTime + 0.35) { const len = haste ? 0.17 : 0.235, i = step % 64, n = TUNE[i]; if (n !== undefined && !(i % 8 === 7 && step % 3)) { pluck(n, nextAt, i % 8 ? 0.042 : 0.06); if (i % 16 === 12) for (const d of [0.06, 0.12]) pluck(n, nextAt + d, 0.022, 0.5) } if (i % 8 === 0) pluck(BASS[(i / 8) % 8], nextAt, 0.07, 1.9); if (haste && i % 4 === 0) hiss(220, 90, 0.09, 0.12, 0.8, nextAt - ac.currentTime); step++; nextAt += len }
  }, 120)
}
export const hush = () => { clearInterval(timer); timer = 0; nextAt = 0; step = 0; try { wind?.stop() } catch { /* already quiet */ } wind = null; bus?.disconnect(); bus = null }

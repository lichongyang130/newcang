// 纯 WebAudio 合成音效，无需外部音频资源
export class Audio {
  constructor() {
    this.ctx = null
    this.muted = false
    this.master = null
  }

  _ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = 0.28
      this.master.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') this.ctx.resume()
    return this.ctx
  }

  toggleMute() {
    this.muted = !this.muted
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.28
    return this.muted
  }

  _tone(freq, dur, { type = 'square', vol = 1, slide = 0, delay = 0 } = {}) {
    if (this.muted) return
    const ctx = this._ensure()
    if (!ctx) return
    const t0 = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur)
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(0.5 * vol, t0 + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(g); g.connect(this.master)
    osc.start(t0); osc.stop(t0 + dur + 0.02)
  }

  eat(combo = 1) {
    const base = 520 + Math.min(combo, 8) * 60
    this._tone(base, 0.09, { type: 'square', slide: 180 })
    this._tone(base * 1.5, 0.07, { type: 'triangle', delay: 0.04, vol: 0.7 })
  }

  gold() {
    this._tone(880, 0.1, { type: 'triangle', slide: 440 })
    this._tone(1320, 0.14, { type: 'sine', delay: 0.06, vol: 0.8 })
  }

  power() {
    ;[523, 659, 784, 1046].forEach((f, i) => this._tone(f, 0.12, { type: 'triangle', delay: i * 0.05, vol: 0.8 }))
  }

  shieldSave() {
    this._tone(300, 0.25, { type: 'sawtooth', slide: 500 })
  }

  die() {
    this._tone(420, 0.5, { type: 'sawtooth', slide: -340, vol: 0.9 })
    this._tone(180, 0.4, { type: 'square', delay: 0.12, slide: -120 })
  }

  click() { this._tone(700, 0.06, { type: 'square', vol: 0.6 }) }

  levelUp() {
    ;[659, 784, 988, 1318].forEach((f, i) => this._tone(f, 0.16, { type: 'triangle', delay: i * 0.07, vol: 0.9 }))
  }
}

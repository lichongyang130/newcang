const POWER_LABELS = {
  speed: '⚡ 加速',
  shield: '🛡 护盾',
  magnet: '🧲 磁铁',
  shrink: '🍃 缩小',
}

export class UI {
  constructor() {
    this.el = {
      loading: document.getElementById('loading'),
      hud: document.getElementById('hud'),
      score: document.getElementById('score'),
      len: document.getElementById('len'),
      level: document.getElementById('level'),
      goalText: document.getElementById('goal-text'),
      goalFill: document.getElementById('goal-fill'),
      combo: document.getElementById('combo'),
      powers: document.getElementById('powers'),
      toast: document.getElementById('toast'),
      start: document.getElementById('start'),
      over: document.getElementById('over'),
      finalScore: document.getElementById('final-score'),
      overTitle: document.getElementById('over-title'),
      bestStart: document.getElementById('best-start'),
      bestOver: document.getElementById('best-over'),
      btnStart: document.getElementById('btn-start'),
      btnRestart: document.getElementById('btn-restart'),
      mute: document.getElementById('mute'),
    }
    this._toastTimer = null
    this._powerEls = {}
  }

  hideLoading() { this.el.loading.style.display = 'none' }

  onStart(cb) { this.el.btnStart.addEventListener('click', cb) }
  onRestart(cb) { this.el.btnRestart.addEventListener('click', cb) }
  onMute(cb) { this.el.mute.addEventListener('click', cb) }

  setMuteIcon(muted) { this.el.mute.textContent = muted ? '🔇' : '🔊' }

  showStart(best) {
    this.el.bestStart.textContent = best
    this.el.start.style.display = 'flex'
    this.el.over.style.display = 'none'
    this.el.hud.classList.add('hidden')
  }

  hideOverlays() {
    this.el.start.style.display = 'none'
    this.el.over.style.display = 'none'
    this.el.hud.classList.remove('hidden')
  }

  showOver(score, best, title = '游戏结束') {
    this.el.overTitle.textContent = title
    this.el.finalScore.textContent = score
    this.el.bestOver.textContent = best
    this.el.over.style.display = 'flex'
    this.el.hud.classList.add('hidden')
    this.clearPowers()
  }

  setScore(v) { this.el.score.textContent = v }
  setLen(v) { this.el.len.textContent = v }
  setLevel(v) { this.el.level.textContent = v }
  setGoal(cur, target) {
    this.el.goalText.textContent = `目标 ${Math.min(cur, target)} / ${target}`
    this.el.goalFill.style.width = Math.min(100, (cur / target) * 100) + '%'
  }

  showCombo(n) {
    this.el.combo.textContent = `连击 x${n}`
    this.el.combo.classList.remove('show')
    void this.el.combo.offsetWidth // 重启动画
    this.el.combo.classList.add('show')
  }
  hideCombo() { this.el.combo.classList.remove('show') }

  toast(text, ms = 1200) {
    this.el.toast.textContent = text
    this.el.toast.classList.add('show')
    clearTimeout(this._toastTimer)
    this._toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), ms)
  }

  setPower(id, seconds) {
    let el = this._powerEls[id]
    if (!el) {
      el = document.createElement('div')
      el.className = 'power'
      el.innerHTML = `<span class="dot"></span><span class="txt"></span>`
      this.el.powers.appendChild(el)
      this._powerEls[id] = el
      el.querySelector('.dot').style.background = {
        speed: '#ff4d4d', shield: '#4da6ff', magnet: '#b060ff', shrink: '#5fd67f',
      }[id]
    }
    el.querySelector('.txt').textContent = `${POWER_LABELS[id]} ${seconds.toFixed(0)}s`
    el.classList.remove('hidden')
  }

  tickPowers(p) {
    for (const id of ['speed', 'shield', 'magnet']) {
      if (p[id] > 0) this.setPower(id, p[id])
      else if (this._powerEls[id]) this._powerEls[id].classList.add('hidden')
    }
  }

  clearPowers() {
    for (const el of Object.values(this._powerEls)) el.classList.add('hidden')
  }
}

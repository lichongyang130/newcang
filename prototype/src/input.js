// 键盘 + 触摸滑动 + 屏幕方向按钮
const KEYMAP = {
  ArrowUp: { x: 0, z: -1 }, KeyW: { x: 0, z: -1 },
  ArrowDown: { x: 0, z: 1 }, KeyS: { x: 0, z: 1 },
  ArrowLeft: { x: -1, z: 0 }, KeyA: { x: -1, z: 0 },
  ArrowRight: { x: 1, z: 0 }, KeyD: { x: 1, z: 0 },
}

export class Input {
  constructor(onDir) {
    this.onDir = onDir
    this.enabled = false
    this._touch = null
  }

  attach() {
    window.addEventListener('keydown', (e) => {
      const d = KEYMAP[e.code]
      if (d && this.enabled) {
        e.preventDefault()
        this.onDir(d.x, d.z)
      }
    })

    const opt = { passive: false }
    window.addEventListener('touchstart', (e) => {
      if (!this.enabled) return
      const t = e.changedTouches[0]
      this._touch = { x: t.clientX, y: t.clientY }
    }, opt)
    window.addEventListener('touchend', (e) => {
      if (!this.enabled || !this._touch) return
      const t = e.changedTouches[0]
      const dx = t.clientX - this._touch.x
      const dy = t.clientY - this._touch.y
      this._touch = null
      if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return
      if (Math.abs(dx) > Math.abs(dy)) this.onDir(Math.sign(dx), 0)
      else this.onDir(0, Math.sign(dy))
      e.preventDefault()
    }, opt)

    document.querySelectorAll('#pad button').forEach((btn) => {
      const map = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
      const [x, z] = map[btn.dataset.dir]
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault()
        if (this.enabled) this.onDir(x, z)
      })
    })
  }
}

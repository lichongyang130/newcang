import * as THREE from 'three'

// 特效层：粒子爆发（对象池）、飘字（DOM）、镜头震动
const POOL = 260

export class FX {
  constructor(scene, camera) {
    this.camera = camera
    this.geo = new THREE.SphereGeometry(0.075, 6, 4)
    this.mats = new Map()
    this.free = []
    this.live = []
    for (let i = 0; i < POOL; i++) {
      const m = new THREE.Mesh(this.geo, this._mat(0xffffff))
      m.visible = false
      scene.add(m)
      this.free.push(m)
    }
    this.layer = document.getElementById('fx-layer')
    this.shakeAmp = 0
  }

  _mat(color) {
    let m = this.mats.get(color)
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color })
      this.mats.set(color, m)
    }
    return m
  }

  burst(pos, color, n = 14, speed = 4.5, life = 0.7) {
    const mat = this._mat(color)
    for (let i = 0; i < n; i++) {
      let m = this.free.pop()
      if (!m) {
        const old = this.live.shift() // 池子满了：回收最老的粒子
        if (!old) break
        m = old.m
      }
      m.material = mat
      m.visible = true
      m.position.copy(pos)
      const s0 = 0.6 + Math.random() * 0.9
      m.scale.setScalar(s0)
      const a = Math.random() * Math.PI * 2
      const s = speed * (0.45 + Math.random() * 0.75)
      const v = new THREE.Vector3(Math.cos(a) * s, (0.4 + Math.random() * 0.9) * s, Math.sin(a) * s)
      this.live.push({ m, v, life, max: life, s0 })
    }
  }

  update(dt) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i]
      p.life -= dt
      if (p.life <= 0) {
        p.m.visible = false
        this.free.push(p.m)
        this.live.splice(i, 1)
        continue
      }
      p.v.y -= 16 * dt
      p.m.position.addScaledVector(p.v, dt)
      if (p.m.position.y < 0.06) {
        p.m.position.y = 0.06
        p.v.y *= -0.35
        p.v.x *= 0.6
        p.v.z *= 0.6
      }
      p.m.scale.setScalar(p.s0 * (0.25 + 0.75 * (p.life / p.max)))
    }
  }

  shake(amount) {
    this.shakeAmp = Math.max(this.shakeAmp, amount)
  }

  shakeOffset(dt) {
    this.shakeAmp *= Math.exp(-dt * 9)
    if (this.shakeAmp < 0.001) return { x: 0, y: 0 }
    const a = this.shakeAmp
    return { x: (Math.random() * 2 - 1) * a, y: (Math.random() * 2 - 1) * a * 0.6 }
  }

  popText(text, pos, color = '#ff4f8b') {
    if (!this.layer) return
    this.camera.updateMatrixWorld()
    const v = pos.clone().project(this.camera)
    if (v.z > 1) return
    const el = document.createElement('div')
    el.className = 'pop-text'
    el.textContent = text
    el.style.color = color
    el.style.left = ((v.x + 1) / 2 * window.innerWidth) + 'px'
    el.style.top = ((1 - v.y) / 2 * window.innerHeight) + 'px'
    this.layer.appendChild(el)
    setTimeout(() => el.remove(), 950)
  }
}

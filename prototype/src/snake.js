import * as THREE from 'three'
import { COLORS, START_LENGTH, MAX_LENGTH } from './config.js'
import { toonMat, ball, addOutline } from './toon.js'
import { cellToWorld } from './world.js'

const BAND_A = 0xff8a3d // 橙色条纹
const BAND_B = 0xffd36b // 奶黄条纹
const INK = 0x2a1a2e

export class Snake {
  constructor(scene) {
    this.scene = scene
    this.cells = []
    this.dir = { x: 1, z: 0 }
    this.queue = []
    this.grow = 0
    this.angle = 0
    this.pulse = 0        // 吃到糖果时头部弹跳（0~1，外部衰减）
    this.shielded = false // 护盾光环
    this._bodyGeo = new THREE.SphereGeometry(1, 18, 14) // 所有身体节段共享几何体
    this._matA = toonMat(BAND_A)
    this._matB = toonMat(BAND_B)
    this._buildHead()
    this._buildBodyPool()
    this.reset()
  }

  get length() { return this.cells.length }

  reset() {
    this.cells = []
    const cx = 11, cz = 11
    for (let i = 0; i < START_LENGTH; i++) {
      this.cells.push({ x: cx - i, z: cz, px: cx - i, pz: cz })
    }
    this.dir = { x: 1, z: 0 }
    this.queue = []
    this.grow = 0
    this.angle = Math.PI / 2
    this.pulse = 0
    this.shielded = false
    this.updateVisual(1, 0)
  }

  _buildHead() {
    this.head = new THREE.Group()
    const skull = ball(0.42, COLORS.snakeHead)
    skull.castShadow = true
    skull.scale.set(1, 0.92, 1.04)
    addOutline(skull, 1.06)
    this.head.add(skull)

    // 腮红
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff6f9c, transparent: true, opacity: 0.75 })
    for (const sx of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), blushMat)
      b.scale.set(1, 0.6, 0.35)
      b.position.set(sx * 0.25, -0.07, 0.33)
      this.head.add(b)
    }

    // 大眼睛（带高光）
    this.eyes = []
    for (const sx of [-1, 1]) {
      const eye = new THREE.Group()
      const white = ball(0.12, 0xffffff)
      const pupil = ball(0.065, INK)
      pupil.position.set(0, 0.012, 0.08)
      const shine = ball(0.025, 0xffffff)
      shine.position.set(0.028, 0.045, 0.125)
      eye.add(white, pupil, shine)
      eye.position.set(sx * 0.17, 0.14, 0.33)
      this.head.add(eye)
      this.eyes.push(eye)
    }

    // 微笑嘴
    const mouth = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.018, 6, 14, Math.PI),
      toonMat(INK),
    )
    mouth.rotation.z = Math.PI
    mouth.position.set(0, -0.13, 0.36)
    this.head.add(mouth)

    // 粉色蝴蝶结
    const bowMat = toonMat(0xff6fa5)
    for (const sx of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), bowMat)
      b.scale.set(1.25, 0.8, 0.55)
      b.position.set(sx * 0.13, 0.36, -0.1)
      b.rotation.z = sx * 0.45
      this.head.add(b)
    }
    const knot = ball(0.05, 0xff3f7f)
    knot.position.set(0, 0.37, -0.1)
    this.head.add(knot)

    // 分叉舌头
    this.tongue = new THREE.Group()
    const tMat = toonMat(0xff4d6d)
    for (const sx of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26, 6), tMat)
      t.rotation.x = Math.PI / 2
      t.rotation.z = sx * 0.35
      t.position.set(sx * 0.05, 0, 0.13)
      this.tongue.add(t)
    }
    this.tongue.position.set(0, -0.03, 0.44)
    this.head.add(this.tongue)

    // 护盾光环
    this.aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.035, 6, 28),
      new THREE.MeshBasicMaterial({ color: 0x4da6ff, transparent: true, opacity: 0.85 }),
    )
    this.aura.rotation.x = Math.PI / 2
    this.aura.position.y = -0.1
    this.aura.visible = false
    this.head.add(this.aura)

    this.scene.add(this.head)
  }

  _buildBodyPool() {
    this.bodyMeshes = []
    for (let i = 0; i < MAX_LENGTH - 1; i++) {
      const m = new THREE.Mesh(this._bodyGeo, this._matA)
      m.castShadow = true
      addOutline(m, 1.12)
      m.visible = false
      this.scene.add(m)
      this.bodyMeshes.push(m)
    }
  }

  _radius(i) {
    return 0.36 - Math.min(i * 0.006, 0.15)
  }

  // 每两节换一次颜色，形成糖果条纹
  _bandMat(i) {
    return Math.floor(i / 2) % 2 === 0 ? this._matA : this._matB
  }

  queueDir(dx, dz) {
    const last = this.queue.length ? this.queue[this.queue.length - 1] : this.dir
    if (last.x === -dx && last.z === -dz) return false // 禁止掉头
    if (last.x === dx && last.z === dz) return false   // 重复
    if (this.queue.length < 3) this.queue.push({ x: dx, z: dz })
    return true
  }

  step() {
    if (this.queue.length) this.dir = this.queue.shift()
    const head = this.cells[0]
    for (const c of this.cells) { c.px = c.x; c.pz = c.z }
    const nx = head.x + this.dir.x
    const nz = head.z + this.dir.z
    this.cells.unshift({ x: nx, z: nz, px: head.x, pz: head.z })
    if (this.grow > 0) this.grow--
    else this.cells.pop()
    return { x: nx, z: nz }
  }

  shrink(n) {
    n = Math.min(n, Math.max(0, this.cells.length - 3))
    for (let i = 0; i < n; i++) this.cells.pop()
  }

  setShield(on) {
    this.shielded = on
  }

  headCell() { return this.cells[0] }

  occupies(cx, cz, ignoreHead = false) {
    const start = ignoreHead ? 1 : 0
    for (let i = start; i < this.cells.length; i++) {
      if (this.cells[i].x === cx && this.cells[i].z === cz) return true
    }
    return false
  }

  // t: 0~1 逻辑步之间的插值；time: 秒（动画）
  updateVisual(t, time) {
    const tt = t * t * (3 - 2 * t) // smoothstep
    for (let i = 0; i < this.cells.length; i++) {
      const c = this.cells[i]
      const x = c.px + (c.x - c.px) * tt
      const z = c.pz + (c.z - c.pz) * tt
      const w = cellToWorld(x, z)
      if (i === 0) {
        this.head.position.set(w.x, 0.44, w.z)
      } else {
        const r = this._radius(i)
        const m = this.bodyMeshes[i - 1]
        m.visible = true
        m.position.set(w.x, r, w.z)
        m.scale.setScalar(r)
        m.material = this._bandMat(i)
      }
    }
    // 隐藏多余身体
    for (let i = this.cells.length - 1; i < this.bodyMeshes.length; i++) {
      this.bodyMeshes[i].visible = false
    }
    // 头部朝向平滑
    const target = Math.atan2(this.dir.x, this.dir.z)
    let d = target - this.angle
    while (d > Math.PI) d -= Math.PI * 2
    while (d < -Math.PI) d += Math.PI * 2
    this.angle += d * Math.min(1, 0.35)
    this.head.rotation.y = this.angle
    // 吃到时弹跳
    this.head.scale.setScalar(1 + this.pulse * 0.22)
    // 护盾光环呼吸
    this.aura.visible = this.shielded
    this.aura.scale.setScalar(1 + Math.sin(time * 6) * 0.05)
    // 舌头吞吐
    const flick = Math.sin(time * 7) > 0.55 ? 1 : 0.25
    this.tongue.scale.z = flick
    // 眨眼
    const blink = (time % 3.7) < 0.12 ? 0.12 : 1
    for (const e of this.eyes) e.scale.y = blink
  }

  headWorld() {
    const w = cellToWorld(this.cells[0].x, this.cells[0].z)
    return new THREE.Vector3(w.x, 0.44, w.z)
  }
}

import * as THREE from 'three'
import { GRID, POWER_TYPES, MAGNET_RADIUS } from './config.js'
import { toonMat, ball, addOutline } from './toon.js'
import { cellToWorld, key } from './world.js'

const CANDY_COLORS = [0xff6fa5, 0xffd23f, 0x7fd6a8, 0x9ec4ff, 0xff9a5c, 0xc9a0ff]

const POWER_STYLE = {
  speed:  { color: 0xff4d4d, label: '加速' },
  shield: { color: 0x4da6ff, label: '护盾' },
  magnet: { color: 0xb060ff, label: '磁铁' },
  shrink: { color: 0x5fd67f, label: '缩小' },
}

function candyBall(color, r = 0.3) {
  const g = new THREE.Group()
  const b = ball(r, color)
  b.castShadow = true
  addOutline(b, 1.12)
  g.add(b)
  // 糖纸两侧（扭结）
  const wrapMat = toonMat(0xffffff, { transparent: true, opacity: 0.85 })
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 5), wrapMat)
    w.rotation.z = s * Math.PI / 2
    w.position.x = s * (r + 0.08)
    g.add(w)
  }
  return g
}

function goldBall() {
  const g = new THREE.Group()
  const b = ball(0.32, 0xffd700, { emissive: 0x8a6a00 })
  b.castShadow = true
  addOutline(b, 1.1)
  g.add(b)
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.5, 0.05, 8, 20),
    toonMat(0xfff0a8, { emissive: 0x665500 }),
  )
  ring.rotation.x = Math.PI / 2
  g.add(ring)
  // 星光（十字，会闪烁）
  const sparkle = new THREE.Group()
  const sm = new THREE.MeshBasicMaterial({ color: 0xffffff })
  sparkle.add(
    new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), sm),
    new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), sm),
  )
  sparkle.position.set(0.3, 0.3, 0.1)
  g.add(sparkle)
  g.userData.sparkle = sparkle
  return g
}

function powerMesh(type) {
  const st = POWER_STYLE[type]
  const g = new THREE.Group()
  if (type === 'speed') {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 10), toonMat(st.color))
    c.rotation.x = Math.PI
    c.position.y = 0.1
    c.castShadow = true
    addOutline(c, 1.1)
    g.add(c)
  } else if (type === 'shield') {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 6), toonMat(st.color))
    c.castShadow = true
    addOutline(c, 1.1)
    g.add(c)
  } else if (type === 'magnet') {
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.11, 10, 16, Math.PI), toonMat(st.color))
    t.rotation.z = Math.PI
    t.castShadow = true
    addOutline(t, 1.1)
    g.add(t)
  } else {
    const b = ball(0.26, st.color)
    b.castShadow = true
    addOutline(b, 1.12)
    g.add(b)
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), toonMat(0x2f8f4f))
    leaf.position.y = 0.34
    g.add(leaf)
  }
  return g
}

export class FoodManager {
  constructor(scene, world, snake) {
    this.scene = scene
    this.world = world
    this.snake = snake
    this.items = []
  }

  reset() {
    for (const it of this.items) this._removeObjects(it)
    this.items = []
  }

  _removeObjects(it) {
    this.scene.remove(it.mesh)
    this.scene.remove(it.halo)
  }

  populate() {
    for (let i = 0; i < 3; i++) this._spawn('normal')
    this._spawn('gold')
  }

  _freeCell(minHeadDist = 2) {
    for (let k = 0; k < 400; k++) {
      const cx = 1 + Math.floor(Math.random() * (GRID - 2))
      const cz = 1 + Math.floor(Math.random() * (GRID - 2))
      if (this.world.obstacles.has(key(cx, cz))) continue
      if (this.snake.occupies(cx, cz)) continue
      const h = this.snake.headCell()
      if (Math.abs(cx - h.x) + Math.abs(cz - h.z) < minHeadDist) continue
      if (this.items.some(it => Math.abs(it.cx - cx) < 0.5 && Math.abs(it.cz - cz) < 0.5)) continue
      return { cx, cz }
    }
    return null
  }

  _spawn(type) {
    const p = this._freeCell()
    if (!p) return null
    let mesh, kind, power = null, haloColor
    if (type === 'normal') {
      mesh = candyBall(CANDY_COLORS[Math.floor(Math.random() * CANDY_COLORS.length)])
      kind = 'normal'
      haloColor = 0xffffff
    } else if (type === 'gold') {
      mesh = goldBall()
      kind = 'gold'
      haloColor = 0xffd700
    } else {
      mesh = powerMesh(type)
      kind = 'power'
      power = type
      haloColor = POWER_STYLE[type].color
    }
    const w = cellToWorld(p.cx, p.cz)
    const y = kind === 'power' ? 0.55 : 0.4
    mesh.position.set(w.x, y, w.z)
    this.scene.add(mesh)

    // 地面光环（脉冲，提示可吃）
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.035, 6, 24),
      new THREE.MeshBasicMaterial({ color: haloColor, transparent: true, opacity: 0.75 }),
    )
    halo.rotation.x = Math.PI / 2
    halo.position.set(w.x, 0.03, w.z)
    this.scene.add(halo)

    const it = {
      type: kind, power, cx: p.cx, cz: p.cz, mesh, halo,
      phase: Math.random() * 6, baseY: y,
    }
    this.items.push(it)
    return it
  }

  spawnPowerRandom() {
    const count = this.items.filter(i => i.type === 'power').length
    if (count >= 1) return
    const type = POWER_TYPES[Math.floor(Math.random() * POWER_TYPES.length)]
    this._spawn(type)
  }

  remove(it) {
    this._removeObjects(it)
    const i = this.items.indexOf(it)
    if (i >= 0) this.items.splice(i, 1)
  }

  update(dt, t, magnetTarget) {
    for (const it of this.items) {
      it.mesh.position.y = it.baseY + Math.sin(t * 2.4 + it.phase) * 0.08
      it.mesh.rotation.y += dt * 1.6
      if (magnetTarget && it.type !== 'power') {
        const dx = magnetTarget.x - it.cx
        const dz = magnetTarget.z - it.cz
        const d = Math.hypot(dx, dz)
        if (d < MAGNET_RADIUS && d > 0.001) {
          const pull = Math.min(dt * 7, d)
          it.cx += (dx / d) * pull
          it.cz += (dz / d) * pull
          const w = cellToWorld(it.cx, it.cz)
          it.mesh.position.x = w.x
          it.mesh.position.z = w.z
        }
      }
      // 光环跟随 + 脉冲
      it.halo.position.x = it.mesh.position.x
      it.halo.position.z = it.mesh.position.z
      it.halo.scale.setScalar(1 + Math.sin(t * 4 + it.phase) * 0.12)
      const sp = it.mesh.userData.sparkle
      if (sp) {
        sp.scale.setScalar(0.8 + Math.abs(Math.sin(t * 5 + it.phase)) * 0.5)
        sp.rotation.z += dt * 3
      }
    }
  }

  // 返回被吃掉的 item（蛇头所在格），没有则 null
  eatAt(cx, cz) {
    for (const it of this.items) {
      if (Math.abs(it.cx - cx) < 0.55 && Math.abs(it.cz - cz) < 0.55) return it
    }
    return null
  }
}

export { POWER_STYLE }

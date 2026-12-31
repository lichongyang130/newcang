import * as THREE from 'three'
import { GRID, HALF, COLORS } from './config.js'
import { toonMat, ball, addOutline } from './toon.js'

const CANDY = [0xff6fa5, 0xffd23f, 0x7fd6a8, 0x9ec4ff, 0xff9a5c, 0xc9a0ff]
const MEADOW_Y = -1.32           // 草地高度（蛋糕底座下方）
const CAKE_H = 1.28              // 蛋糕高度（顶面在 y≈0）
const BOARD = GRID + 2.5         // 棋盘/蛋糕边长

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function cellToWorld(cx, cz) {
  return { x: cx - HALF + 0.5, z: cz - HALF + 0.5 }
}
export function worldToCell(x, z) {
  return { cx: Math.floor(x + HALF), cz: Math.floor(z + HALF) }
}
export function key(cx, cz) { return cx + ',' + cz }

// ---- 贴图工具 ----
function makeTexture(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat[0], repeat[1])
  return tex
}

// 糖霜棋盘 + 糖粒
function frostingTexture() {
  const N = GRID
  return makeTexture(1024, 1024, (g, S) => {
    const cell = S / N
    const sprinkles = ['#ff6fa5', '#ffd23f', '#9ec4ff', '#c9a0ff', '#ffffff']
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        g.fillStyle = (i + j) % 2 === 0 ? '#b3f0cf' : '#a2e8c2'
        g.fillRect(i * cell, j * cell, cell, cell)
        g.fillStyle = 'rgba(255,255,255,.55)'
        g.beginPath(); g.arc(i * cell + cell * 0.25, j * cell + cell * 0.3, cell * 0.08, 0, 7); g.fill()
        g.fillStyle = 'rgba(255,182,214,.4)'
        g.beginPath(); g.arc(i * cell + cell * 0.72, j * cell + cell * 0.7, cell * 0.1, 0, 7); g.fill()
        for (let k = 0; k < 3; k++) {
          g.fillStyle = pick(sprinkles)
          g.fillRect(i * cell + rand(0.1, 0.9) * cell, j * cell + rand(0.1, 0.9) * cell, cell * 0.12, cell * 0.04)
        }
      }
    }
  })
}

// 糖果条纹（围栏、糖果柱）
function stripeTexture(c1, c2, rx = 6, ry = 1) {
  return makeTexture(128, 128, (g) => {
    g.fillStyle = c1
    g.fillRect(0, 0, 128, 128)
    g.fillStyle = c2
    for (let i = -128; i < 256; i += 32) {
      g.beginPath()
      g.moveTo(i, 128); g.lineTo(i + 16, 128); g.lineTo(i + 128, 0); g.lineTo(i + 112, 0)
      g.closePath(); g.fill()
    }
  }, [rx, ry])
}

// 蛋糕分层（从上到下的颜色带）
function bandTexture(colors) {
  return makeTexture(64, 256, (g, w, h) => {
    const bh = h / colors.length
    colors.forEach((col, i) => {
      g.fillStyle = col
      g.fillRect(0, i * bh, w, bh + 1)
    })
  })
}

// 草地：奶绿底 + 彩色小圆点
function meadowTexture() {
  return makeTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#c4f5dc'
    g.fillRect(0, 0, w, h)
    for (let k = 0; k < 90; k++) {
      g.fillStyle = pick(['#ffd6ea', '#fff6b8', '#d3f0ff', '#e8ffd6'])
      g.beginPath(); g.arc(rand(0, w), rand(0, h), rand(1.5, 3.5), 0, 7); g.fill()
    }
  }, [40, 40])
}

export class World {
  constructor(scene) {
    this.scene = scene
    this.group = new THREE.Group()
    this.obstacles = new Set()
    this.animated = []
    scene.add(this.group)
    this._buildShared()
    this._buildLights()
    this._buildMeadow()
    this._buildCake()
    this._buildWalls()
    this._buildScenery()
    this._buildDecor()
  }

  _buildShared() {
    this.candyMats = CANDY.map((c) => toonMat(c))
    this.pillarGeo = new THREE.CylinderGeometry(0.22, 0.26, 1, 12)
    this.pillarMat = new THREE.MeshToonMaterial({ map: stripeTexture('#ff5d8f', '#fff6fa', 1, 5) })
    this.capGeo = new THREE.SphereGeometry(0.28, 12, 8)
    this.gumGeo = new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)
    this.puffGeo = new THREE.SphereGeometry(1, 12, 8)
    this.poleGeo = new THREE.CylinderGeometry(0.07, 0.09, 2.4, 8)
    this.poleMat = toonMat(0xfff3e0)
    this.puffMats = [toonMat(0xffb3d9), toonMat(0xffffff)]
    this.sprinkleGeo = new THREE.BoxGeometry(0.22, 0.05, 0.05)
    this.sprinkleMats = [0xff6fa5, 0xffd23f, 0x9ec4ff, 0x7fd6a8, 0xffffff].map((c) => toonMat(c))
  }

  _buildLights() {
    const hemi = new THREE.HemisphereLight(0xfff6ff, 0xffc9e4, 1.1)
    this.group.add(hemi)
    const sun = new THREE.DirectionalLight(0xffffff, 1.5)
    sun.position.set(14, 22, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    const d = HALF + 4
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d
    sun.shadow.camera.near = 1; sun.shadow.camera.far = 60
    sun.shadow.bias = -0.0008
    this.group.add(sun)
    this.sun = sun
    const fill = new THREE.DirectionalLight(0xdcf0ff, 0.45)
    fill.position.set(-14, 10, -12)
    this.group.add(fill)
  }

  // 大片草地 + 远景糖果小山
  _buildMeadow() {
    const meadow = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 260),
      new THREE.MeshToonMaterial({ map: meadowTexture() }),
    )
    meadow.rotation.x = -Math.PI / 2
    meadow.position.y = MEADOW_Y
    meadow.receiveShadow = true
    this.group.add(meadow)

    const hills = [
      [-44, -30, 9, 0xffc2e0], [42, -38, 11, 0xb8ead0],
      [-40, 36, 10, 0xfff0b8], [46, 30, 12, 0xffd0e2],
      [0, -58, 14, 0xd9c2ff], [-6, 60, 13, 0xbff0e0],
    ]
    for (const [x, z, r, col] of hills) {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        toonMat(col),
      )
      hill.position.set(x, MEADOW_Y, z)
      hill.scale.set(1, 0.8, 1)
      this.group.add(hill)
    }
  }

  // 蛋糕底座：分层侧面 + 顶部奶油滴落
  _buildCake() {
    const side = new THREE.MeshToonMaterial({
      map: bandTexture(['#fff4f7', '#ff8fb8', '#fff4f7', '#ffd98a', '#ffe7a6', '#8a5a3b']),
    })
    const base = new THREE.Mesh(new THREE.BoxGeometry(BOARD, CAKE_H, BOARD), side)
    base.position.y = -CAKE_H / 2 - 0.02
    base.castShadow = true
    base.receiveShadow = true
    this.group.add(base)

    // 棋盘面（糖霜）
    const board = new THREE.Mesh(
      new THREE.PlaneGeometry(BOARD, BOARD),
      new THREE.MeshToonMaterial({ map: frostingTexture() }),
    )
    board.rotation.x = -Math.PI / 2
    board.receiveShadow = true
    this.group.add(board)

    // 奶油滴落
    const creamMat = toonMat(0xffffff)
    const half = BOARD / 2
    const dripGeo = new THREE.SphereGeometry(0.2, 10, 8)
    for (let t = -half + 0.6; t < half; t += 0.9) {
      for (const [x, z] of [[t, half], [t, -half], [half, t], [-half, t]]) {
        if (Math.random() < 0.35) continue
        const d = new THREE.Mesh(dripGeo, creamMat)
        d.position.set(x, -0.08 - Math.random() * 0.2, z)
        d.scale.set(1, 1.2 + Math.random() * 1.2, 1)
        this.group.add(d)
      }
    }
  }

  // 糖果柱围栏（替代原来的条纹墙）
  _buildWalls() {
    const railMat = new THREE.MeshToonMaterial({ map: stripeTexture('#ff8fc7', '#fff0f6', 8, 1) })
    const postMat = new THREE.MeshToonMaterial({ map: stripeTexture('#ff5d8f', '#fff0f6', 1, 4) })
    const postGeo = new THREE.CylinderGeometry(0.1, 0.1, 1, 10)
    const capGeo = new THREE.SphereGeometry(0.16, 12, 8)
    const capMat = toonMat(0xffd23f)
    const E = HALF + 0.3
    const L = GRID + 0.6
    const N = Math.round(L)
    const railGeoX = new THREE.BoxGeometry(L, 0.16, 0.14)
    const railGeoZ = new THREE.BoxGeometry(0.14, 0.16, L)
    for (const sgn of [-1, 1]) {
      for (const isX of [true, false]) {
        const pos = sgn * E
        for (const y of [0.35, 0.75]) {
          const r = new THREE.Mesh(isX ? railGeoX : railGeoZ, railMat)
          r.position.set(isX ? 0 : pos, y, isX ? pos : 0)
          r.castShadow = true
          this.group.add(r)
        }
        for (let i = 0; i <= N; i++) {
          const t = -L / 2 + i * (L / N)
          const px = isX ? t : pos
          const pz = isX ? pos : t
          const p = new THREE.Mesh(postGeo, postMat)
          p.position.set(px, 0.5, pz)
          p.castShadow = true
          const cap = new THREE.Mesh(capGeo, capMat)
          cap.position.set(px, 1.02, pz)
          this.group.add(p, cap)
        }
      }
    }
  }

  _findSpot(size, minCenterDist) {
    for (let k = 0; k < 300; k++) {
      const cx = 1 + Math.floor(Math.random() * (GRID - 1 - size))
      const cz = 1 + Math.floor(Math.random() * (GRID - 1 - size))
      let ok = true
      for (let dx = 0; dx < size && ok; dx++) {
        for (let dz = 0; dz < size && ok; dz++) {
          const x = cx + dx, z = cz + dz
          if (Math.abs(x - HALF) < minCenterDist && Math.abs(z - HALF) < minCenterDist) ok = false
          if (this.obstacles.has(key(x, z))) ok = false
        }
      }
      if (ok) return { cx, cz }
    }
    return null
  }

  _buildScenery() {
    // 棒棒糖树（障碍物）
    for (let i = 0; i < 13; i++) {
      const p = this._findSpot(1, 3)
      if (!p) continue
      this.obstacles.add(key(p.cx, p.cz))
      this.group.add(this._lollipopTree(cellToWorld(p.cx, p.cz)))
    }
    // 果冻蘑菇（障碍物）
    for (let i = 0; i < 8; i++) {
      const p = this._findSpot(1, 3)
      if (!p) continue
      this.obstacles.add(key(p.cx, p.cz))
      this.group.add(this._mushroom(cellToWorld(p.cx, p.cz)))
    }
    // 姜饼小屋（障碍物，占 2x2）
    for (let i = 0; i < 3; i++) {
      const p = this._findSpot(2, 4)
      if (!p) continue
      const w = cellToWorld(p.cx, p.cz)
      for (let dx = 0; dx < 2; dx++) for (let dz = 0; dz < 2; dz++) {
        this.obstacles.add(key(p.cx + dx, p.cz + dz))
      }
      this.group.add(this._house(w.x + 0.5, w.z + 0.5))
    }

    // 远景棉花糖云带（位于草地外围，不挡视线）
    for (let i = 0; i < 14; i++) {
      const cloud = this._cloud()
      const a = Math.random() * Math.PI * 2
      const r = rand(34, 58)
      cloud.position.set(Math.cos(a) * r, rand(2, 7), Math.sin(a) * r)
      cloud.scale.setScalar(rand(1.6, 2.6))
      cloud.userData.baseY = cloud.position.y
      cloud.userData.phase = Math.random() * 10
      this.animated.push({ obj: cloud, kind: 'bob' })
      this.group.add(cloud)
    }

    // 外圈大棒棒糖树（会摇摆）
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + rand(-0.15, 0.15)
      const R = HALF + rand(8, 13)
      this.group.add(this._lollipopTree({ x: Math.cos(ang) * R, z: Math.sin(ang) * R }, 2.2))
    }
  }

  // 棋盘外的装饰：糖果柱、软糖、棉花糖树、彩色糖粒
  _buildDecor() {
    const outside = () => {
      for (let k = 0; k < 40; k++) {
        const x = rand(-58, 58), z = rand(-58, 58)
        if (Math.abs(x) < BOARD / 2 + 3 && Math.abs(z) < BOARD / 2 + 3) continue
        return { x, z }
      }
      return null
    }

    for (let i = 0; i < 26; i++) {
      const p = outside(); if (!p) continue
      this.group.add(this._pillar(p.x, p.z, rand(1.2, 2.6)))
    }
    for (let i = 0; i < 26; i++) {
      const p = outside(); if (!p) continue
      this.group.add(this._gumdrop(p.x, p.z, rand(0.5, 1.2)))
    }
    for (let i = 0; i < 14; i++) {
      const p = outside(); if (!p) continue
      this.group.add(this._cottonTree(p.x, p.z))
    }
    for (let i = 0; i < 140; i++) {
      const p = outside(); if (!p) continue
      const m = new THREE.Mesh(this.sprinkleGeo, pick(this.sprinkleMats))
      m.position.set(p.x, MEADOW_Y + 0.03, p.z)
      m.rotation.y = Math.random() * Math.PI
      this.group.add(m)
    }
  }

  _pillar(x, z, h) {
    const g = new THREE.Group()
    const body = new THREE.Mesh(this.pillarGeo, this.pillarMat)
    body.scale.set(1, h, 1)
    body.position.y = h / 2
    body.castShadow = true
    g.add(body)
    const cap = new THREE.Mesh(this.capGeo, pick(this.candyMats))
    cap.position.y = h + 0.12
    cap.castShadow = true
    g.add(cap)
    g.position.set(x, MEADOW_Y, z)
    return g
  }

  _gumdrop(x, z, r) {
    const m = new THREE.Mesh(this.gumGeo, pick(this.candyMats))
    m.scale.set(r, r * 0.75, r)
    m.position.set(x, MEADOW_Y, z)
    m.castShadow = true
    return m
  }

  _cottonTree(x, z) {
    const g = new THREE.Group()
    const pole = new THREE.Mesh(this.poleGeo, this.poleMat)
    pole.position.y = 1.2
    g.add(pole)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2
      const puff = new THREE.Mesh(this.puffGeo, pick(this.puffMats))
      const s = rand(0.45, 0.7)
      puff.scale.setScalar(s)
      puff.position.set(Math.cos(a) * 0.35, 2.5 + rand(-0.1, 0.25), Math.sin(a) * 0.35)
      g.add(puff)
    }
    const top = new THREE.Mesh(this.puffGeo, this.puffMats[0])
    top.scale.setScalar(0.55)
    top.position.y = 2.75
    g.add(top)
    g.position.set(x, MEADOW_Y, z)
    return g
  }

  _lollipopTree(p, s = 1) {
    const g = new THREE.Group()
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16 * s, 0.2 * s, 1.4 * s, 10),
      toonMat(COLORS.trunk),
    )
    trunk.position.y = 0.7 * s
    trunk.castShadow = true
    g.add(trunk)
    const candy = ball(0.62 * s, pick(CANDY))
    candy.position.y = 1.75 * s
    candy.castShadow = true
    addOutline(candy, 1.08)
    g.add(candy)
    const dot = ball(0.2 * s, 0xffffff)
    dot.position.set(0.28 * s, 1.95 * s, 0.2 * s)
    g.add(dot)
    g.position.set(p.x, 0, p.z)
    g.userData.phase = Math.random() * 6
    this.animated.push({ obj: g, kind: 'tree' })
    return g
  }

  _mushroom(p) {
    const g = new THREE.Group()
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.26, 0.6, 10),
      toonMat(0xfff3e0),
    )
    stem.position.y = 0.3
    stem.castShadow = true
    g.add(stem)
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      toonMat(Math.random() < 0.5 ? 0xff5d7e : 0xffd23f),
    )
    cap.position.y = 0.55
    cap.castShadow = true
    addOutline(cap, 1.07)
    g.add(cap)
    // 蘑菇上的白色糖点
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2
      const dot = ball(0.07, 0xffffff)
      dot.position.set(Math.cos(a) * 0.3, 0.92, Math.sin(a) * 0.3)
      g.add(dot)
    }
    g.position.set(p.x, 0, p.z)
    return g
  }

  _house(x, z) {
    const g = new THREE.Group()
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 1.9), toonMat(COLORS.house))
    body.position.y = 0.7
    body.castShadow = true
    body.receiveShadow = true
    addOutline(body, 1.05)
    g.add(body)
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.0, 4), toonMat(COLORS.roof))
    roof.position.y = 1.9
    roof.rotation.y = Math.PI / 4
    roof.castShadow = true
    g.add(roof)
    // 门和窗
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.06), toonMat(0x8a5a3b))
    door.position.set(0, 0.35, 0.96)
    g.add(door)
    for (const dx of [-0.6, 0.6]) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.06), toonMat(0xbfe8ff))
      win.position.set(dx, 0.85, 0.96)
      g.add(win)
    }
    // 屋顶糖果
    const gum = ball(0.22, 0xff6fa5)
    gum.position.set(0.5, 1.45, 0.5)
    g.add(gum)
    g.position.set(x, 0, z)
    return g
  }

  _cloud() {
    const g = new THREE.Group()
    const mat = toonMat(COLORS.cloud)
    const n = 5 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(1.0 + Math.random() * 0.8, 14, 10), mat)
      s.position.set((i - n / 2) * 1.1, Math.random() * 0.5, (Math.random() - 0.5) * 1.2)
      g.add(s)
    }
    return g
  }

  update(dt, t) {
    for (const a of this.animated) {
      if (a.kind === 'bob') {
        a.obj.position.y = a.obj.userData.baseY + Math.sin(t * 0.5 + a.obj.userData.phase) * 0.5
      } else if (a.kind === 'tree') {
        a.obj.rotation.z = Math.sin(t * 1.2 + a.obj.userData.phase) * 0.05
      }
    }
  }
}

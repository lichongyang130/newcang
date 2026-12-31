import * as THREE from 'three'
import {
  GRID, BASE_INTERVAL, SPEED_INTERVAL, MIN_INTERVAL,
  FOOD_SCORE, GOLD_SCORE, COMBO_WINDOW,
  SPEED_DURATION, SHIELD_DURATION, MAGNET_DURATION, COLORS,
  CANDY_PALETTE, POWER_COLOR,
} from './config.js'
import { World, key, cellToWorld } from './world.js'
import { Snake } from './snake.js'
import { FoodManager } from './food.js'
import { Input } from './input.js'
import { Audio } from './audio.js'
import { UI } from './ui.js'
import { FX } from './fx.js'
import { buildSky } from './sky.js'

const POWER_LABEL = { speed: '⚡ 加速×2', shield: '🛡 护盾', magnet: '🧲 磁铁', shrink: '🍃 瘦身' }
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// ---------- 渲染基础 ----------
const app = document.getElementById('app')
const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
app.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.fog = new THREE.Fog(COLORS.fog, 36, 85)
buildSky(scene)

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 260)
camera.position.set(0, 16, 19)
camera.lookAt(0, 0.5, 0)

const ui = new UI()
const audio = new Audio()
const fx = new FX(scene, camera)

// ---------- 游戏对象 ----------
let world = new World(scene)
const snake = new Snake(scene)
const food = new FoodManager(scene, world, snake)

const input = new Input((x, z) => { if (state === 'playing') snake.queueDir(x, z) })
input.attach()
food.populate()

// ---------- 游戏状态 ----------
let state = 'idle' // idle | playing | over
let score = 0
let best = Number(localStorage.getItem('candySnakeBest') || 0)
let level = 1
let levelStartScore = 0
let goalTarget = 100
let combo = 0
let comboTimer = 0
let powers = { speed: 0, shield: 0, magnet: 0 }
let acc = 0
let trailTimer = 0

const clock = new THREE.Clock()
const camTarget = new THREE.Vector3(0, 16, 19)
const lookTarget = new THREE.Vector3(0, 0.5, 0)

function disposeGroup(g) {
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose()
    if (o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      mats.forEach((m) => m.dispose())
    }
  })
}

function currentInterval() {
  const lv = level - 1
  let iv = Math.max(MIN_INTERVAL, BASE_INTERVAL - lv * 0.008)
  if (powers.speed > 0) iv = Math.max(0.072, SPEED_INTERVAL - lv * 0.004)
  return iv
}

function headPos() { return snake.headWorld() }
function itemPos(it) {
  const w = cellToWorld(it.cx, it.cz)
  return new THREE.Vector3(w.x, 0.5, w.z)
}

function startGame() {
  scene.remove(world.group)
  disposeGroup(world.group)
  world = new World(scene)
  food.world = world
  snake.reset()
  food.reset()
  food.populate()

  score = 0
  level = 1
  levelStartScore = 0
  goalTarget = 100
  combo = 0
  comboTimer = 0
  powers = { speed: 0, shield: 0, magnet: 0 }
  acc = 0
  trailTimer = 0
  state = 'playing'
  input.enabled = true

  ui.hideOverlays()
  ui.clearPowers()
  ui.setLevel(level)
  ui.setScore(0)
  ui.setLen(snake.length)
  ui.setGoal(0, goalTarget)
  ui.toast('第 1 关开始！')
  audio.click()
}

function die(reason) {
  state = 'over'
  input.enabled = false
  audio.die()
  fx.burst(headPos(), 0xff5d7e, 36, 7, 1.2)
  fx.shake(0.45)
  snake.setShield(false)
  if (score > best) {
    best = score
    localStorage.setItem('candySnakeBest', String(best))
  }
  ui.showOver(score, best, reason)
}

function stepLogic() {
  const head = snake.headCell()
  const d = snake.queue.length ? snake.queue[0] : snake.dir
  const nx = head.x + d.x
  const nz = head.z + d.z

  const out = nx < 0 || nx >= GRID || nz < 0 || nz >= GRID
  const obstacle = !out && world.obstacles.has(key(nx, nz))
  const willEat = food.eatAt(nx, nz)
  const growing = snake.grow > 0 || !!willEat

  let self = false
  if (!out) {
    const cells = snake.cells
    for (let i = 0; i < cells.length; i++) {
      if (cells[i].x === nx && cells[i].z === nz) {
        if (i === cells.length - 1 && !growing) continue // 尾部本步会移走
        self = true
        break
      }
    }
  }

  if (out || obstacle || self) {
    if (powers.shield > 0) {
      powers.shield = 0
      audio.shieldSave()
      ui.toast('🛡 护盾挡下了致命一击！')
      fx.burst(headPos(), 0x4da6ff, 30, 6, 0.9)
      fx.shake(0.25)
      return
    }
    snake.step()
    die(out ? '撞墙了！' : obstacle ? '撞到障碍物！' : '咬到自己了！')
    return
  }

  snake.step()
  if (willEat) handleEat(willEat)
}

function handleEat(item) {
  const at = itemPos(item)
  food.remove(item)

  if (item.type === 'normal') {
    snake.grow += 1
    combo = comboTimer > 0 ? combo + 1 : 1
    comboTimer = COMBO_WINDOW
    const mult = Math.min(Math.max(combo, 1), 5)
    const speedMult = powers.speed > 0 ? 2 : 1
    const pts = FOOD_SCORE * speedMult * mult
    score += pts
    audio.eat(combo)
    if (mult >= 2) ui.showCombo(mult)
    fx.burst(at, pick(CANDY_PALETTE), 16)
    fx.popText(`+${pts}`, at, '#ff4f8b')
    snake.pulse = 1
    if (Math.random() < 0.16) food.spawnPowerRandom()
    food._spawn('normal')
  } else if (item.type === 'gold') {
    snake.grow += 2
    const pts = GOLD_SCORE * (powers.speed > 0 ? 2 : 1)
    score += pts
    audio.gold()
    fx.burst(at, 0xffd700, 28, 6, 0.9)
    fx.popText(`+${pts} ★`, at, '#e0a000')
    snake.pulse = 1.6
    food._spawn('gold')
  } else {
    applyPower(item.power)
    audio.power()
    fx.burst(at, POWER_COLOR[item.power], 26, 6, 0.9)
    fx.popText(POWER_LABEL[item.power], at, '#7a3cff')
    snake.pulse = 1.2
  }

  ui.setScore(score)
  ui.setLen(snake.length)
  ui.setGoal(score - levelStartScore, goalTarget)
  checkLevel()
}

function applyPower(type) {
  if (type === 'speed') {
    powers.speed = SPEED_DURATION
    ui.toast('⚡ 加速 + 得分翻倍！')
  } else if (type === 'shield') {
    powers.shield = SHIELD_DURATION
    ui.toast('🛡 护盾护体！')
  } else if (type === 'magnet') {
    powers.magnet = MAGNET_DURATION
    ui.toast('🧲 磁铁吸附糖果！')
  } else if (type === 'shrink') {
    snake.shrink(3)
    ui.toast('🍃 瘦身成功！')
    ui.setLen(snake.length)
  }
}

function checkLevel() {
  if (score - levelStartScore < goalTarget) return
  level += 1
  levelStartScore = score
  goalTarget = 100 + (level - 1) * 60
  ui.setLevel(level)
  ui.setGoal(0, goalTarget)
  ui.toast(`🎉 第 ${level} 关！速度提升`)
  audio.levelUp()
  fx.burst(headPos(), 0xffd23f, 40, 8, 1.2)
  fx.shake(0.15)
}

// ---------- 主循环 ----------
function animate() {
  requestAnimationFrame(animate)
  const dt = Math.min(clock.getDelta(), 0.05)
  const t = clock.elapsedTime

  world.update(dt, t)
  fx.update(dt)
  snake.pulse = Math.max(0, snake.pulse - dt * 4)

  let boosting = false
  if (state === 'playing') {
    for (const k of ['speed', 'shield', 'magnet']) {
      if (powers[k] > 0) powers[k] = Math.max(0, powers[k] - dt)
    }
    if (comboTimer > 0) {
      comboTimer -= dt
      if (comboTimer <= 0) { combo = 0; ui.hideCombo() }
    }
    ui.tickPowers(powers)
    snake.setShield(powers.shield > 0)

    acc += dt
    let iv = currentInterval()
    let guard = 0
    while (acc >= iv && state === 'playing' && guard++ < 8) {
      acc -= iv
      stepLogic()
      iv = currentInterval()
    }
    if (acc > iv) acc = iv

    snake.updateVisual(iv > 0 ? Math.min(acc / iv, 1) : 1, t)

    // 加速时尾迹闪光
    boosting = powers.speed > 0 && state === 'playing'
    if (boosting) {
      trailTimer -= dt
      if (trailTimer <= 0) {
        trailTimer = 0.05
        fx.burst(headPos(), 0xffe066, 1, 1.2, 0.4)
      }
    }

    const hw = snake.headWorld()
    camTarget.set(hw.x, 15.5, hw.z + 11)
    camera.position.lerp(camTarget, 1 - Math.exp(-dt * 3.2))
    lookTarget.lerp(new THREE.Vector3(hw.x, 0.6, hw.z), 1 - Math.exp(-dt * 5))
    camera.lookAt(lookTarget)

    food.update(dt, t, powers.magnet > 0 ? snake.headCell() : null)
  } else {
    // 待机：环绕镜头展示糖果森林
    const a = t * 0.12
    camTarget.set(Math.sin(a) * 19, 13.5, Math.cos(a) * 19)
    camera.position.lerp(camTarget, 1 - Math.exp(-dt * 1.5))
    camera.lookAt(0, 0.5, 0)
    snake.updateVisual(1, t)
    food.update(dt, t, null)
  }

  // 加速时镜头拉远（FOV 拉伸，带速度感）
  const fovTarget = boosting ? 63 : 55
  if (Math.abs(camera.fov - fovTarget) > 0.05) {
    camera.fov += (fovTarget - camera.fov) * (1 - Math.exp(-dt * 4))
    camera.updateProjectionMatrix()
  }

  // 镜头震动：临时偏移，渲染后还原，避免累积
  const sh = fx.shakeOffset(dt)
  camera.position.x += sh.x
  camera.position.y += sh.y
  renderer.render(scene, camera)
  camera.position.x -= sh.x
  camera.position.y -= sh.y
}

// ---------- 事件 ----------
ui.onStart(startGame)
ui.onRestart(startGame)
ui.onMute(() => ui.setMuteIcon(audio.toggleMute()))

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

ui.showStart(best)
ui.hideLoading()
animate()

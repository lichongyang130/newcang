import { test } from 'node:test'
import assert from 'node:assert/strict'

// ---- DOM 桩（world.js 的 CanvasTexture 需要 document）----
globalThis.document = {
  createElement: () => ({
    width: 0, height: 0,
    getContext: () => new Proxy({}, { get: () => () => {} }),
  }),
}

const { Snake } = await import('../src/snake.js')
const { World, cellToWorld, worldToCell, key } = await import('../src/world.js')
const { FoodManager } = await import('../src/food.js')
const { GRID, START_LENGTH } = await import('../src/config.js')

function makeScene() {
  return { add() {}, remove() {} }
}

test('Snake 初始化：长度与初始方向', () => {
  const s = new Snake(makeScene())
  assert.equal(s.length, START_LENGTH)
  assert.deepEqual({ x: s.headCell().x, z: s.headCell().z }, { x: 11, z: 11 })
  assert.deepEqual(s.dir, { x: 1, z: 0 })
})

test('Snake 不能掉头', () => {
  const s = new Snake(makeScene())
  assert.equal(s.queueDir(-1, 0), false) // 与当前方向相反
  assert.equal(s.queueDir(1, 0), false)  // 与当前方向相同
  assert.equal(s.queueDir(0, -1), true)  // 垂直方向可以
  s.step()
  assert.deepEqual(s.dir, { x: 0, z: -1 })
  assert.equal(s.queueDir(0, 1), false) // 新方向的反方向也不行
})

test('Snake step 移动与生长', () => {
  const s = new Snake(makeScene())
  const before = s.length
  s.step()
  assert.equal(s.length, before) // 不生长时长度不变
  assert.equal(s.headCell().x, 12)
  s.grow = 2
  s.step(); s.step()
  assert.equal(s.length, before + 2)
})

test('Snake shrink 不会缩到 3 节以下', () => {
  const s = new Snake(makeScene())
  s.shrink(99)
  assert.equal(s.length, 3)
})

test('Snake occupies 检测身体', () => {
  const s = new Snake(makeScene())
  assert.equal(s.occupies(11, 11), true)  // 头
  assert.equal(s.occupies(8, 11), true)   // 尾
  assert.equal(s.occupies(0, 0), false)
})

test('Snake updateVisual 不抛错', () => {
  const s = new Snake(makeScene())
  s.step()
  s.updateVisual(0.5, 1.23)
  s.updateVisual(1, 2.0)
})

test('World 障碍物与坐标换算', () => {
  const w = new World(makeScene())
  assert.ok(w.obstacles.size > 0, '应有障碍物')
  // 障碍物不在中心出生区
  assert.equal(w.obstacles.has(key(11, 11)), false)
  // 坐标往返
  for (const [cx, cz] of [[0, 0], [11, 11], [21, 21], [5, 17]]) {
    const p = cellToWorld(cx, cz)
    const back = worldToCell(p.x, p.z)
    assert.deepEqual(back, { cx, cz })
  }
})

test('FoodManager 生成与吃食', () => {
  const scene = makeScene()
  const w = new World(scene)
  const s = new Snake(scene)
  const f = new FoodManager(scene, w, s)
  f.populate()
  assert.equal(f.items.length, 4) // 3 普通 + 1 金色
  assert.equal(f.items.filter(i => i.type === 'gold').length, 1)
  // 食物不在蛇身上、不在障碍物上
  for (const it of f.items) {
    assert.equal(s.occupies(it.cx, it.cz), false)
    assert.equal(w.obstacles.has(key(it.cx, it.cz)), false)
    assert.ok(it.cx >= 0 && it.cx < GRID && it.cz >= 0 && it.cz < GRID)
  }
  // eatAt 能找到
  const it = f.items[0]
  assert.equal(f.eatAt(it.cx, it.cz), it)
  assert.equal(f.eatAt(-99, -99), null)
  // 道具生成
  f.spawnPowerRandom()
  assert.ok(f.items.some(i => i.type === 'power'))
  // update 不抛错（含磁铁吸附）
  f.update(0.016, 1.0, s.headCell())
  f.update(0.016, 1.0, null)
})

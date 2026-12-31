// 极简 three.js 桩：只为在 Node 里跑纯逻辑单测，不渲染
const noop = () => {}

export class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this }
  setScalar(s) { this.x = this.y = this.z = s; return this }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this }
  clone() { return new Vec3(this.x, this.y, this.z) }
  lerp(v, a) { return this }
}

export class Color {
  constructor(c) { this.r = 1; this.g = 1; this.b = 1 }
  clone() { return new Color() }
  lerp(c, t) { return this }
  copy(c) { return this }
}

export class Stub {
  constructor(...a) {
    this.position = new Vec3()
    this.rotation = new Vec3()
    this.scale = new Vec3(1, 1, 1)
    this.repeat = new Vec3(1, 1, 1)
    this.offset = new Vec3(0, 0, 0)
    this.children = []
    this.visible = true
    this.userData = {}
    this.material = { color: new Color(), dispose: noop }
    this.geometry = { dispose: noop }
    this.shadow = { mapSize: new Vec3(), camera: {} }
    this.castShadow = false
    this.receiveShadow = false
  }
  add(...o) { this.children.push(...o); return this }
  remove(...o) { return this }
  traverse(fn) { fn(this); for (const c of this.children) c.traverse && c.traverse(fn) }
  lookAt() {}
  dispose() {}
  raycast() {}
}

// three 的具名导出（按需补齐）
export const Group = Stub
export const Mesh = Stub
export const Scene = Stub
export const SphereGeometry = Stub
export const BoxGeometry = Stub
export const PlaneGeometry = Stub
export const ConeGeometry = Stub
export const CylinderGeometry = Stub
export const TorusGeometry = Stub
export const MeshToonMaterial = Stub
export const MeshBasicMaterial = Stub
export const DataTexture = Stub
export const CanvasTexture = Stub
export const HemisphereLight = Stub
export const DirectionalLight = Stub
export const Vector3 = Vec3
export const Fog = Stub
export const PerspectiveCamera = Stub
export const WebGLRenderer = Stub
export const Clock = Stub
export const SRGBColorSpace = 'srgb'
export const RepeatWrapping = 1000
export const NearestFilter = 1003
export const RGBAFormat = 1023
export const BackSide = 1
export const PCFSoftShadowMap = 2

import * as THREE from 'three'

// 3 阶灰度渐变贴图：让 MeshToonMaterial 呈现硬边界卡通光影
let _gradient = null
export function getGradientMap() {
  if (_gradient) return _gradient
  const data = new Uint8Array([
    90, 90, 90, 255,
    175, 175, 175, 255,
    255, 255, 255, 255,
  ])
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  _gradient = tex
  return tex
}

export function toonMat(color, opts = {}) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getGradientMap(),
    ...opts,
  })
}

// 背面外扩描边壳，强化卡通轮廓
const _outlineMat = new THREE.MeshBasicMaterial({
  color: 0x2a1a2e,
  side: THREE.BackSide,
})
export function addOutline(mesh, scale = 1.06) {
  const shell = new THREE.Mesh(mesh.geometry, _outlineMat)
  shell.scale.setScalar(scale)
  shell.raycast = () => {}
  mesh.add(shell)
  return shell
}

// 合并的简易工具：创建球体 mesh
export function ball(radius, color, opts = {}) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 20, 16),
    toonMat(color, opts),
  )
  return m
}

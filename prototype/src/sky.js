import * as THREE from 'three'

// 渐变天空穹顶：顶部天蓝 → 地平线奶粉粉，附带一个柔和的"太阳"光晕
export function buildSky(scene) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      top: { value: new THREE.Color(0x8fd3ff) },
      horizon: { value: new THREE.Color(0xffd6ec) },
      sunDir: { value: new THREE.Vector3(0.5, 0.55, 0.35).normalize() },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, 0.0, 1.0);
        vec3 col = mix(horizon, top, smoothstep(0.0, 0.55, h));
        float s = max(dot(normalize(vDir), normalize(sunDir)), 0.0);
        col += vec3(1.0, 0.93, 0.78) * (pow(s, 6.0) * 0.35 + pow(s, 90.0) * 0.7);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  })
  const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), mat)
  dome.renderOrder = -1
  scene.add(dome)
  return dome
}

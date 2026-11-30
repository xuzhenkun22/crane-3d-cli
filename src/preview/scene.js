import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export function createScene(host, onChange) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.16
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.domElement.setAttribute('aria-label', '可交互的起重机三维模型')
  host.appendChild(renderer.domElement)
  const scene = new T.Scene()
  scene.fog = new T.FogExp2(0x161b21, 0.011)
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 650)
  camera.position.set(20, 13, 23)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.085
  controls.addEventListener('change', onChange)
  controls.autoRotateSpeed = 0.9
  controls.minPolarAngle = 0.001
  controls.maxPolarAngle = Math.PI * 0.507
  scene.add(new T.HemisphereLight(0xe1eafd, 0x928272, 2.0))
  const sun = new T.DirectionalLight(0xffe3c6, 2.5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.045
  sun.shadow.bias = -0.00024
  sun.shadow.radius = 3
  scene.add(sun, sun.target)
  const fill = new T.DirectionalLight(0xb2d2ff, 1.25)
  fill.position.set(4, 11, -13)
  scene.add(fill)
  const floor = new T.Mesh(new T.PlaneGeometry(165, 165), new T.ShadowMaterial({ opacity: 0.31, depthWrite: false }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  const grid = new T.GridHelper(119, 85, 0x4a4c4a, 0x535a60)
  grid.material.transparent = true
  grid.material.opacity = 0.17
  grid.material.depthWrite = false
  scene.add(grid)
  return { scene, camera, renderer, controls, sun, floor, grid }
}

export function fitEnvironment({ scene, camera, sun, floor, grid, model }, kind) {
  const size = model.bounds.getSize(new T.Vector3())
  const worldSize = Math.max(size.x, size.y, size.z, 3)
  const mid = model.bounds.getCenter(new T.Vector3())
  const elevated = ['bridge', 'hoist'].includes(kind)
  const floorY = elevated ? Math.min(model.floorY, model.bounds.min.y - worldSize * 0.065) : model.floorY
  grid.position.set(mid.x, floorY + 0.012, mid.z)
  floor.position.set(mid.x, floorY, mid.z)
  grid.scale.setScalar(Math.max(0.25, worldSize / 48))
  floor.scale.setScalar(Math.max(0.25, worldSize / 53))
  floor.material.opacity = elevated ? 0.17 : 0.31
  scene.fog.density = 0.011 * Math.min(1, 28 / worldSize)
  camera.far = Math.max(650, worldSize * 12)
  camera.updateProjectionMatrix()
  sun.target.position.copy(mid)
  sun.position.copy(mid).addScaledVector(new T.Vector3(-0.59, 1.15, 0.65), worldSize)
  const range = worldSize * 0.91
  Object.assign(sun.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 0.5, far: worldSize * 4 })
  sun.shadow.camera.updateProjectionMatrix()
  return worldSize
}

export function disposeScene({ controls, model, floor, grid, sun, renderer }) {
  controls?.dispose()
  model?.dispose()
  for (const obj of [floor, grid]) { obj?.geometry.dispose(); obj?.material.dispose() }
  sun?.dispose()
  renderer?.dispose()
}

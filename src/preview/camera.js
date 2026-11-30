import * as T from 'three'

const direction = {
  iso: new T.Vector3(0.64, 0.43, 1).normalize(),
  front: new T.Vector3(0, 0, 1),
  side: new T.Vector3(1, 0, 0),
  top: new T.Vector3(0, 1, 0.001).normalize(),
}

const kbkWorkshopDirection = new T.Vector3(0.25, 0.06, 1).normalize()

export function frameModel(state, props, view = 'iso', preserveAngle = false) {
  const { model, width, height, camera, controls, framingArea, fitMotion, elapsed, worldSize } = state
  if (!model || width <= 1 || height <= 1) return
  state.fitView = view
  const center = model.bounds.getCenter(new T.Vector3())
  // KBK 工位从通道低角度观察，让钢架下的红色主梁可见。
  const defaultDirection = view === 'iso' && props.product.model.kind === 'kbk' && !props.product.model.monorail
    ? kbkWorkshopDirection : direction[view] ?? direction.iso
  const normal = preserveAngle ? camera.position.clone().sub(controls.target).normalize() : defaultDirection
  const right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), normal).normalize()
  const up = new T.Vector3().crossVectors(normal, right).normalize()
  const vf = Math.tan(T.MathUtils.degToRad(camera.fov / 2))
  const hf = vf * camera.aspect
  // 按真实零件角点取景，让模型避开浮动面板，但地面和网格仍铺满画布。
  const { left, right: edge, top, bottom } = framingArea
  const xHalf = 0.88 * (edge - left) / width, yHalf = 0.82 * (bottom - top) / height
  const points = fitMotion ? model.motionFraming(props.action, elapsed) : model.framingPoints
  const coordinates = points.map(point => {
    const delta = point.clone().sub(center)
    return [delta.dot(right), delta.dot(up), delta.dot(normal)]
  })
  function offsetRange(distance) {
    let minX = -Infinity, maxX = Infinity, minY = -Infinity, maxY = Infinity
    for (const [x, y, z] of coordinates) {
      const depth = distance - z
      minX = Math.max(minX, x - hf * depth * xHalf)
      maxX = Math.min(maxX, x + hf * depth * xHalf)
      minY = Math.max(minY, y - vf * depth * yHalf)
      maxY = Math.min(maxY, y + vf * depth * yHalf)
    }
    return { minX, maxX, minY, maxY }
  }
  let near = coordinates.reduce((max, point) => Math.max(max, point[2] + 0.2), worldSize * 0.35)
  let far = worldSize * Math.max(8 / Math.max(0.05, yHalf), 4 / (camera.aspect * Math.max(0.05, xHalf)))
  for (let i = 0; i < 16; i++) {
    const mid = (near + far) / 2
    const { minX, maxX, minY, maxY } = offsetRange(mid)
    if (minX <= maxX && minY <= maxY) far = mid
    else near = mid
  }
  const distance = far * 1.02
  const { minX, maxX, minY, maxY } = offsetRange(distance)
  controls.target.copy(center).addScaledVector(right, (minX + maxX) / 2).addScaledVector(up, (minY + maxY) / 2)
  camera.position.copy(controls.target).addScaledVector(normal, distance)
  controls.minDistance = worldSize * 0.32
  controls.maxDistance = Math.max(worldSize * 4.4, distance * 1.9)
  controls.update()
  state.dirtyRender = true
}

export function resizeViewport(state, props, host) {
  const { renderer, camera, framingArea } = state
  if (!renderer || !host) return
  const w = host.clientWidth, h = host.clientHeight
  if (w <= 1 || h <= 1) return
  const hostRect = host.getBoundingClientRect(), focus = props.focusRegion?.getBoundingClientRect()
  const area = focus?.width > 1 && focus.height > 1
    ? { left: focus.left - hostRect.left, top: focus.top - hostRect.top, right: focus.right - hostRect.left, bottom: focus.bottom - hostRect.top }
    : { left: 0, top: 0, right: w, bottom: h }
  const sizeChanged = w !== state.width || h !== state.height
  if (!sizeChanged && framingArea && Object.keys(area).every(key => area[key] === framingArea[key])) return
  const preserveAngle = state.width > 1 && state.height > 1
  state.framingArea = area
  if (sizeChanged) {
    state.width = w
    state.height = h
    renderer.setSize(w, h, false)
  }
  // 侧栏不对称时偏移投影，不挪动轨道控制器的旋转中心。
  const shiftX = (w - area.left - area.right) / 2
  const shiftY = (h - area.top - area.bottom) / 2
  if (shiftX || shiftY) camera.setViewOffset(w, h, shiftX, shiftY, w, h)
  else {
    camera.aspect = w / h
    camera.clearViewOffset()
  }
  frameModel(state, props, state.fitView, preserveAngle)
}

export function zoomCamera({ camera, controls }, factor) {
  if (!controls) return
  const offset = camera.position.clone().sub(controls.target)
  offset.setLength(T.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance))
  camera.position.copy(controls.target).add(offset)
  controls.update()
}

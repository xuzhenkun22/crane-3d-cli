import * as T from 'three'

async function prepareCapture(state, props, w, h, action = null) {
  const { renderer, model, brandingReady, camera, scene } = state
  if (!renderer || !model || renderer.getContext().isContextLost()) return null
  const expected = model, branding = brandingReady
  await branding
  if (state.model !== expected || state.brandingReady !== branding) throw new Error('选型配置已更改，请重新导出')

  const shot = document.createElement('canvas')
  shot.width = w
  shot.height = h
  const ctx = shot.getContext('2d', action === null ? undefined : { willReadFrequently: true })
  if (!ctx) return null
  const background = ctx.createLinearGradient(0, 0, w, h)
  background.addColorStop(0, '#282e35')
  background.addColorStop(1, '#15191e')
  ctx.fillStyle = background

  // PNG 按当前姿态取景，GIF 按整个动作范围取景；两者都不使用预览侧栏的偏移。
  const captureCamera = camera.clone()
  captureCamera.clearViewOffset()
  captureCamera.aspect = w / h
  const points = action === null ? expected.poseFraming() : expected.motionFraming(action, state.elapsed)
  const center = new T.Box3().setFromPoints(points).getCenter(new T.Vector3())
  const inverse = camera.quaternion.clone().invert(), local = new T.Vector3()
  const vf = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * 0.85
  const hf = vf * captureCamera.aspect
  const distance = points.reduce((fit, point) => {
    local.copy(point).sub(center).applyQuaternion(inverse)
    return Math.max(fit, local.z + Math.max(Math.abs(local.x) / hf, Math.abs(local.y) / vf))
  }, state.worldSize * 0.35)
  captureCamera.position.copy(center).add(new T.Vector3(0, 0, distance).applyQuaternion(camera.quaternion))
  captureCamera.updateProjectionMatrix()

  function render(time) {
    if (state.model !== expected || state.brandingReady !== branding) throw new Error('选型配置已更改，请重新导出')
    if (renderer.getContext().isContextLost()) throw new Error('三维预览已断开，请刷新后重试')
    const pixelRatio = renderer.getPixelRatio(), animated = action !== null
    try {
      if (animated) expected.pose(time, action)
      renderer.setDrawingBufferSize(w, h, 1)
      if (animated || state.dirtyShadow) renderer.shadowMap.needsUpdate = true
      renderer.render(scene, captureCamera)
      ctx.fillRect(0, 0, w, h)
      // 必须先拷贝像素，再还原 WebGL 缓冲区，否则导出的画面会丢失。
      ctx.drawImage(renderer.domElement, 0, 0)
    } finally {
      // 即使录帧异常，也要恢复预览的姿态、尺寸和像素比。
      if (animated) {
        expected.pose(state.elapsed, props.action)
        renderer.shadowMap.needsUpdate = true
      }
      renderer.setDrawingBufferSize(state.width, state.height, pixelRatio)
      renderer.render(scene, camera)
    }
  }
  return { shot, render, ctx }
}
export async function captureModel(state, props, w, h) {
  const capture = await prepareCapture(state, props, w, h)
  if (!capture) return null
  capture.render()
  return capture.shot
}
export async function captureAnimation(state, props, w, h, action) {
  const capture = await prepareCapture(state, props, w, h, action)
  if (!capture) return null
  return time => {
    capture.render(time)
    return capture.ctx.getImageData(0, 0, w, h).data
  }
}

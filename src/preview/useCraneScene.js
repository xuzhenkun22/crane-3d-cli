import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as T from 'three'
import { buildCrane } from '../three/crane.js'
import { createBranding } from './branding.js'
import { frameModel, resizeViewport, zoomCamera } from './camera.js'
import { captureAnimation, captureModel } from './capture.js'
import { createScene, disposeScene, fitEnvironment } from './scene.js'

export function useCraneScene(props, host) {
  const unavailable = ref(false), labels = ref([])
  const hasLabels = computed(() => props.annotated && !unavailable.value)
  // Three.js 对象不需要 Vue 响应式代理；只把状态提示和标签传给模板。
  const state = {
    width: 1, height: 1, elapsed: 0, worldSize: 20, fitView: 'iso', fitMotion: false,
    dirtyShadow: true, dirtyRender: true,
  }
  const branding = createBranding(state, props)
  const resize = () => resizeViewport(state, props, host.value)
  let resizeObserver, frame, last = 0

  function rebuild(shouldFit) {
    if (!state.renderer) return
    if (state.model) {
      state.scene.remove(state.model.root)
      state.model.dispose()
    }
    const model = state.model = buildCrane(props.product, props.config)
    if (!props.playing && state.elapsed === 0) state.fitMotion = false
    state.scene.add(model.root)
    model.pose(state.elapsed, props.action)
    state.worldSize = fitEnvironment(state, props.product.model.kind)
    state.dirtyShadow = true
    branding.updateRating()
    state.brandingReady = branding.updateBranding()
    if (shouldFit) frameModel(state, props, state.fitView)
  }

  function resetMotion() {
    state.elapsed = 0
    state.model?.pose(0, props.action)
    if (state.fitMotion) {
      state.fitMotion = false
      frameModel(state, props, state.fitView)
    }
    state.dirtyRender = state.dirtyShadow = true
  }

  const projected = new T.Vector3()
  function draw(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    const { controls, model, camera, renderer, scene, width, height, framingArea } = state
    controls.autoRotate = props.rotating
    if (controls.update(dt)) state.dirtyRender = true
    if (model && props.playing) {
      state.elapsed += dt
      model.pose(state.elapsed, props.action)
      state.dirtyShadow = state.dirtyRender = true
    }
    if (state.dirtyRender && props.annotated && model && framingArea) {
      camera.updateMatrixWorld()
      const { left, right, top, bottom } = framingArea
      labels.value = model.anchors.map(({ text, position }) => {
        projected.copy(position).project(camera)
        const x = (projected.x + 1) * width / 2, y = (1 - projected.y) * height / 2
        return { text, x, y, visible: x > left + 8 && x < right - 30 && y > top + 15 && y < bottom && Math.abs(projected.z) <= 1 }
      })
    }
    if (state.dirtyShadow) {
      renderer.shadowMap.needsUpdate = true
      state.dirtyShadow = false
    }
    if (state.dirtyRender) {
      renderer.render(scene, camera)
      state.dirtyRender = false
    }
    frame = requestAnimationFrame(draw)
  }

  onMounted(() => {
    try {
      Object.assign(state, createScene(host.value, () => { state.dirtyRender = true }))
    } catch {
      unavailable.value = true
      return
    }
    rebuild(false)
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host.value)
    if (props.focusRegion) resizeObserver.observe(props.focusRegion)
    resize()
    frame = requestAnimationFrame(draw)
  })

  watch(() => [props.product.id, props.config.capacity, props.config.span, props.config.height, JSON.stringify(props.config.options), props.config.color], (current, previous) => {
    if (current[0] !== previous[0]) state.fitView = 'iso'
    if (current[0] !== previous[0] || current[4] !== previous[4]) state.elapsed = 0
    if (current.slice(0, 5).some((value, i) => value !== previous[i])) rebuild(true)
    else if (state.model) {
      state.model.setColor(props.config.color)
      state.dirtyRender = true
    }
  })
  watch(() => props.focusRegion, (region, previous) => {
    if (previous) resizeObserver?.unobserve(previous)
    if (region) resizeObserver?.observe(region)
    resize()
  }, { flush: 'post' })
  watch(() => props.action, resetMotion)
  watch(() => props.playing, playing => {
    if (playing && !state.fitMotion) {
      state.fitMotion = true
      frameModel(state, props, state.fitView)
    }
  })
  watch(() => [props.config.text, props.config.logo], () => { state.brandingReady = branding.updateBranding() })
  watch(() => props.annotated, () => { state.dirtyRender = true })
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    resizeObserver?.disconnect()
    disposeScene(state)
    state.model = null
    branding.invalidate()
  })

  return {
    unavailable, labels, hasLabels, resetMotion,
    onView: view => frameModel(state, props, view),
    zoom: factor => zoomCamera(state, factor),
    captureModel: (w, h) => captureModel(state, props, w, h),
    captureAnimation: (w, h, action) => captureAnimation(state, props, w, h, action),
  }
}

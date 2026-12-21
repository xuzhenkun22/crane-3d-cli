import { computed, nextTick, ref } from 'vue'
import { mechanismCycleSeconds } from '../three/motion.js'
import { encodeAnimationGif, GIF_SIZE, gifFrames } from './animationGif.js'
import { createSelectionPng, MODEL_IMAGE_SIZE, selectionImageData } from './selectionImage.js'
import { download } from './download.js'
import { selectionRecord } from './selectionRecord.js'

export function useSelectionExport({ productId, product, config, action, actions, viewer, busy, validateSelection, notify }) {
  const exportingImage = ref(false), gifProgress = ref(null)
  // 录制跨越多个异步帧，任何型号、配置或动作变更都必须取消旧导出。
  const gifSource = computed(() => ({ id: productId.value, action: action.value, ...config.value, options: { ...config.value.options } }))

  async function exportSelection() {
    if (!validateSelection()) return
    try {
      const data = JSON.stringify(selectionRecord(product.value, config.value), null, 2)
      const saved = await download(new Blob([data], { type: 'application/json;charset=utf-8' }), `${product.value.code}系列-选型配置.json`)
      if (saved) notify('选型配置已导出')
    } catch (failure) {
      notify(failure.message || '未能导出配置，请重试')
    }
  }
  async function exportImage() {
    if (exportingImage.value || gifProgress.value !== null || busy.value || !validateSelection()) return
    const id = productId.value, data = selectionImageData(product.value, config.value)
    exportingImage.value = true
    try {
      await nextTick()
      const image = await viewer.value?.captureModel(MODEL_IMAGE_SIZE.width, MODEL_IMAGE_SIZE.height)
      if (!image) throw new Error('当前无法截取三维模型，请启用浏览器的 WebGL 2 硬件加速')
      if (productId.value !== id || JSON.stringify(selectionImageData(product.value, config.value)) !== JSON.stringify(data)) {
        throw new Error('选型配置已更改，请重新导出')
      }
      const blob = await createSelectionPng(image, data)
      if (await download(blob, `${data.code}-选型配置.png`)) notify('选型图片已导出')
    } catch (failure) {
      notify(failure.message || '未能导出图片，请重试')
    } finally {
      exportingImage.value = false
    }
  }
  async function exportGif() {
    if (gifProgress.value !== null || exportingImage.value || busy.value || !validateSelection()) return
    const selected = gifSource.value, code = product.value.code
    const label = actions.value.find(motion => motion.id === selected.action)?.label ?? '整机循环'
    const frames = gifFrames(mechanismCycleSeconds(selected.action, actions.value.map(motion => motion.id)))
    if (!frames.length) return notify('当前型号没有可导出的动作')
    const ensureUnchanged = () => {
      if (gifSource.value !== selected) throw new Error('选型配置或动作已更改，请重新导出 GIF')
    }
    gifProgress.value = 0
    notify('正在生成 GIF 动图')
    try {
      await nextTick()
      const capture = await viewer.value?.captureAnimation(GIF_SIZE.width, GIF_SIZE.height, selected.action)
      if (!capture) throw new Error('当前无法录制三维模型，请启用浏览器的 WebGL 2 硬件加速')
      const gif = await encodeAnimationGif(frames, time => {
        ensureUnchanged()
        return capture(time)
      }, (done, total) => { gifProgress.value = Math.floor(done / total * 100) })
      ensureUnchanged()
      if (await download(gif, `${code}-${label}.gif`)) notify('GIF 动图已导出')
    } catch (failure) {
      notify(failure.message || '未能导出 GIF，请重试')
    } finally {
      gifProgress.value = null
    }
  }

  return { exportingImage, gifProgress, exportSelection, exportImage, exportGif }
}

<script setup>
import { ref } from 'vue'
import { useCraneScene } from './useCraneScene.js'

const props = defineProps({
  product: { type: Object, required: true }, config: { type: Object, required: true },
  rotating: Boolean, playing: Boolean, annotated: Boolean, action: { type: String, default: 'all' },
  focusRegion: { type: Object, default: null },
})
const host = ref(null)
const { unavailable, labels, hasLabels, onView, zoom, resetMotion, captureModel, captureAnimation } = useCraneScene(props, host)
defineExpose({ onView, zoom, resetMotion, captureModel, captureAnimation })
</script>

<template>
  <div ref="host" class="viewer-canvas">
    <div v-if="unavailable" class="webgl-notice" role="status">
      <strong>当前环境无法加载三维预览</strong>
      <span>请开启支持 WebGL 2 的硬件加速。选型和 JSON 导出仍可使用。</span>
    </div>
    <div v-if="hasLabels" class="model-labels" aria-hidden="true">
      <span v-for="(label, index) in labels" v-show="label.visible" :key="`${label.text}-${index}`" :style="{ left: `${label.x}px`, top: `${label.y}px` }">{{ label.text }}</span>
    </div>
  </div>
</template>

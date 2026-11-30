<script setup>
import { Crosshair, Minus, Plus, RotateCcw, RotateCw } from '@lucide/vue'

defineProps({ mode: String })
const rotating = defineModel('rotating', { type: Boolean, required: true })
const annotated = defineModel('annotated', { type: Boolean, required: true })
const emit = defineEmits(['view', 'zoom'])
const viewModes = [{ id: 'iso', label: '轴测' }, { id: 'front', label: '正视' }, { id: 'side', label: '侧视' }, { id: 'top', label: '俯视' }]
</script>

<template>
  <div class="preview-toolbar scene-controls" role="group" aria-label="视角与标注工具">
    <div class="view-tools" role="group" aria-label="视角与缩放">
      <button v-for="view in viewModes" :key="view.id" class="button tiny view-mode" type="button"
        :aria-pressed="mode === view.id" @click="emit('view', view.id)">{{ view.label }}</button>
      <button class="button tiny tool-icon" type="button" title="缩小" aria-label="缩小" @click="emit('zoom', 1.15)">
        <Minus :size="15" />
      </button>
      <button class="button tiny tool-icon" type="button" title="放大" aria-label="放大" @click="emit('zoom', 0.87)">
        <Plus :size="15" />
      </button>
      <button class="button tiny tool-icon" type="button" title="重置视角" aria-label="重置视角" @click="emit('view', 'iso')">
        <RotateCcw :size="14" />
      </button>
    </div>
    <button class="button tiny" type="button" :aria-pressed="rotating" @click="rotating = !rotating">
      <RotateCw :size="14" /> 自动旋转
    </button>
    <button class="button tiny" type="button" :aria-pressed="annotated" @click="annotated = !annotated">
      <Crosshair :size="14" /> 结构标注
    </button>
  </div>
</template>

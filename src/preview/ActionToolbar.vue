<script setup>
import { ArrowDownToLine, ChevronDown, Expand, Film, ImageDown, Minimize, Pause, Play } from '@lucide/vue'
import { ref } from 'vue'

defineProps({ actions: Array, gifProgress: Number, exportingImage: Boolean, busy: Boolean, expanded: Boolean })
const action = defineModel('action', { type: String, required: true })
const playing = defineModel('playing', { type: Boolean, required: true })
const emit = defineEmits(['export-gif', 'export-image', 'export-selection', 'toggle-fullscreen'])
const fullscreenButton = ref(null)
defineExpose({ focusFullscreenButton: () => fullscreenButton.value?.focus({ preventScroll: true }) })
</script>

<template>
  <div class="preview-toolbar scene-actions" role="group" aria-label="演示与导出工具">
    <div class="motion-tools" role="group" aria-label="动作控制">
      <label class="select-wrap motion-select">
        <span class="visually-hidden">演示机构</span>
        <select v-model="action" @change="playing = false">
          <option value="all">整机循环</option>
          <option v-for="motion in actions" :key="motion.id" :value="motion.id">{{ motion.label }}</option>
        </select>
        <ChevronDown :size="13" />
      </label>
      <button class="button tiny amber" type="button" :aria-pressed="playing" @click="playing = !playing">
        <Pause v-if="playing" :size="15" fill="currentColor" />
        <Play v-else :size="15" fill="currentColor" />{{ playing ? '暂停演示' : '动作演示' }}
      </button>
    </div>
    <button class="button tiny gif-button export-button" type="button"
      :disabled="gifProgress !== null || exportingImage || busy || !actions.length"
      :aria-busy="gifProgress !== null" title="将当前所选动作导出为循环 GIF 动图" @click="emit('export-gif')">
      <Film :size="15" />{{ gifProgress === null ? '导出 GIF' : `GIF ${gifProgress}%` }}
    </button>
    <button class="button tiny export-button" type="button"
      :disabled="exportingImage || gifProgress !== null || busy" @click="emit('export-image')">
      <ImageDown :size="15" /> {{ exportingImage ? '正在导出…' : '导出图片' }}
    </button>
    <button class="button tiny export-button" type="button" @click="emit('export-selection')">
      <ArrowDownToLine :size="15" /> 导出配置
    </button>
    <button ref="fullscreenButton" class="button tiny fullscreen-button" type="button"
      @click="emit('toggle-fullscreen')">
      <Minimize v-if="expanded" :size="15" />
      <Expand v-else :size="15" />{{ expanded ? '退出全屏' : '全屏' }}
    </button>
  </div>
</template>

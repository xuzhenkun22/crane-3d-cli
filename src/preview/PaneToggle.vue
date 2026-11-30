<script setup>
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Layers3, SlidersHorizontal } from '@lucide/vue'
import { computed } from 'vue'

const props = defineProps({ panel: String, open: Boolean })
const emit = defineEmits(['toggle'])
const catalog = computed(() => props.panel === 'catalog')
const label = computed(() => `${props.open ? '收起' : '展开'}${catalog.value ? '产品系列' : '选型配置'}`)
const sideArrow = computed(() => catalog.value === props.open ? ChevronLeft : ChevronRight)
</script>

<template>
  <button class="pane-toggle" :class="`${panel}-toggle`" type="button"
    :aria-controls="catalog ? 'products' : 'configuration'" :aria-expanded="open"
    :aria-label="label" :title="label" @click="emit('toggle')">
    <component :is="catalog ? Layers3 : SlidersHorizontal" v-if="!open" class="pane-icon" :size="15" aria-hidden="true" />
    <component :is="sideArrow" class="pane-arrow-side" :size="17" aria-hidden="true" />
    <component :is="open ? ChevronDown : ChevronUp" class="pane-arrow-drawer" :size="17" aria-hidden="true" />
  </button>
</template>

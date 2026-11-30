<script setup>
import { Box } from '@lucide/vue'
import { previewName } from '../configuration/rules.js'

defineProps({ product: Object, currentModel: Object })
</script>

<template>
  <header class="stage-meta">
    <h1 id="main-title">起重机 <span>3D</span> 在线选型</h1>
    <div class="stage-heading">
      <Box :size="16" /> <strong>三维预览</strong><span class="live-tag"><i></i> 实时</span>
    </div>
    <div class="scene-title">
      <span class="model-code">{{ product.code }}</span>
      <h2 :title="`${previewName(product, currentModel)} · ${product.description}`">{{ previewName(product,
        currentModel) }}</h2>
      <span class="model-category">{{ product.category }}</span>
      <span v-if="currentModel.winch" class="reference-tag winch-tag">卷扬起重小车</span>
      <span v-if="currentModel.reference" class="reference-tag">参考构型</span>
    </div>
  </header>
</template>

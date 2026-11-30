<script setup>
import { RotateCcw, SlidersHorizontal } from '@lucide/vue'
import BrandingSettings from './BrandingSettings.vue'
import ParameterSettings from './ParameterSettings.vue'

defineProps({ product: Object, form: Object })
const emit = defineEmits(['reset', 'parameter', 'option', 'color', 'text', 'upload', 'remove-logo'])
</script>

<template>
  <aside id="configuration" class="config panel" aria-labelledby="config-title">
    <div class="config-header">
      <span class="config-icon"><SlidersHorizontal :size="18" /></span>
      <h2 id="config-title">选型配置</h2>
      <button class="button tiny reset-button" type="button" @click="emit('reset')">
        <RotateCcw :size="13" /> 重置
      </button>
    </div>
    <div class="config-body">
      <ParameterSettings :product="product" :fields="form.fields" :current-model="form.currentModel"
        :drafts="form.drafts" :field-errors="form.fieldErrors" :options="form.config.options"
        @parameter="(...args) => emit('parameter', ...args)" @option="(...args) => emit('option', ...args)" />
      <BrandingSettings :config="form.config" :palette="form.palette" :color-draft="form.colorDraft"
        :color-error="form.colorError" :busy="form.busy" :error="form.error"
        @color="(...args) => emit('color', ...args)" @text="emit('text', $event)"
        @upload="emit('upload', $event)" @remove-logo="emit('remove-logo')" />
    </div>
  </aside>
</template>

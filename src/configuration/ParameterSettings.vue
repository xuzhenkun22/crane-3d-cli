<script setup>
import { ChevronDown } from '@lucide/vue'
import { HOIST_CAPACITY_LIMIT } from './rules.js'

defineProps({
  fields: Array, fieldErrors: Object, drafts: Object, currentModel: Object, product: Object, options: Object,
})
const emit = defineEmits(['parameter', 'option'])
</script>

<template>
  <section class="config-section">
    <h3><b>01</b> 核心参数</h3>
    <div class="parameter-list">
      <div v-for="field in fields" :key="field.key" class="field">
        <label :for="field.key">{{ field.label }}<small class="field-range">{{ field.min }}–{{ field.max
            }} {{ field.unit }}</small></label>
        <div class="parameter-inputs">
          <span class="number-wrap"><input :id="field.key" type="text" inputmode="decimal"
              autocomplete="off" maxlength="10" :aria-invalid="Boolean(fieldErrors[field.key])"
              :aria-describedby="fieldErrors[field.key] ? `${field.key}-error` : null"
              :value="drafts[field.key]" @input="emit('parameter', field, $event.target.value)"
              @blur="emit('parameter', field, $event.target.value, true)"
              @keydown.enter.prevent="emit('parameter', field, $event.target.value, true)" /><em>{{
                field.unit }}</em></span>
          <span class="select-wrap preset-select"><select :aria-label="`${field.label}常用值`" value=""
              @change="emit('parameter', field, $event.target.value, true); $event.target.value = ''">
              <option value="" disabled>常用值</option>
              <option v-for="value in field.choices" :key="value" :value="value">{{ value }} {{
                field.unit }}</option>
            </select>
            <ChevronDown :size="13" />
          </span>
        </div>
        <small v-if="fieldErrors[field.key]" :id="`${field.key}-error`" class="error">{{
          fieldErrors[field.key] }}</small>
      </div>
    </div>
    <p v-if="currentModel.capacityUpgrade" class="mechanism-note">超过 {{ HOIST_CAPACITY_LIMIT }}
      t，预览已切换为双梁卷扬起重小车参考构型，目录型号不变。</p>
    <p v-else-if="product.categoryId === 'hoist'" class="mechanism-note">此目录的葫芦预览最高 {{
      HOIST_CAPACITY_LIMIT }} t。更大吨位请选择桥式或门式起重机的卷扬小车构型。</p>
    <div v-if="product.options.length" class="option-grid">
      <label v-for="option in product.options" :key="option.key" class="field"><span>{{ option.label
          }}</span><span class="select-wrap"><select :value="options[option.key]"
            @change="emit('option', option.key, $event.target.value)">
            <option v-for="value in option.values" :key="value.id" :value="value.id">{{ value.name }}
            </option>
          </select>
          <ChevronDown :size="14" />
        </span></label>
    </div>
  </section>
</template>

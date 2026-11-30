import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { DEFAULT_PRODUCT, PRODUCTS } from '../catalog/products.js'
import { prepareLogo } from './logo.js'
import { COLORS, defaultConfig, fieldsFor, normalizeColor, resolvedModel, validateParameter } from './rules.js'

export function useSelection(notify) {
  const productId = ref(DEFAULT_PRODUCT.id)
  // 保存每个型号已生效的配置；输入草稿和报错只属于当前表单。
  const configs = reactive(Object.fromEntries(PRODUCTS.map(item => [item.id, defaultConfig(item)])))
  const product = computed(() => PRODUCTS.find(item => item.id === productId.value))
  const config = computed(() => configs[productId.value])
  const fields = computed(() => fieldsFor(product.value, config.value))
  const currentModel = computed(() => resolvedModel(product.value, config.value))
  const palette = computed(() => COLORS.some(color => color.value === product.value.color)
    ? COLORS : [{ name: '系列标准色', value: product.value.color }, ...COLORS])
  const drafts = reactive({}), fieldErrors = reactive({})
  const colorDraft = ref(''), colorError = ref('')
  const busy = ref(false), error = ref('')
  let request = 0

  function syncDrafts() {
    for (const key of ['capacity', 'span', 'height']) {
      drafts[key] = String(config.value[key])
      fieldErrors[key] = ''
    }
    updateColor(config.value.color, true)
  }
  syncDrafts()

  function selectProduct(item) {
    if (item.id === productId.value) return false
    productId.value = item.id
    error.value = ''
    syncDrafts()
    return true
  }
  function updateParameter(field, raw, commit = false) {
    drafts[field.key] = raw
    const { error, value } = validateParameter(raw, field)
    fieldErrors[field.key] = commit || (raw && !raw.endsWith('.')) ? (error ?? '') : ''
    if (error) return false
    config.value[field.key] = value
    if (commit) drafts[field.key] = String(value)
    return true
  }
  function updateColor(raw, commit = false) {
    colorDraft.value = raw
    const color = normalizeColor(raw)
    if (!color) {
      colorError.value = commit || colorError.value ? '请输入 6 位十六进制色码，如 #2684C8' : ''
      return false
    }
    config.value.color = color
    colorError.value = ''
    if (commit) colorDraft.value = color.toUpperCase()
    return true
  }
  function updateOption(key, value) {
    config.value.options[key] = value
    if (!fields.value.some(field => field.key === 'span')) {
      drafts.span = String(config.value.span)
      fieldErrors.span = ''
    }
  }
  function updateText(text) { config.value.text = text }

  function validate() {
    // 不用短路校验：一次提交应标出全部无效参数和涂装色码。
    const valid = fields.value.map(field => updateParameter(field, drafts[field.key], true)).every(Boolean)
    const hasColor = updateColor(colorDraft.value, true)
    return valid && hasColor
  }
  function firstInvalidId() {
    return fields.value.find(field => fieldErrors[field.key])?.key ?? 'paint-hex'
  }
  function invalidateUpload() {
    ++request
    busy.value = false
  }
  function resetSelection() {
    invalidateUpload()
    configs[productId.value] = defaultConfig(product.value)
    syncDrafts()
    error.value = ''
  }
  async function uploadLogo(file) {
    // 解码期间切换型号时，结果仍写回发起上传的型号；重置或移除则作废旧请求。
    const id = productId.value, token = ++request
    busy.value = true
    error.value = ''
    try {
      const logo = await prepareLogo(file)
      if (token !== request) return
      configs[id].logo = logo
      configs[id].logoName = file.name
      if (id === productId.value) notify('Logo 已添加到三维模型')
    } catch (failure) {
      if (token === request && id === productId.value) error.value = failure.message
    } finally {
      if (token === request) busy.value = false
    }
  }
  function removeLogo() {
    invalidateUpload()
    config.value.logo = config.value.logoName = ''
    error.value = ''
  }
  onBeforeUnmount(() => { ++request })

  const form = reactive({ config, fields, currentModel, palette, drafts, fieldErrors, colorDraft, colorError, busy, error })
  return { productId, product, config, currentModel, busy, form, selectProduct, updateParameter, updateColor,
    updateOption, updateText, uploadLogo, removeLogo, resetSelection, validate, firstInvalidId }
}

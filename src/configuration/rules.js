export const COLORS = [
  { name: '工程橙', value: '#ed8935' }, { name: '安全黄', value: '#eab757' },
  { name: '工业蓝', value: '#5085af' }, { name: '松石绿', value: '#4a8775' }, { name: '岩石灰', value: '#8c969e' },
  { name: '工业红', value: '#d55143' },
]

export function defaultConfig(product) {
  return { ...product.defaults, options: Object.fromEntries(product.options.map(o => [o.key, o.initial])), color: product.color, text: '中国制造 Made In China', logo: '', logoName: '' }
}

export const HOIST_CAPACITY_LIMIT = 25

export function resolvedModel(product, config) {
  const model = product.model
  // 超过葫芦预览上限时仅替换 3D 参考构型，仍保留用户选中的目录型号。
  const capacityUpgrade = config.capacity > HOIST_CAPACITY_LIMIT && ['bridge', 'gantry'].includes(model.kind) && !model.winch
  const winch = Boolean(model.winch || capacityUpgrade || ['quay', 'yard', 'shipyard'].includes(model.kind))
  return { ...model, winch, capacityUpgrade, double: model.double || capacityUpgrade,
    reference: model.reference || capacityUpgrade, tool: config.options.tool ?? model.tool,
    fixed: config.options.mount === 'fixed', truss: config.options.beam === 'truss', overhang: config.options.overhang ?? 'none', uLeg: config.options.legs === 'u' }
}

const SPAN_CHOICES = Object.freeze([7.5, 10.5, 13.5, 16.5, 19.5, 22.5, 25.5])

export function previewName(product, model) {
  if (!model.capacityUpgrade) return product.name
  return `双梁卷扬${model.semi ? '半门式起重机' : product.category}`
}

export function fieldsFor(product, config) {
  const m = resolvedModel(product, config)
  const blade = m.tool === 'blade'
  const dimensions = m.kind === 'quay' ? '外伸距' : m.kind === 'portal' ? '最大工作幅度' : m.kind === 'jib' ? '悬臂长度' : (m.kind === 'hoist' || m.monorail) ? '轨道长度' : blade ? '承托跨度' : '跨度'
  return [
    ['capacity', blade ? '额定载荷' : '额定起重量', 't'],
    ...(!m.fixed ? [['span', dimensions, 'm']] : []),
    ['height', blade ? '承托高度' : '起升高度', 'm'],
  ].map(([key, label, unit]) => {
    const preset = product.presets[key]
    const choices = label === '跨度' ? SPAN_CHOICES : preset
    return { key, label, unit, choices, min: Math.min(preset[0], choices[0]), max: Math.max(preset.at(-1), choices.at(-1)) }
  })
}

export function validateParameter(raw, field) {
  const value = String(raw ?? '').trim()
  if (!value) return { error: `请输入${field.label}` }
  if (!/^\d+(?:\.\d)?$/.test(value)) return { error: '请输入数字，最多 1 位小数' }
  const number = Number(value)
  if (number < field.min || number > field.max) return { error: `请输入 ${field.min}–${field.max} ${field.unit}` }
  return { value: number }
}

export function normalizeColor(value) {
  const input = String(value ?? '').trim()
  return /^#?[\da-f]{6}$/i.test(input) ? `#${input.replace(/^#/, '').toLowerCase()}` : null
}

import { fieldsFor, previewName, resolvedModel } from '../configuration/rules.js'

export function selectionRecord(product, config) {
  const model = resolvedModel(product, config)
  return {
    产品: product.name, 一级分类: product.category, 二级系列: product.seriesName, 型号: product.code, 目录编码: product.id, 系列: product.code,
    ...(model.capacityUpgrade && { 预览构型: previewName(product, model) }),
    ...Object.fromEntries(fieldsFor(product, config).map(({ key, label, unit }) => [`${label}_${unit}`, config[key]])),
    构型: {
      ...Object.fromEntries(product.options.map(o => [o.label, o.values.find(v => v.id === config.options[o.key])?.name])),
      ...(model.winch && { 起升机构: model.capacityUpgrade ? '卷扬起重小车（双梁参考构型）' : '卷扬起重小车' }),
    },
    涂装: config.color, 品牌文字: config.text, Logo文件名: config.logoName, Logo图像: config.logo || null,
    用途说明: '参数范围及模型仅用于选型示意，不作为工程校核、认证或正式规格。',
  }
}

import { resolvedModel } from '../configuration/rules.js'

export function modelDimensions(product, config) {
  const m = resolvedModel(product, config)
  const ratio = Math.sqrt(config.capacity / product.defaults.capacity)
  const scale = 0.66 + ratio * 0.34
  return {
    span: config.span,
    height: config.height + (m.kind === 'jib' ? 1.25 : m.kind === 'hoist' ? 0.8 : 1.7),
    girder: (m.kind === 'hoist' || m.kind === 'jib' || m.kind === 'kbk' ? 0.4 : 0.87) * scale,
    leg: (m.kind === 'jib' ? 0.37 : 0.5) * scale,
    trolley: 0.74 + ratio * 0.26,
  }
}

export const ACTION_LABELS = {
  travel: '大车运行', trolley: '小车横移', lift: '吊具升降', rotate: '臂架回转', luff: '臂架变幅', boom: '臂架俯仰', joint: '折臂摆动',
  trolley2: '副小车横移', lift2: '副吊钩升降', grab: '抓斗开合',
}

export function actionsFor(product, config) {
  const m = resolvedModel(product, config)
  const list = []
  if (['bridge', 'gantry', 'portal', 'quay', 'yard', 'shipyard', 'carrier'].includes(m.kind) || m.wallTravel || (m.kind === 'kbk' && !m.monorail)) list.push('travel')
  if (['bridge', 'gantry', 'quay', 'yard', 'shipyard', 'kbk'].includes(m.kind) || (m.kind === 'jib' && !m.articulated) || (m.kind === 'hoist' && !m.fixed)) list.push('trolley')
  if (m.kind === 'portal' || (m.kind === 'jib' && !m.wallTravel)) list.push('rotate')
  if (m.kind === 'portal') list.push('luff')
  if (m.articulated) list.push('joint')
  if (m.kind !== 'carrier' || m.tool !== 'blade') list.push('lift')
  if (m.dual && !m.sync) list.push('trolley2', 'lift2')
  else if (m.auxHook) list.push('lift2')
  if (m.tool === 'grab') list.push('grab')
  if (m.kind === 'quay') list.push('boom')
  const labels = m.kind === 'shipyard' ? { trolley: '上小车横移', lift: '上吊钩升降', trolley2: '下小车横移', lift2: '下吊钩升降' }
    : m.kind === 'quay' && m.dual ? { trolley: '海侧小车横移', lift: '海侧吊具升降', trolley2: '陆侧小车横移', lift2: '陆侧吊具升降' } : {}
  return list.map(id => ({ id, label: labels[id] ?? ACTION_LABELS[id] }))
}

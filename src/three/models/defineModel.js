// 同一构型的默认特征集中维护；各型号文件只声明不同于默认值的部分。
const defaults = {
  bridge: { double: false, suspended: false, multiSupport: false, dual: false, sync: false, winch: false,
    auxHook: false, compact: false, offset: false, reference: false },
  gantry: { double: false, winch: false, semi: false, dual: false, compact: false, oneLeg: false },
  hoist: { chain: false, compact: false, double: false, planetary: false, cover: null, heavy: false, motorCount: 1, reference: false },
  jib: { wall: false, wallTravel: false, articulated: false, reference: false },
  kbk: { monorail: false, double: false, suspended: true, chain: true },
  portal: { linkage: false, dual: false, double: false, tyres: false },
  quay: { linkage: false, dual: false, double: false, tyres: false, tool: 'spreader' },
  yard: { linkage: false, dual: false, double: true, tyres: false, tool: 'spreader' },
  shipyard: { linkage: false, dual: true, double: true, tyres: false },
  carrier: {},
}

export function defineModel(id, kind, traits = {}, options = [], base = kind) {
  return { id, model: { kind, tool: 'hook', ...defaults[base], ...traits }, options }
}

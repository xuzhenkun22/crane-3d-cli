import { modelDefinition } from '../three/models/index.js'
import sourceAliases from './catalogAliases.json' with { type: 'json' }

const groups = [
  ['bridge', '桥式起重机', [
    ['single', '单梁桥式起重机', 'LD HD HDE LE LDE LDZ LDC LDT LDP LX LXE LXC NLX DLX HDJ'],
    ['hoist-double', '电动葫芦双梁桥式', 'LH LHZ NLH LHE NLHE LHXD NLHX'],
    ['double', '通用双梁桥式', 'QD QDXX QZ QE QDE QN QC QCL'],
    ['transfer', '过轨桥式', 'XG'],
    ['ex-single', '防爆单梁桥式', 'LB LBE LXB HDB NLXB'],
    ['ex-double', '防爆双梁桥式', 'LHB NLHB QB QBE'],
    ['foundry', '冶金桥式', 'YH:bridge YZ QDY LHY LHEY LDY'],
    ['insulated', '绝缘桥式', 'QY'],
  ]],
  ['gantry', '门式起重机', [
    ['single', '单梁门式', 'MH NMH MDG'],
    ['double', '双梁门式', 'MG ME MHII MHIIE'],
    ['grab', '抓斗门式', 'MZ MDZ MHZ MHIIZ'],
    ['semi', '半门式', 'BMG BMH BMHN BMHIIE BMHE'],
    ['ex', '防爆门式', 'MGB MHB MHIIB'],
    ['handling', '专用搬运设备', 'MGK 叶片转运车'],
  ]],
  ['hoist', '电动葫芦', [
    ['rope', '钢丝绳电动葫芦', 'CD MD HC YH:hoist NR SH DVR'],
    ['trolley', '葫芦小车', 'NRT WHT'],
    ['ex', '防爆钢丝绳电动葫芦', 'HB'],
    ['chain', '环链电动葫芦', 'NL NHC'],
    ['planetary', '行星电动葫芦', 'NH'],
  ]],
  ['light', '轻型起重机', [
    ['jib', '悬臂起重机', 'BZ BB BX ZB'],
    ['kbk', 'KBK 柔性起重系统', 'KBK-1 KBK-S KBK-D'],
  ]],
  ['port', '港口起重机', [
    ['portal', '门座起重机', 'MQ-S MQ-L'],
    ['quay', '岸边集装箱起重机', 'STS-S STS-D'],
    ['rmg', '轨道式集装箱门式', 'GJM'],
    ['rtg', '轮胎式集装箱门式', 'RTG'],
    ['shipyard', '造船门式', 'SHIPYARD'],
    ['handling', '港口配套搬运设备', '跨运车'],
  ]],
]

const supplemental = {
  'KBK-1': ['KBK 单轨', 'KBK 单轨起重系统', '悬挂单轨吊'],
  'KBK-S': ['KBK 单梁', 'KBK 单梁悬挂起重机', '柔性单梁'],
  'KBK-D': ['KBK 双梁', 'KBK 双梁悬挂起重机', '柔性双梁'],
  'MQ-S': ['MQ', '单臂架门座起重机', 'MQ 单臂架'],
  'MQ-L': ['MQ', '四连杆门座起重机', 'MQ 四连杆'],
  'STS-S': ['STS', '单小车岸桥', '岸桥、岸边集装箱起重机'],
  'STS-D': ['STS', '双小车岸桥', '岸桥、岸边集装箱起重机'],
  SHIPYARD: ['上下双小车', '上下双小车造船门机', '造船门机、Goliath'],
}

const titles = {
  LD: '电动单梁桥式起重机', HD: '欧式单梁桥式起重机', HDE: '欧式双葫芦单梁起重机', LE: '同步双葫芦单梁起重机', LDE: '双葫芦单梁起重机', LDZ: '抓斗单梁起重机',
  LDC: '低净空单梁起重机', LDP: '偏挂单梁起重机', LDT: '重工作制单梁起重机', LX: '电动单梁悬挂起重机', LXE: '双葫芦悬挂起重机', LXC: '低净空悬挂单梁起重机', NLX: '欧式悬挂单梁起重机', DLX: '多支点悬挂起重机', HDJ: '洁净单梁起重机',
  LB: '防爆单梁起重机', LBE: '防爆双葫芦单梁起重机', LXB: '防爆悬挂单梁起重机', HDB: '欧式防爆单梁起重机', NLXB: '欧式防爆悬挂起重机',
  LH: '电动葫芦双梁起重机', LHZ: '葫芦抓斗双梁起重机', NLH: '欧式葫芦双梁起重机', LHE: '双小车葫芦双梁起重机', NLHE: '欧式双小车葫芦双梁起重机', XG: '过轨桥式起重机', LHXD: '多支点悬挂双梁起重机', NLHX: '偏轨悬挂双梁起重机',
  QD: '吊钩双梁桥式起重机', QDXX: '欧式卷扬双梁起重机', QZ: '抓斗双梁桥式起重机', QE: '双小车桥式起重机', QDE: '双起升双梁起重机', QN: '多用途桥式起重机', QC: '电磁双梁桥式起重机', QCL: '电磁吊具桥式起重机',
  LHB: '防爆葫芦双梁起重机', NLHB: '欧式防爆葫芦双梁起重机', QB: '防爆双梁桥式起重机', QBE: '防爆双小车桥式起重机', 'YH:bridge': '淬火桥式起重机', YZ: '铸造桥式起重机', QDY: '冶金吊钩桥式起重机', LHY: '冶金葫芦双梁起重机', LHEY: '冶金双小车起重机', LDY: '冶金单梁起重机', QY: '绝缘桥式起重机',
  MH: '电动葫芦门式起重机', NMH: '欧式单梁门式起重机', MDG: '单主梁吊钩门式起重机', MG: '吊钩双梁门式起重机', ME: '双小车门式起重机', MHII: '葫芦双梁门式起重机', MHIIE: '双葫芦门式起重机', MZ: '抓斗门式起重机', MDZ: '单主梁卷扬抓斗门机', MHZ: '单梁葫芦抓斗门机', MHIIZ: '双梁葫芦抓斗门机',
  BMG: '双梁半门式起重机', BMH: '单梁半门式起重机', BMHN: '欧式葫芦半门式起重机', BMHIIE: '双葫芦半门式起重机', BMHE: '双小车半门式起重机', MGB: '防爆双梁门式起重机', MHB: '防爆葫芦门式起重机', MHIIB: '欧式防爆双梁门机', MGK: '轮胎式船艇搬运机', '叶片转运车': '风电叶片转运车',
  CD: '单速钢丝绳电动葫芦', MD: '双速钢丝绳电动葫芦', HC: '重型钢丝绳电动葫芦', 'YH:hoist': '冶金钢丝绳电动葫芦', NR: '新中式钢丝绳电动葫芦', SH: 'STAHL SH 钢丝绳葫芦', DVR: 'Demag DVR 钢丝绳葫芦', NRT: 'NRT 葫芦小车', WHT: 'WHT 葫芦小车', HB: '防爆钢丝绳电动葫芦', NL: '环链电动葫芦', NHC: '紧凑型环链电动葫芦', NH: '行星电动葫芦',
  BZ: '定柱式悬臂起重机', BB: '墙壁式起重机', BX: '壁挂式悬臂起重机', ZB: '折臂式悬臂起重机', GJM: '轨道式集装箱门机', RTG: '轮胎式集装箱门机', '跨运车': '集装箱跨运车',
}

const inList = (code, list) => list.split(' ').includes(code)

const STYLES = {
  bridge: ['#eab757', '桥架沿高架轨道运行，起升机构沿主梁横移。'],
  gantry: ['#ed8935', '门架沿轨道运行，起升机构沿主梁横移。'],
  hoist: ['#4a8775', '示意起升机构、吊钩与安装方式。'],
  jib: ['#e4b14a', '悬臂设备用于覆盖固定工位附近的吊运区域。'],
  kbk: ['#de3427', '红色悬挂轨道与深灰支撑钢架，展示车间工位安装。'],
  portal: ['#cf8245', '轨道门座与回转臂架配合，通过变幅和起升覆盖作业区域。'],
  quay: ['#da9958', '集装箱吊具沿岸桥小车运行；臂架俯仰另行演示。'],
  yard: ['#609790', '门架、大车、小车和集装箱吊具配合进行堆场装卸。'],
  shipyard: ['#db8060', '上下小车沿各自的轨道运行，可独立演示。'],
  carrier: ['#a98f58', '有轮式行走机构；截面和吊运部件按设备类型示意。'],
}

const profiles = {
  bridge: [[0.5, 1, 2, 3, 5, 10, 16], [6, 10.5, 16, 18, 22.5, 28], [3, 6, 9, 12, 15, 18]],
  'bridge-double': [[3, 5, 10, 16, 20, 25, 32, 50, 80, 125, 350], [8, 10.5, 16.5, 20, 22.5, 28.5, 36], [3, 6, 9, 12, 16, 20, 30]],
  gantry: [[1, 3, 5, 10, 16, 20, 25, 32], [6, 10, 14, 18, 22, 26, 32], [3, 6, 8, 9, 12, 15, 20]],
  'gantry-double': [[3, 5, 10, 16, 20, 25, 32, 50, 100, 200], [8, 12, 18, 24, 30, 36, 42], [4, 6, 9, 12, 18, 25, 35]],
  hoist: [[0.2, 0.5, 1, 2, 3, 5, 10, 16, 25], [2, 3, 4.5, 6, 9, 12, 18], [2, 3, 6, 9, 12, 18, 24, 36]],
  light: [[0.1, 0.2, 0.3, 0.5, 1, 2, 3.2, 5], [1, 2, 3, 4, 6, 8, 10], [1, 2, 3, 4, 6, 8]],
  portal: [[5, 10, 16, 25, 40, 63, 100], [8, 15, 25, 32, 40, 50, 60], [8, 12, 20, 25, 35, 45, 60]],
  quay: [[30, 40, 50, 65, 80, 100, 120], [25, 35, 45, 55, 65, 75, 85], [14, 20, 30, 36, 42, 50, 60]],
  yard: [[10, 20, 30, 40, 45, 50, 60, 80], [12, 18, 23.5, 28, 35, 45, 60, 75], [6, 10, 14, 18, 21, 24, 32]],
  shipyard: [[60, 100, 200, 300, 450, 600, 900, 1200, 2000], [30, 50, 70, 90, 120, 160, 210], [15, 25, 35, 45, 60, 75, 100]],
  carrier: [[3, 10, 20, 35, 50, 65, 100, 200], [4, 6, 8, 10, 12, 16, 24], [2, 4, 6, 8, 10, 15, 22]],
  blade: [[3, 5, 10, 20, 35, 50], [4, 6, 8, 10, 12, 16], [0.8, 1, 1.5, 2, 2.5, 3.5]],
}
const defaults = {
  bridge: [5, 16, 6], 'bridge-double': [16, 20, 9], gantry: [10, 18, 8], 'gantry-double': [20, 24, 12], hoist: [3, 6, 6], light: [0.5, 4, 3],
  portal: [25, 32, 25], quay: [65, 55, 36], yard: [40, 23.5, 18], shipyard: [450, 90, 45], carrier: [35, 8, 6], blade: [20, 8, 2],
}

export const CATEGORIES = groups.map(([id, name, series]) => ({
  id, name, series: series.map(([seriesId, seriesName]) => ({ id: seriesId, name: seriesName })),
}))

export const PRODUCTS = groups.flatMap(([categoryId, category, series]) => series.flatMap(([seriesId, seriesName, codes]) => codes.split(' ').map(key => {
  const entry = supplemental[key]
  const code = entry?.[0] ?? key.split(':')[0]
  const id = `${categoryId}-${key.split(':')[0].toLowerCase()}`
  const { model, options } = modelDefinition(id)
  const kind = model.kind
  const profile = model.tool === 'blade' ? 'blade' : categoryId === 'light' ? 'light' : model.double && inList(kind, 'gantry bridge') ? `${kind}-double` : kind
  const [capacity, span, height] = profiles[profile]
  const [c, s, h] = defaults[profile]
  const [color, description] = STYLES[kind]
  const name = entry?.[1] ?? titles[key]
  const aliases = entry ? entry.slice(2) : sourceAliases[key]
  return {
    id, sourceKey: key,
    code, name, categoryId, category, seriesId, seriesName, description, aliases, supplemental: Boolean(entry),
    model, options, color, presets: { capacity, span, height },
    defaults: { capacity: c, span: s, height: h },
  }
})))

export const DEFAULT_PRODUCT = PRODUCTS.find(p => p.code === 'MH')

export function matchesProduct(product, query) {
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  return !query.trim() || [product.code, product.sourceKey, product.name, product.category, product.seriesName, ...product.aliases].some(term => normalize(term).includes(normalize(query)))
}

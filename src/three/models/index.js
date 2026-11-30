import bridgeLd from './bridge/ld.js'
import bridgeHd from './bridge/hd.js'
import bridgeHde from './bridge/hde.js'
import bridgeLe from './bridge/le.js'
import bridgeLde from './bridge/lde.js'
import bridgeLdz from './bridge/ldz.js'
import bridgeLdc from './bridge/ldc.js'
import bridgeLdt from './bridge/ldt.js'
import bridgeLdp from './bridge/ldp.js'
import bridgeLx from './bridge/lx.js'
import bridgeLxe from './bridge/lxe.js'
import bridgeLxc from './bridge/lxc.js'
import bridgeNlx from './bridge/nlx.js'
import bridgeDlx from './bridge/dlx.js'
import bridgeHdj from './bridge/hdj.js'
import bridgeLh from './bridge/lh.js'
import bridgeLhz from './bridge/lhz.js'
import bridgeNlh from './bridge/nlh.js'
import bridgeLhe from './bridge/lhe.js'
import bridgeNlhe from './bridge/nlhe.js'
import bridgeLhxd from './bridge/lhxd.js'
import bridgeNlhx from './bridge/nlhx.js'
import bridgeQd from './bridge/qd.js'
import bridgeQdxx from './bridge/qdxx.js'
import bridgeQz from './bridge/qz.js'
import bridgeQe from './bridge/qe.js'
import bridgeQde from './bridge/qde.js'
import bridgeQn from './bridge/qn.js'
import bridgeQc from './bridge/qc.js'
import bridgeQcl from './bridge/qcl.js'
import bridgeXg from './bridge/xg.js'
import bridgeLb from './bridge/lb.js'
import bridgeLbe from './bridge/lbe.js'
import bridgeLxb from './bridge/lxb.js'
import bridgeHdb from './bridge/hdb.js'
import bridgeNlxb from './bridge/nlxb.js'
import bridgeLhb from './bridge/lhb.js'
import bridgeNlhb from './bridge/nlhb.js'
import bridgeQb from './bridge/qb.js'
import bridgeQbe from './bridge/qbe.js'
import bridgeYh from './bridge/yh.js'
import bridgeYz from './bridge/yz.js'
import bridgeQdy from './bridge/qdy.js'
import bridgeLhy from './bridge/lhy.js'
import bridgeLhey from './bridge/lhey.js'
import bridgeLdy from './bridge/ldy.js'
import bridgeQy from './bridge/qy.js'
import gantryMh from './gantry/mh.js'
import gantryNmh from './gantry/nmh.js'
import gantryMdg from './gantry/mdg.js'
import gantryMg from './gantry/mg.js'
import gantryMe from './gantry/me.js'
import gantryMhii from './gantry/mhii.js'
import gantryMhiie from './gantry/mhiie.js'
import gantryMz from './gantry/mz.js'
import gantryMdz from './gantry/mdz.js'
import gantryMhz from './gantry/mhz.js'
import gantryMhiiz from './gantry/mhiiz.js'
import gantryBmg from './gantry/bmg.js'
import gantryBmh from './gantry/bmh.js'
import gantryBmhn from './gantry/bmhn.js'
import gantryBmhiie from './gantry/bmhiie.js'
import gantryBmhe from './gantry/bmhe.js'
import gantryMgb from './gantry/mgb.js'
import gantryMhb from './gantry/mhb.js'
import gantryMhiib from './gantry/mhiib.js'
import gantryMgk from './gantry/mgk.js'
import gantryBladeCarrier from './gantry/blade-carrier.js'
import hoistCd from './hoist/cd.js'
import hoistMd from './hoist/md.js'
import hoistHc from './hoist/hc.js'
import hoistYh from './hoist/yh.js'
import hoistNr from './hoist/nr.js'
import hoistSh from './hoist/sh.js'
import hoistDvr from './hoist/dvr.js'
import hoistNrt from './hoist/nrt.js'
import hoistWht from './hoist/wht.js'
import hoistHb from './hoist/hb.js'
import hoistNl from './hoist/nl.js'
import hoistNhc from './hoist/nhc.js'
import hoistNh from './hoist/nh.js'
import lightBz from './light/bz.js'
import lightBb from './light/bb.js'
import lightBx from './light/bx.js'
import lightZb from './light/zb.js'
import lightKbk1 from './light/kbk-1.js'
import lightKbkS from './light/kbk-s.js'
import lightKbkD from './light/kbk-d.js'
import portMqS from './port/mq-s.js'
import portMqL from './port/mq-l.js'
import portStsS from './port/sts-s.js'
import portStsD from './port/sts-d.js'
import portGjm from './port/gjm.js'
import portRtg from './port/rtg.js'
import portShipyard from './port/shipyard.js'
import portStraddleCarrier from './port/straddle-carrier.js'

// 按目录 ID 注册，区分桥式和电动葫芦中同名的 YH 等型号。
const definitions = [
  bridgeLd, bridgeHd, bridgeHde, bridgeLe, bridgeLde, bridgeLdz,
  bridgeLdc, bridgeLdt, bridgeLdp, bridgeLx, bridgeLxe, bridgeLxc,
  bridgeNlx, bridgeDlx, bridgeHdj, bridgeLh, bridgeLhz, bridgeNlh,
  bridgeLhe, bridgeNlhe, bridgeLhxd, bridgeNlhx, bridgeQd, bridgeQdxx,
  bridgeQz, bridgeQe, bridgeQde, bridgeQn, bridgeQc, bridgeQcl,
  bridgeXg, bridgeLb, bridgeLbe, bridgeLxb, bridgeHdb, bridgeNlxb,
  bridgeLhb, bridgeNlhb, bridgeQb, bridgeQbe, bridgeYh, bridgeYz,
  bridgeQdy, bridgeLhy, bridgeLhey, bridgeLdy, bridgeQy, gantryMh,
  gantryNmh, gantryMdg, gantryMg, gantryMe, gantryMhii, gantryMhiie,
  gantryMz, gantryMdz, gantryMhz, gantryMhiiz, gantryBmg, gantryBmh,
  gantryBmhn, gantryBmhiie, gantryBmhe, gantryMgb, gantryMhb, gantryMhiib,
  gantryMgk, gantryBladeCarrier, hoistCd, hoistMd, hoistHc, hoistYh,
  hoistNr, hoistSh, hoistDvr, hoistNrt, hoistWht, hoistHb,
  hoistNl, hoistNhc, hoistNh, lightBz, lightBb, lightBx,
  lightZb, lightKbk1, lightKbkS, lightKbkD, portMqS, portMqL,
  portStsS, portStsD, portGjm, portRtg, portShipyard, portStraddleCarrier,
]
const models = new Map(definitions.map(definition => [definition.id, definition]))
if (models.size !== definitions.length) throw new Error('3D 型号 ID 重复')

export const modelIds = Array.from(models.keys())

export function modelDefinition(id) {
  const definition = models.get(id)
  if (!definition) throw new Error(`未注册 3D 型号：${id}`)
  return definition
}

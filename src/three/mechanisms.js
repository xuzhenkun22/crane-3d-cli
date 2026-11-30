import { buildBridge } from './builders/bridge.js'
import { buildCarrier } from './builders/carrier.js'
import { buildGantry } from './builders/gantry.js'
import { buildHoist } from './builders/hoist.js'
import { buildJib } from './builders/jib.js'
import { buildKbk } from './builders/kbk.js'
import { buildPortal } from './builders/portal.js'
import { buildQuay } from './builders/quay.js'
import { buildLifting } from './parts/lifting.js'
import { createRunningGear } from './parts/runningGear.js'

function assembleKbk(api, rig, profile, dimensions) {
  const kbk = buildKbk(api, profile, dimensions, rig)
  rig.travel = kbk.travel
  rig.poseArms = kbk.poseTravel
}

const builders = {
  bridge: buildBridge, carrier: buildCarrier, gantry: buildGantry, hoist: buildHoist,
  jib: buildJib, kbk: assembleKbk, portal: buildPortal, quay: buildQuay,
  shipyard: buildGantry, yard: buildGantry,
}

export function buildMechanisms(api, profile, dimensions, config) {
  // 固定轨道和移动机架必须是兄弟节点，否则大车运行时会把轨道一起带走。
  const railway = api.group('fixed-infrastructure', api.root)
  const frame = api.group('travel-frame', api.root)
  const wheels = [], lifts = []
  const rig = { railway, frame, wheels, makeLift, floorY: 0, travel: 0, poseArms: () => {} }

  function makeLift(parent, settings) {
    const pose = buildLifting(api, parent, profile, dimensions, { floorY: rig.floorY, height: config.height, ...settings })
    if (settings.parked) pose({})
    else lifts.push(pose)
  }
  rig.runningGear = createRunningGear(api, profile, dimensions.trolley, makeLift)
  builders[profile.kind](api, rig, profile, dimensions, config)

  return {
    floorY: rig.floorY,
    pose(motion) {
      const moveZ = (motion.travel ?? 0) * rig.travel
      frame.position.z = moveZ
      for (const { wheel, radius } of wheels) wheel.rotation.x = moveZ / radius
      rig.poseArms(motion)
      lifts.forEach(pose => pose(motion))
    },
  }
}

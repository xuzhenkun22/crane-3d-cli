import * as T from 'three'
import { resolvedModel } from '../configuration/rules.js'
import { createFraming } from './framing.js'
import { buildMechanisms } from './mechanisms.js'
import { actionsFor, modelDimensions } from './modelRules.js'
import { mechanismProgress } from './motion.js'
import { createGeometry, disposeGeometry } from './parts/geometry.js'
import { createMaterials } from './parts/materials.js'
import { createStructure } from './parts/structure.js'

export function buildCrane(product, config) {
  const profile = resolvedModel(product, config), dimensions = modelDimensions(product, config)
  const root = new T.Group()
  const anchors = [], brands = [], rated = []
  const materials = createMaterials(config.color, profile.kind)
  const geometry = createGeometry(root, anchors)
  const structure = createStructure(root, geometry, materials, brands, rated)
  const rig = buildMechanisms({ root, ...geometry, ...structure, ...materials.mats }, profile, dimensions, config)
  const available = actionsFor(product, config).map(action => action.id)

  function pose(time = 0, action = 'all') {
    rig.pose(mechanismProgress(time, action, available))
    root.updateMatrixWorld(true)
    anchors.forEach(({ marker, position }) => marker.getWorldPosition(position))
  }
  pose()
  return {
    root, ...createFraming(root, rig, available, pose), brands, rated, anchors, pose, floorY: rig.floorY,
    setColor: materials.setColor,
    dispose: () => disposeGeometry(root, materials.mats, geometry.sharedGeometries),
  }
}

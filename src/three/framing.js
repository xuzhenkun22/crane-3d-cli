import * as T from 'three'

export function createFraming(root, rig, available, pose) {
  const v = (x, y, z) => new T.Vector3(x, y, z)
  const bounds = new T.Box3().setFromObject(root)
  const framingPoints = [], parts = []
  function corners(part, points) {
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox()
    const { min, max } = part.geometry.boundingBox
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
      points.push(v(x, y, z).applyMatrix4(part.matrixWorld))
    }
  }
  root.traverse(part => {
    if (!part.isMesh || !part.visible) return
    corners(part, framingPoints)
    parts.push({ part, rest: part.matrixWorld.clone() })
  })
  let cachedAction, cachedPoints
  // 取样运动路径的关键姿态扩展取景范围，然后恢复原来的播放位置。
  function motionFraming(action, elapsed) {
    if (action === cachedAction) return cachedPoints
    const ids = action === 'all' ? available.filter(id => id !== 'boom') : available.filter(id => id === action)
    const points = framingPoints.slice()
    for (const id of ids) for (const value of ['rotate', 'joint', 'luff', 'boom'].includes(id) ? [0.45, 1] : [1]) {
      rig.pose({ [id]: value })
      root.updateMatrixWorld(true)
      for (const { part, rest } of parts) if (!rest.equals(part.matrixWorld)) corners(part, points)
    }
    pose(elapsed, action)
    cachedAction = action
    cachedPoints = points
    return points
  }
  function poseFraming() {
    const points = []
    root.traverseVisible(part => { if (part.isMesh) corners(part, points) })
    return points
  }
  return { bounds, framingPoints, motionFraming, poseFraming }
}

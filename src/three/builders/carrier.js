import { clamp } from '../math.js'

export function buildCarrier(api, rig, profile, d, config) {
  const { group, box, cylinder, bar, v, girder, baseTruck, label, paint, shade, steel } = api
  const { frame, wheels, makeLift } = rig
  const { cab } = rig.runningGear
  const { span: width, height: nominalY, trolley: size } = d

  const blade = profile.tool === 'blade', vessel = profile.tool === 'sling'
  const u = clamp(width * 0.13, 0.60, 2.0) * (0.75 + size * 0.25)
  const y = blade ? Math.max(0.78 * u, config.height - 0.40 * u) : Math.max(2.3 * u, nominalY)
  const wheelLength = blade ? u * 5.2 : Math.max(width * 0.77, u * 4.4)
  rig.travel = width * 0.32
  for (const side of [-1, 1]) {
    const x = side * width * 0.50
    baseTruck(x, 0, wheelLength, frame, { tyre: true, wheels, size: u })
    if (!blade) {
      for (const z of [-1, 1]) bar(v(x, u * 0.67, z * wheelLength * 0.40), v(x * 0.93, y, z * wheelLength * 0.46), u * 0.61, u * 0.58, paint, frame)
      box(0.86 * u, u * 0.59, wheelLength, x, y, 0, paint, frame)
    } else box(0.77 * u, u * 0.60, wheelLength, x, y, 0, shade, frame)
  }
  for (const z of [-1, 1]) girder(width + u * 0.43, 0, y, z * wheelLength * 0.41, u * 0.65, u * 0.59, z > 0, frame)
  label('轮式运行机构', width * 0.52, 0.75 * u, wheelLength * 0.40, frame)
  if (blade) {
    for (const sign of [-1, 1]) {
      box(width * 0.76, 0.26 * u, 0.78 * u, 0, y + u * 0.38, sign * wheelLength * 0.34, steel, frame)
      for (const x of [-width * 0.34, width * 0.34]) bar(v(x * 0.82, y + u * 0.39, sign * wheelLength * 0.34), v(x, y + u * 1.11, sign * wheelLength * 0.34), u * 0.22, u * 0.52, shade, frame)
    }
    label('叶片承托架', 0, y + u * 0.94, wheelLength * 0.39, frame)
  } else {
    cab(width * 0.39, vessel ? y * 0.31 : y - 0.69 * u, wheelLength * 0.37, frame, u * 0.63)
    const positions = vessel ? [-wheelLength * 0.36, wheelLength * 0.36] : [0]
    positions.forEach((z, i) => {
      const anchor = group('carrier-hoist', frame, 0, y - u * 0.18, z)
      if (vessel) for (const x of [-0.45, 0.45]) {
        cylinder(u * 0.24, u * 0.42, x * width, 0.02 * u, 0, steel, 'x', anchor)
        box(u * 0.60, u * 0.33, u * 0.65, x * width, u * 0.22, 0, shade, anchor)
      }
      makeLift(anchor, { id: i ? 'second' : 'primary', remote: true, start: 0, y: 0, unit: u * 1.12, toolWidth: vessel ? width * 0.90 : 0 })
    })
  }
}

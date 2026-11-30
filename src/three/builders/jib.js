import { clamp } from '../math.js'

export function buildJib(api, rig, profile, d) {
  const { group, box, cylinder, bar, v, girder, label, paint, shade, edge, steel, bolt, dark } = api
  const { railway, frame, makeLift } = rig
  const { suspension } = rig.runningGear
  const { span: width, height: nominalY, girder: g, leg: b, trolley: size } = d

  const u = clamp(size * 0.63, 0.22, width * 0.33), y = Math.max(nominalY, 1.35 + u * 2.25)
  const body = profile.wallTravel ? frame : railway
  const px = -width * 0.43, h = g * (profile.articulated ? 0.86 : 0.94)
  const arm = group('slew-arm', body, px, y)
  if (profile.wall) {
    const zz = profile.wallTravel ? width * 0.87 + u * 2.9 : Math.max(width * 0.56, u * 2.15)
    const wallX = px - u * 0.70
    box(u * 0.48, y + u * 0.67, zz, wallX, (y + u * 0.67) * 0.5, 0, dark, railway)
    for (const yy of [y - u * 0.99, y + 0.09 * u]) {
      box(u * 0.34, u * 0.27, zz * 0.92, wallX + 0.29 * u, yy, 0, steel, railway)
      box(u * 1.12, u * 0.30, u * 1.22, px - u * 0.2, yy, 0, shade, body)
      if (profile.wallTravel) for (const z of [-1, 1]) cylinder(u * 0.23, u * 0.23, wallX + 0.38 * u, yy + 0.15 * u, z * u * 0.51, bolt, 'x', body)
    }
    cylinder(u * 0.23, u * 1.25, px, y - u * 0.41, 0, steel, body)
    if (profile.wallTravel) rig.travel = (zz * 0.46 - 0.76 * u) * 0.89
    label(profile.wallTravel ? '墙面固定轨道' : '墙壁安装支座', wallX + 0.29 * u, y - 0.99 * u, zz * 0.32, railway)
  } else {
    cylinder(b * 1.83, 0.14, px, 0.077, 0, dark, railway)
    cylinder(b * 1.59, 0.11, px, 0.18, 0, edge, railway)
    cylinder(b, y - 0.08, px, y * 0.5 + 0.10, 0, paint, railway)
    for (let i = 0; i < 8; i++) cylinder(0.056, 0.07, px + Math.cos(i * Math.PI / 4) * b * 1.34, 0.249, Math.sin(i * Math.PI / 4) * b * 1.34, bolt, 'y', railway)
    for (const yy of [y - u * 1.23, y + u * 0.15]) cylinder(b * 1.28, u * 0.23, px, yy, 0, shade, railway)
    label('固定立柱', px, y * 0.44, b, railway)
  }
  const l1 = profile.articulated ? width * 0.54 : width
  girder(l1, l1 / 2, 0, 0, 0.54 * u, h, true, arm)
  bar(v(0.05 * u, -u * 1.15, 0), v(l1 * 0.38, -h * 0.47, 0), 0.19 * u, 0.24 * u, shade, arm)
  label('悬臂主梁', l1 * 0.30, 0.31 * h, 0.33 * u, arm)
  if (profile.articulated) {
    const l2 = width - l1
    const elbow = group('articulated-joint', arm, l1, 0)
    cylinder(0.31 * u, 0.43 * u, 0, 0, 0, steel, 'y', elbow)
    girder(l2, l2 / 2, -0.11 * u, 0, 0.49 * u, h * 0.80, false, elbow)
    makeLift(elbow, { start: l2 * 0.88, y: -h * 0.49 - 0.17 * u, fixed: true, unit: u })
    rig.poseArms = motion => { arm.rotation.y = -(motion.rotate ?? 0) * 1.25; elbow.rotation.y = -0.22 - (motion.joint ?? 0) * 1.39 }
  } else {
    const trackY = -h * 0.51 - 0.23 * u
    suspension(l1, l1 / 2, trackY, 0, arm, u)
    makeLift(arm, { start: l1 * 0.48, end: l1 - u * 0.72, y: trackY, unit: u })
    rig.poseArms = motion => { if (!profile.wallTravel) arm.rotation.y = -(motion.rotate ?? 0) * (profile.wall ? 0.92 : 1.21) }
  }
}

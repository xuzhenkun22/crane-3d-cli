import { clamp } from '../math.js'
import { buildPortBase } from './portBase.js'

export function buildPortal(api, rig, profile, d) {
  const { group, box, cylinder, bar, fitBar, v, girder, label, paint, shade, steel, bolt, dark, wire } = api
  const { frame, makeLift } = rig
  const { cab } = rig.runningGear
  const { span: width, height: nominalY, trolley: size } = d

  const u = clamp(width * 0.065, 0.58, 3.55) * (0.75 + size * 0.25)
  const platformY = clamp(width * 0.20, 2.6 * u, 4.45 * u)
  const gauge = u * 5.0, wheelbase = u * 2.2
  buildPortBase(api, rig, gauge, platformY, u, u * 1.43, wheelbase)
  box(gauge * 0.93, u * 0.62, u * 3.47, 0, platformY, 0, paint, frame)
  cylinder(u * 1.18, 0.27 * u, 0, platformY + 0.42 * u, 0, steel, 'y', frame)
  const upper = group('slewing-upper', frame, 0, platformY + 0.6 * u)
  cylinder(u * 1.05, 0.34 * u, 0, -0.04 * u, 0, shade, 'y', upper)
  girder(u * 4.1, -0.37 * u, 0.54 * u, 0, u * 1.98, u * 0.96, true, upper)
  box(u * 0.69, u * 0.63, u * 2.11, -2.37 * u, 0.66 * u, 0, dark, upper)
  cab(0.46 * u, 1.13 * u, 1.13 * u, upper, u * 0.67)
  label('回转支承', 0, 0.08 * u, 1.20 * u, upper)
  const arm = group('luffing-arm', upper, 0.67 * u, u * 1.31)
  const tower = group('luffing-tower', upper, 0.67 * u, u * 1.31)
  const L = width * (profile.linkage ? 0.79 : 1.12)
  girder(L, L / 2, 0, 0, u * 0.68, u * 0.84, false, arm, true)
  for (const z of [-1, 1]) cylinder(u * 0.22, u * 0.12, 0.12 * u, 0, z * u * 0.45, bolt, 'z', arm)
  label(profile.linkage ? '四连杆主臂架' : '单臂架', L * 0.43, 0.49 * u, 0.38 * u, arm)
  let source, poseLink
  const baseAngle = profile.linkage ? 0.54 : clamp(Math.atan2(nominalY - platformY - 1.8 * u, L), 0.39, 0.61)
  if (profile.linkage) {
    const cx = -L * 0.22, cy = L * 0.43
    for (const z of [-0.36 * u, 0.36 * u]) {
      bar(v(-2.25 * u, -0.35 * u, z), v(cx, cy, z), u * 0.26, u * 0.25, shade, tower)
      bar(v(-0.29 * u, -0.14 * u, z), v(cx, cy, z), u * 0.22, u * 0.21, paint, tower)
    }
    const jibMount = group('linked-jib', tower)
    // 四连杆通过两圆交点定位；杆长须保证整个变幅行程内两圆相交。
    const jibLink = L * 0.40, rodLength = L * 0.79
    girder(jibLink + L * 0.27, (L * 0.27 - jibLink) / 2, 0, 0, u * 0.55, u * 0.58, false, jibMount, true)
    source = group('boom-head', jibMount, L * 0.27, -0.15 * u)
    const rocker = box(u * 0.18, 1, u * 0.18, 0, 0, 0, steel, tower)
    rocker.name = 'luffing-rod'
    label('活动拉杆', cx, cy, u * 0.47, tower)
    poseLink = angle => {
      const bx = L * Math.cos(angle), by = L * Math.sin(angle)
      const dx = cx - bx, dy = cy - by, middle = Math.hypot(dx, dy)
      const f = (jibLink ** 2 - rodLength ** 2 + middle ** 2) / (2 * middle)
      const h = Math.sqrt(Math.max(0, jibLink ** 2 - f ** 2))
      const ex = bx + (f * dx + h * dy) / middle, ey = by + (f * dy - h * dx) / middle
      jibMount.position.set(bx, by, 0)
      jibMount.rotation.z = Math.atan2(by - ey, bx - ex)
      fitBar(rocker, v(cx, cy, 0), v(ex, ey, 0))
    }
  } else {
    const crown = v(-u * 1.42, u * 2.58, 0)
    for (const z of [-0.45 * u, 0.45 * u]) {
      bar(v(-2.05 * u, -0.26 * u, z), v(crown.x, crown.y, z * 0.31), u * 0.27, u * 0.27, shade, tower)
      bar(v(-0.76 * u, -0.24 * u, z), v(crown.x, crown.y, z * 0.31), u * 0.19, u * 0.22, paint, tower)
    }
    const rope = box(0.050 * u, 1, 0.055 * u, 0, 0, 0, wire, tower)
    source = group('boom-head', arm, L * 0.99, -0.17 * u)
    poseLink = angle => fitBar(rope, crown, v(Math.cos(angle) * L * 0.72, Math.sin(angle) * L * 0.72, 0))
  }
  cylinder(u * 0.18, u * 0.53, 0, 0, 0, bolt, 'z', source)
  makeLift(source, { remote: true, unit: u * 0.57, start: 0, y: 0 })
  rig.poseArms = motion => {
    upper.rotation.y = -(motion.rotate ?? 0) * 1.12
    const angle = baseAngle + (motion.luff ?? 0) * (profile.linkage ? 0.28 : 0.42)
    arm.rotation.z = angle
    poseLink(angle)
  }
}

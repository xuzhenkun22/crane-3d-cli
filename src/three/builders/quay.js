import { clamp } from '../math.js'
import { buildPortBase } from './portBase.js'

export function buildQuay(api, rig, profile, d) {
  const { group, box, cylinder, bar, fitBar, v, girder, label, paint, shade, steel, bolt } = api
  const { frame, makeLift } = rig
  const { suspension, cab } = rig.runningGear
  const { span: width, height: nominalY, trolley: size } = d

  const u = clamp(width * 0.072, 1.65, 5.5) * (0.75 + size * 0.25), y = Math.max(nominalY, 5.15 * u)
  const gauge = u * 5.45, wheelbase = u * 2.42, platform = y * 0.55
  const girderH = u * 0.77, zz = u * 0.54, pivot = gauge * 0.53
  buildPortBase(api, rig, gauge, platform, u, u * 1.18, wheelbase)
  const back = -gauge * 0.81, front = pivot + width
  const length = pivot - back, floor = y - girderH * 0.55 - u * 0.23
  const boom = group('parking-boom', frame, pivot, y)
  const support = group('quay-suspension', frame)
  for (const z of [-zz, zz]) {
    girder(length, back + length / 2, y, z, u * 0.53, girderH, z > 0, frame)
    girder(width, width / 2, 0, z, u * 0.50, girderH, false, boom, true)
  }
  suspension(length, back + length / 2, floor, 0, frame, u * 0.80)
  suspension(width, width / 2, floor - y, 0, boom, u * 0.80)
  for (const x of [-gauge * 0.44, gauge * 0.39]) for (const side of [-1, 1]) {
    const z = side * u * 1.2, inner = side * u * 0.64
    bar(v(x, platform * 0.99, z), v(x + u * 0.22, y + u * 0.12, inner), u * 0.41, u * 0.55, paint, frame)
    box(u * 0.43, u * 0.37, u * 2.52, x, platform, 0, shade, frame)
  }
  const crownX = -gauge * 0.23, crownY = y + width * 0.26
  const stays = []
  for (const side of [-1, 1]) {
    const z = side * zz, crown = v(crownX, crownY, z)
    bar(v(back + u * 0.36, y, z), crown, u * 0.26, u * 0.24, shade, support)
    bar(v(pivot - u * 0.55, y, z), crown, u * 0.28, u * 0.28, paint, support)
    const stay = box(u * 0.10, 1, u * 0.13, 0, 0, 0, steel, support)
    stays.push({ stay, crown, z })
    cylinder(u * 0.24, u * 0.38, 0, -u * 0.07, z, bolt, 'z', boom)
  }
  cab(back + length * 0.29, y + u * 0.38, u * 0.93, frame, u * 0.69)
  label('岸桥俯仰臂架', width * 0.36, girderH * 0.40, zz + u * 0.30, boom)
  label('门架大车机构', gauge * 0.50, u * 1.11, wheelbase * 0.61, frame)
  // 臂架抬起前，小车先退到岸侧，避免沿抬起的轨道继续运行。
  const parked = pivot - u * 0.97
  const firstStart = profile.dual ? parked : pivot - length * 0.51
  makeLift(frame, { start: firstStart, end: front - u * 0.80, y: floor, unit: u * 0.80,
    parkedX: parked, labelText: profile.dual ? '海侧小车' : '岸桥起重小车' })
  if (profile.dual) {
    const landY = floor - 0.91 * u, landLength = length * 0.83, landStart = back + u * 0.68
    suspension(landLength, back + landLength * 0.5, landY, 0, frame, u * 0.65)
    for (const x of [back + u * 0.13, back + landLength * 0.88]) box(0.18 * u, u * 0.76, 0.38 * u, x, landY + 0.54 * u, 0, shade, frame)
    box(2.0 * u, 0.18 * u, 1.8 * u, back + length * 0.59, landY - 2.10 * u, 0, steel, frame)
    makeLift(frame, { id: 'second', start: landStart, end: back + landLength - u * 0.55, y: landY, unit: u * 0.65,
      trolleyAction: 'trolley2', liftAction: 'lift2', labelText: '陆侧小车' })
  }
  rig.poseArms = motion => {
    const p = motion.boom ?? 0
    const angle = Math.max(0, (p - 0.22) / 0.78) * 1.23
    boom.rotation.z = angle
    for (const { stay, crown, z } of stays) fitBar(stay, crown, v(pivot + Math.cos(angle) * width * 0.51, y + Math.sin(angle) * width * 0.51, z))
  }
}

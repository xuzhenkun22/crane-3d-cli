import { clamp } from '../math.js'

export function buildGantry(api, rig, profile, d) {
  const { box, bar, v, girder, rail, baseTruck, label, ladder, festoon, paint, shade, edge, dark, safety } = api
  const { railway, frame, wheels, makeLift } = rig
  const { suspension, topTrack, cab, doubleLift } = rig.runningGear
  const { span: width, height: nominalY, girder: g, leg: b, trolley: size } = d

  const yard = profile.kind === 'yard', shipyard = profile.kind === 'shipyard', port = yard || shipyard
  const y = nominalY, u = clamp((port ? Math.max(size, Math.min(4.8, width * 0.055, y * 0.24)) : size), 0.70, width * 0.23)
  const h = Math.max(g, port ? u * (shipyard ? 1.23 : 0.95) : 0.73), depth = Math.max(h * 0.90, u * 0.71)
  const gap = profile.double ? Math.max(0.8 * u, depth * 0.76) : 0
  const halfBase = clamp(y * (port ? 0.22 : 0.28), 1.65 * u, (port ? 3.3 : 4.05) * u)
  const top = profile.double || profile.winch
  const leftExtra = profile.overhang === 'both' ? width * 0.16 : 0
  const rightExtra = ['one', 'both'].includes(profile.overhang) ? width * 0.19 : 0
  const length = width + leftExtra + rightExtra + 1.02 * u, center = (rightExtra - leftExtra) / 2
  const truck = halfBase * 2 + 0.51 * u, trackLength = truck + 2 * Math.max(width * 0.22, 1.8 * u)
  rig.travel = (trackLength - truck) * 0.44
  const railY = 0.31 * u
  const groundContact = profile.tyres ? 0 : railY
  const feet = (profile.double ? 0.71 : 0.59) * u
  const tip = h * 0.52 + (profile.double ? 0.10 * u : 0)
  const legTop = y - tip
  const bridgeTop = y + h * 0.55 + u * 0.085
  const lane = profile.double ? gap : stdLane(u, depth)
  for (const zz of (profile.double ? [-gap, gap] : [0])) girder(length, center, y, zz, depth, h, !profile.double || zz > 0, frame, profile.truss || shipyard)
  if (top) for (const zz of [-lane, lane]) {
    if (!profile.double) box(length * 0.97, 0.13 * u, 0.26 * u, center, bridgeTop - 0.13 * u, zz, edge, frame)
    topTrack(length - 0.14 * u, center, bridgeTop, zz, frame, u)
  }
  for (const side of [-1, 1]) {
    const x = side * width / 2, raised = profile.semi && side === -1
    const contact = raised ? y - h * 0.59 - 0.65 * u : groundContact
    if (!profile.tyres) rail(x, contact, trackLength, { overhead: raised, parent: railway, scale: u })
    else {
      box(u * 1.93, 0.042, trackLength, x, -0.022, 0, dark, railway)
      for (const sign of [-1, 1]) box(0.045 * u, 0.014, trackLength, x + sign * u * 0.81, 0.008, 0, safety, railway)
    }
    baseTruck(x, contact, truck, frame, { size: u, wheels, tyre: profile.tyres })
    if (raised) {
      box(u * 0.83, Math.max(u * 0.12, legTop - contact - u * 0.39), gap * 2 + u * 0.84, x, (legTop + contact + u * 0.39) / 2, 0, shade, frame)
      continue
    }
    const lowerY = contact + (profile.tyres ? 0.89 : 0.55) * u
    const legZ = profile.uLeg || port ? halfBase * 0.78 : profile.oneLeg && side < 0 ? 0 : Math.max(gap, halfBase * 0.19)
    const thick = Math.max(b, u * (port ? 0.59 : 0.45))
    const ends = profile.oneLeg && side < 0 ? [0] : [-1, 1]
    for (const sign of ends) {
      const start = v(x, lowerY, sign * halfBase * 0.89)
      const end = v(x + (port ? -side * width * 0.018 : 0), legTop, sign * legZ)
      bar(start, end, thick * (shipyard && side > 0 ? 1.65 : 1.14), thick * 1.60, paint, frame)
      const flange = v(side * (thick * 0.63), 0, 0)
      bar(start.clone().add(flange), end.clone().add(flange), thick * 0.18, thick * 1.55, edge, frame)
      box(feet * 1.18, 0.13 * u, feet * 1.58, start.x, start.y, start.z, shade, frame)
    }
    const bridgeH = lowerY + (legTop - lowerY) * (profile.uLeg ? 0.14 : 0.3)
    const spanZ = halfBase * 0.89 + (legZ - halfBase * 0.89) * (profile.uLeg ? 0.14 : 0.30)
    if (ends.length > 1) box(thick * 0.87, thick * 0.66, spanZ * 2, x, bridgeH, 0, paint, frame)
    box(thick * 1.42, 0.19 * u, Math.max(legZ * 2, gap * 2) + u * 0.55, x, legTop, 0, shade, frame)
    if (side > 0) {
      ladder(x + u * 0.33, lowerY, legTop, halfBase * 0.90 + u * 0.28, legZ + u * 0.34, frame)
      if (port || profile.winch) cab(x - u * 0.79, legTop - u * 0.93, legZ + u * 0.22, frame, u * 0.78)
      label('门架支腿', x, y * 0.53, legZ * 0.65 + halfBase * 0.39, frame)
    }
  }
  const low = -width / 2 - leftExtra + 0.82 * u, high = width / 2 + rightExtra - 0.82 * u
  if (!top) {
    suspension(length * 0.97, center, y - h * 0.51 - 0.25 * u, 0, frame, u)
    festoon(width * 0.85, y - h * 0.40, depth * 0.61, frame)
  }
  label(profile.truss || shipyard ? '桁架主梁' : '箱型主梁', -width * 0.24, y + 0.38 * h, gap + depth * 0.58, frame)
  label(profile.tyres ? '轮胎运行机构' : '固定运行轨道', width / 2, railY + 0.15 * u, -trackLength * 0.42, railway)
  // 造船门机的上下小车使用独立轨道和动作。
  if (shipyard) {
    const yy = y - h * 0.55 - 0.28 * u, underZ = -gap * 1.03
    suspension(width * 0.97, 0, yy, underZ, frame, u * 0.80)
    makeLift(frame, { start: low * 0.52, end: high, y: bridgeTop, top: true, gap, unit: u * 0.90, labelText: '上小车' })
    makeLift(frame, { id: 'second', start: high * 0.53, end: low, y: yy, z: underZ, unit: u * 0.72,
      trolleyAction: 'trolley2', liftAction: 'lift2', labelText: '下小车' })
  } else doubleLift(frame, { left: low, right: high, y: top ? bridgeTop : y - h * 0.51 - 0.25 * u, top, gap: lane, unit: u })
}

const stdLane = (u, depth) => Math.max(0.32 * u, depth * 0.42)

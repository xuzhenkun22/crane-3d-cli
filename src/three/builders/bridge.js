export function buildBridge(api, rig, profile, d, config) {
  const { box, girder, rail, baseTruck, label, festoon, shade, steel, dark } = api
  const { railway, frame, wheels } = rig
  const { suspension, topTrack, doubleLift } = rig.runningGear
  const { span: width, height: nominalY, girder: g, trolley: size } = d

  const y = nominalY, u = Math.min(size, width * 0.27)
  rig.floorY = Math.max(0, y - Math.max(3.5, config.height * 0.81 + 1))
  const xLimit = width / 2 - u * 0.78
  const top = profile.double && (!profile.suspended || profile.winch)
  const gap = profile.double ? Math.min(width * 0.19, 1.30 * u) : 0
  const depth = 0.79 * u, h = g
  const bridgeLength = width + u * 0.62
  const deckZ = Math.min(width * 0.45, 4.7 * u)
  const trackLength = deckZ + 2 * Math.max(width * 0.16, u * 1.45)
  rig.travel = (trackLength - deckZ) * 0.43
  const face = profile.suspended ? y + h * 0.52 + 0.77 * u : y - h * 0.55 - 0.58 * u
  const beamZs = profile.double ? [-gap, gap] : [0]
  for (const zz of beamZs) {
    girder(bridgeLength, 0, y, zz, depth, h, zz === gap, frame)
    if (top) topTrack(bridgeLength - 0.08, 0, y + h * 0.55 + 0.095 * u, zz, frame, u)
  }
  for (const side of (profile.multiSupport ? [-1, 0, 1] : [-1, 1])) {
    const x = side * width / 2
    rail(x, face, trackLength, { overhead: true, suspended: profile.suspended, parent: railway, scale: u })
    baseTruck(x, face, deckZ, frame, { suspended: profile.suspended, size: u, wheels })
    const truckMount = y + (profile.suspended ? 1 : -1) * h * 0.48
    box(0.64 * u, Math.abs(face - truckMount) * 0.75, (profile.double ? gap * 2 + 0.32 * u : 0.69 * u), x, truckMount + (face - truckMount) * 0.31, 0, shade, frame)
    if (profile.suspended) for (const z of [-0.44, 0.44]) {
      const zz = z * trackLength
      const barTop = face + 1.35 * u
      box(u * 0.34, barTop - face, u * 0.34, x, (barTop + face) / 2, zz, steel, railway)
      box(u * 0.70, u * 0.12, u * 0.74, x, barTop, zz, dark, railway)
    }
  }
  label(profile.suspended ? '高架悬挂轨道' : '固定高架轨道', width / 2, face + u * 0.13, -trackLength * 0.32, railway)
  label('端梁运行机构', width / 2, y, deckZ * 0.34, frame)
  label(profile.double ? '双主梁桥架' : '单主梁桥架', -width * 0.25, y + h * 0.37, gap + depth * 0.58, frame)
  const runningZ = !top && profile.double ? (profile.offset ? gap : -gap * 0.18) : 0
  const runningY = top ? y + h * 0.55 + 0.095 * u : y - h * 0.55 - 0.28 * u
  if (!top) {
    suspension(width + u * 0.12, 0, runningY, runningZ, frame, u)
    if (profile.double && !profile.offset) for (const x of [-width * 0.41, 0, width * 0.41]) box(u * 0.27, u * 0.19, 2.04 * gap, x, runningY + 0.22 * u, 0, shade, frame)
    festoon(width * 0.82, y - h * 0.28, runningZ + depth * 0.52, frame)
  }
  doubleLift(frame, { left: -xLimit, right: xLimit, y: runningY + (!top && profile.compact ? u * 0.02 : 0), z: runningZ, top, gap, unit: u })
}

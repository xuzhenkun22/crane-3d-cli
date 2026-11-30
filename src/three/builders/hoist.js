export function buildHoist(api, rig, profile, d, config) {
  const { box, cylinder, girder, label, edge, steel } = api
  const { railway, makeLift } = rig
  const { suspension, topTrack } = rig.runningGear
  const { span: width, height: nominalY, girder: g, trolley: size } = d

  const u = Math.min(size, profile.fixed ? 1.35 : width * 0.34)
  const railY = nominalY
  rig.floorY = Math.max(0, railY - Math.max(2.5 * u, config.height * 0.82 + u * 0.6))
  if (profile.fixed) {
    // 固定式只画安装座，不为葫芦添加虚构的跨度和运行轨道。
    box(0.99 * u, 0.10 * u, 0.68 * u, 0, railY + 0.1 * u, 0, edge, railway)
    for (const x of [-0.34, 0.34]) cylinder(0.065 * u, u * 0.23, x * u, railY + 0.11 * u, 0.23 * u, steel, 'y', railway)
    label('固定安装座', 0, railY + 0.18 * u, 0.29 * u, railway)
  } else if (profile.double) {
    for (const z of [-0.58, 0.58]) {
      girder(width, 0, railY - g * 0.69, z * u, 0.40 * u, g, false, railway)
      topTrack(width, 0, railY, z * u, railway, u)
    }
    label('双轨运行轨道', -width * 0.23, railY + 0.13 * u, 0.94 * u, railway)
  } else suspension(width, 0, railY, 0, railway, u, true)
  makeLift(railway, { start: 0, end: profile.fixed ? 0 : width * 0.5 - u * 0.64, y: railY, fixed: profile.fixed,
    top: profile.double, gap: 0.58 * u, unit: u, branded: true })
}

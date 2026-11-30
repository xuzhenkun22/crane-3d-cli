export function buildPortBase(api, rig, gauge, platformY, u, legTopZ, wheelbase) {
  const { box, bar, v, rail, baseTruck, label, paint, shade, edge } = api
  const { railway, frame, wheels } = rig

  const trackLength = 2 * wheelbase + 6.8 * u
  rig.travel = Math.min((trackLength - 2 * wheelbase) * 0.43, wheelbase * 1.35)
  const railY = 0.31 * u
  for (const sign of [-1, 1]) {
    const x = sign * gauge / 2
    rail(x, railY, trackLength, { scale: u, parent: railway })
    baseTruck(x, railY, wheelbase * 2, frame, { size: u, wheels })
    for (const side of [-1, 1]) {
      const start = v(x, railY + 0.50 * u, side * wheelbase * 0.78)
      const end = v(x * 0.68, platformY, side * legTopZ)
      bar(start, end, u * 0.69, u * 0.74, paint, frame)
      bar(start.clone().add(v(0.33 * u, 0, 0)), end.clone().add(v(0.33 * u, 0, 0)), u * 0.13, u * 0.80, edge, frame)
    }
    box(u * 0.59, u * 0.63, wheelbase * 1.49, x * 0.9, platformY * 0.43, 0, shade, frame)
  }
  label('固定地面轨道', gauge / 2, railY + 0.14 * u, -trackLength * 0.39, railway)
}

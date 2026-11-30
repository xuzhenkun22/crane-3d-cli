export function createRunningGear(api, profile, size, makeLift) {
  const { box, label, paint, shade, edge, steel, dark, glass } = api

  function suspension(length, x, cy, z, parent, unit, overhead = false) {
    const u = unit
    box(length, 0.10 * u, 0.61 * u, x, cy - 0.056 * u, z, steel, parent)
    box(length, 0.22 * u, 0.18 * u, x, cy + 0.105 * u, z, dark, parent)
    box(length, 0.095 * u, 0.46 * u, x, cy + 0.24 * u, z, steel, parent)
    for (const sign of [-1, 1]) box(0.11 * u, 0.31 * u, 0.66 * u, x + sign * (length / 2 - 0.09 * u), cy + 0.015 * u, z, shade, parent)
    if (overhead) label('悬挂轨道', x + length * 0.24, cy + u * 0.32, z + u * 0.34, parent)
  }

  function topTrack(length, x, cy, z, parent, u) {
    box(length, 0.10 * u, 0.25 * u, x, cy - 0.048 * u, z, steel, parent)
    for (const sign of [-1, 1]) box(0.17 * u, 0.26 * u, 0.35 * u, x + sign * (length / 2 - 0.13 * u), cy + 0.10 * u, z, dark, parent)
  }

  function cab(x, cy, z, parent, u) {
    box(1.18 * u, 1.35 * u, 1.03 * u, x, cy, z, paint, parent)
    box(1.01 * u, 0.77 * u, 0.025, x, cy + 0.14 * u, z + 0.53 * u, glass, parent)
    box(0.025, 0.77 * u, 0.85 * u, x + 0.605 * u, cy + 0.14 * u, z, glass, parent)
    box(1.29 * u, 0.13 * u, 1.12 * u, x, cy + 0.72 * u, z, edge, parent)
    box(0.05 * u, 0.79 * u, 0.04 * u, x + 0.09 * u, cy + 0.14 * u, z + 0.56 * u, dark, parent)
  }

  function doubleLift(parent, { left, right, y, z = 0, top = false, gap = 0, unit = size }) {
    const distance = right - left
    const primary = profile.dual
      ? { start: left + distance * 0.38, end: left, y, z, top, gap, unit, aux: profile.auxHook }
      : { start: left + distance * 0.46, end: right, y, z, top, gap, unit, aux: profile.auxHook }
    makeLift(parent, primary)
    if (profile.dual) makeLift(parent, { id: 'second', start: left + distance * 0.69, end: right, y, z, top, gap, unit,
      trolleyAction: profile.sync ? 'trolley' : 'trolley2', liftAction: profile.sync ? 'lift' : 'lift2', labelText: profile.sync && !profile.winch ? '同步葫芦' : '副小车' })
  }

  return { suspension, topTrack, cab, doubleLift }
}

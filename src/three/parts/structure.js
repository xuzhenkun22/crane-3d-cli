const tau = Math.PI * 2

export function createStructure(root, geometry, materials, brands, rated) {
  const { v, group, box, cylinder, bar, tube, surface } = geometry
  const { mats: { paint, edge, shade, dark, steel, bolt, rubber, safety, wire }, mat } = materials
  let lightPlateMaterial

  function stripe(x, y, z, scale, parent) {
    box(0.64 * scale, 0.25 * scale, 0.022, x, y, z, rubber, parent)
    for (let j = -2; j <= 2; j++) {
      box(0.052 * scale, 0.235 * scale, 0.024, x + j * 0.112 * scale, y, z + 0.013, safety, parent).rotation.z = -0.45
    }
  }
  function plaque(x, y, z, width, height, parent) {
    const bw = width * 0.72, rw = width * 0.20
    box(width, height, 0.034, x, y, z, shade, parent)
    surface(x + width * 0.11, y, z + 0.025, bw, height * 0.86, brands, parent)
    box(rw * 1.06, height * 0.62, 0.02, x - width * 0.376, y, z + 0.019, dark, parent)
    surface(x - width * 0.376, y, z + 0.035, rw, height * 0.52, rated, parent)
  }
  function lightPlaque(x, y, z, width, height, parent, showBrand = false) {
    lightPlateMaterial ??= mat('#eeeae1', 0.08)
    const w = Math.min(width * 0.44, height * 3.0)
    box(w, height * 0.86, 0.016, x, y, z, lightPlateMaterial, parent).name = 'kbk-capacity-plate'
    surface(x, y, z + 0.010, w * 0.92, height * 0.76, rated, parent)
    if (showBrand) surface(x - width * 0.44, y, z + 0.010, width * 0.51, height * 0.90, brands, parent)
  }
  function girder(length, x, y, z, depth, h, decorated, parent, truss = false) {
    if (truss) {
      const count = Math.max(4, Math.min(18, Math.round(length / (h * 1.8))))
      for (const side of [-1, 1]) {
        const zz = z + side * depth * 0.39
        for (const sign of [-1, 1]) box(length, h * 0.15, depth * 0.23, x, y + sign * h * 0.42, zz, edge, parent)
        for (let i = 0; i <= count; i++) {
          const xx = x - length / 2 + i * length / count
          box(h * 0.09, h, depth * 0.22, xx, y, zz, paint, parent)
          if (i < count) bar(v(xx, y - h * 0.43, zz), v(xx + length / count, y + h * 0.43, zz), h * 0.095, depth * 0.18, shade, parent)
          if (side === 1) box(h * 0.11, h * 0.12, depth, xx, y - h * 0.43, z, paint, parent)
        }
      }
    } else {
      box(length, h, depth, x, y, z, paint, parent)
      for (const sign of [-1, 1]) {
        box(length + 0.045, h * 0.105, depth * 1.12, x, y + sign * h * 0.47, z, edge, parent)
        box(Math.min(length * 0.04, h * 0.09), h * 1.02, depth * 1.08, x + sign * length * 0.49, y, z, shade, parent)
      }
      for (const n of [-4, -2, -1, 0, 3, 4]) box(h * 0.044, h * 0.68, 0.025, x + n * length / 10, y, z + depth / 2 + 0.014, shade, parent)
    }
    if (decorated) {
      const face = z + depth * 0.56
      plaque(x, y, face + 0.022, length * 0.65, h * 0.78, parent)
      for (const side of [-1, 1]) stripe(x + side * length * 0.443, y - h * 0.19, face + 0.025, Math.min(2.5, length * 0.14, h * 1.8), parent)
    }
  }
  // cy 是车轮踏面的基准高度；悬挂式端梁沿轨道下翼缘运行。
  function rail(x, cy, length, { overhead = false, suspended = false, parent = root, scale = 1 } = {}) {
    if (!overhead) {
      const count = Math.min(56, Math.max(7, Math.ceil(length * 1.35)))
      for (let i = 0; i < count; i++) box(1.27 * scale, 0.115 * scale, 0.29 * scale, x, cy - 0.30 * scale, (i / (count - 1) - 0.5) * (length - 0.18), dark, parent)
    }
    const sign = suspended ? -1 : 1
    box(0.45 * scale, 0.14 * scale, length, x, cy - sign * 0.23 * scale, 0, steel, parent)
    box(0.19 * scale, 0.17 * scale, length, x, cy - sign * 0.12 * scale, 0, dark, parent)
    box(0.31 * scale, 0.075 * scale, length, x, cy - sign * 0.038 * scale, 0, bolt, parent)
    for (const side of [-1, 1]) box(0.52 * scale, 0.36 * scale, 0.24 * scale, x, cy + 0.14 * scale, side * (length / 2 - 0.26 * scale), dark, parent)
  }
  function baseTruck(x, cy, length, parent, { tyre = false, size = 1, suspended = false, wheels = [] } = {}) {
    const r = (tyre ? 0.46 : 0.24) * size, dir = suspended ? -1 : 1
    box(0.79 * size, 0.40 * size, length, x, cy + r * 1.7 * dir, 0, paint, parent)
    box(0.89 * size, 0.09 * size, length * 0.97, x, cy + r * 2.4 * dir, 0, edge, parent)
    for (const side of [-1, 1]) {
      const zz = side * length * 0.39
      for (const lane of (suspended || tyre ? [-1, 1] : [0])) {
        const wheel = group('travel-wheel', parent, x + lane * 0.29 * size, cy + r, zz)
        cylinder(r, (tyre ? 0.35 : suspended ? 0.19 : 0.32) * size, 0, 0, 0, rubber, 'x', wheel)
        cylinder(r * 0.68, (tyre ? 0.39 : suspended ? 0.22 : 0.43) * size, 0, 0, 0, steel, 'x', wheel)
        for (let i = 0; i < 6; i++) {
          const a = i * tau / 6
          cylinder(r * 0.115, 0.045 * size, 0.21 * size, r * 0.41 * Math.sin(a), r * 0.41 * Math.cos(a), bolt, 'x', wheel)
        }
        wheels.push({ wheel, radius: r })
        if (suspended) box(0.115 * size, r * 2.7, 0.36 * size, x + lane * 0.43 * size, cy, zz, steel, parent)
      }
    }
  }
  function ladder(x, y0, y1, z0, z1, parent) {
    const a = v(x, y0, z0), end = v(x, y1, z1)
    const count = Math.min(36, Math.max(1, Math.round(a.distanceTo(end) / 0.37)))
    for (const side of [-1, 1]) {
      const offset = v(side * 0.205, 0, 0)
      bar(a.clone().add(offset), end.clone().add(offset), 0.065, 0.065, steel, parent)
    }
    for (let i = 0; i <= count; i++) {
      const p = a.clone().lerp(end, i / count)
      cylinder(0.028, 0.44, p.x, p.y, p.z, bolt, 'x', parent)
    }
  }
  function festoon(length, y, z, parent) {
    const count = Math.max(3, Math.min(10, Math.round(length * 0.46)))
    const dx = length / count, sag = Math.min(dx * 0.3, 0.30)
    for (let i = 0; i < count; i++) {
      const x = -length * 0.5 + dx * i
      tube([v(x, y, z), v(x + dx * 0.25, y - sag, z + 0.08), v(x + dx * 0.63, y - sag * 1.13, z + 0.11), v(x + dx, y, z)], 0.022, wire, parent)
      box(0.09, 0.13, 0.08, x, y + 0.02, z, steel, parent)
    }
  }

  return { plaque, lightPlaque, girder, rail, baseTruck, ladder, festoon }
}

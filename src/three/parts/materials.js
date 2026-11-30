import * as T from 'three'

export function createMaterials(color, kind) {
  const main = new T.Color(color)
  const mat = (color, metalness = 0.25, roughness = 0.46) => new T.MeshStandardMaterial({ color, metalness, roughness })
  const paint = mat(main), edge = mat(main.clone().multiplyScalar(1.23)), shade = mat(main.clone().multiplyScalar(0.67))
  const kbk = kind === 'kbk'
  const dark = mat('#27313a', 0.44), steel = mat(kbk ? '#50565a' : '#667582', 0.47, 0.36), bolt = mat('#a7adb0', 0.54)
  const teal = mat(kbk ? '#28739a' : '#33756b', 0.27), tealDark = mat(kbk ? '#17435b' : '#21514d', 0.32), rubber = mat('#171c20', 0.18)
  const safety = mat('#e8bc5f'), copper = mat('#8e7458', 0.36), wire = mat('#313a3d', 0.3)
  const glass = mat('#527b89', 0.46, 0.22)
  const mats = { paint, edge, shade, dark, steel, bolt, teal, tealDark, rubber, safety, copper, wire, glass }
  return { mats, mat, setColor(value) {
    main.set(value)
    paint.color.copy(main)
    edge.color.copy(main).multiplyScalar(1.23)
    shade.color.copy(main).multiplyScalar(0.67)
  } }
}

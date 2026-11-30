import * as T from 'three'

export function createGeometry(root, anchors) {
  const unitBox = new T.BoxGeometry(), unitCylinder = new T.CylinderGeometry(1, 1, 1, 16), placard = new T.PlaneGeometry(1, 1)
  let unitLink
  const v = (x, y, z) => new T.Vector3(x, y, z)

  function mesh(geo, material, x, y, z, parent = root) {
    const obj = new T.Mesh(geo, material)
    obj.position.set(x, y, z)
    obj.castShadow = obj.receiveShadow = true
    parent.add(obj)
    return obj
  }
  function group(name, parent = root, x = 0, y = 0, z = 0) {
    const object = new T.Group()
    object.name = name
    object.position.set(x, y, z)
    parent.add(object)
    return object
  }
  function box(w, h, l, x, y, z, material, parent) {
    const obj = mesh(unitBox, material, x, y, z, parent)
    obj.scale.set(w, h, l)
    return obj
  }
  function cylinder(r, len, x, y, z, material, axis = 'y', parent) {
    const obj = mesh(unitCylinder, material, x, y, z, parent)
    obj.scale.set(r, len, r)
    if (axis === 'x') obj.rotation.z = Math.PI / 2
    if (axis === 'z') obj.rotation.x = Math.PI / 2
    return obj
  }
  function chainLink(parent, material) {
    unitLink ??= new T.TorusGeometry(1, 0.21, 5, 10)
    return mesh(unitLink, material, 0, 0, 0, parent)
  }
  function fitBar(obj, a, end) {
    const dir = end.clone().sub(a)
    obj.position.copy(a).lerp(end, 0.5)
    obj.scale.y = Math.max(0.001, dir.length())
    obj.quaternion.setFromUnitVectors(v(0, 1, 0), dir.normalize())
    return obj
  }
  function bar(a, end, w, l, material, parent) {
    return fitBar(box(w, 1, l, 0, 0, 0, material, parent), a, end)
  }
  function tube(points, r, material, parent) {
    const curve = new T.CatmullRomCurve3(points)
    return mesh(new T.TubeGeometry(curve, 18, r, 6, false), material, 0, 0, 0, parent)
  }
  function surface(x, y, z, w, h, list, parent) {
    const m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
    const decal = mesh(placard, m, x, y, z, parent)
    decal.castShadow = decal.receiveShadow = decal.visible = false
    decal.scale.set(w, h, 1)
    list.push(decal)
  }
  function label(text, x, y, z, parent) {
    const marker = group('', parent, x, y, z)
    anchors.push({ text, marker, position: v(0, 0, 0) })
  }
  return { v, group, box, cylinder, chainLink, bar, fitBar, tube, surface, label,
    sharedGeometries: [unitBox, unitCylinder, placard] }
}

// 单位几何体和材质被多个网格共享，释放时按对象去重。
export function disposeGeometry(root, mats, sharedGeometries) {
  const materials = new Set(Object.values(mats)), geometries = new Set(sharedGeometries), textures = new Set()
  root.traverse(obj => {
    if (!obj.isMesh) return
    materials.add(obj.material)
    geometries.add(obj.geometry)
    if (obj.material.map) textures.add(obj.material.map)
  })
  textures.forEach(t => t.dispose())
  materials.forEach(m => m.dispose())
  geometries.forEach(g => g.dispose())
}

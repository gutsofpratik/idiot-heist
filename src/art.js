import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
export { T }
export const ink = '#17223c',
  gold = '#ffb723',
  skin = '#ffab79'
const materials = new Map(),
  shapes = new Map(),
  labels = new Map()
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 16, 12),
  tube = new T.CylinderGeometry(1, 1, 1, 24)
function cached(key, fn) {
  if (!shapes.has(key)) shapes.set(key, fn())
  return shapes.get(key)
}
export function mat(c) {
  if (c.isMaterial) return c
  if (!materials.has(c)) materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.73 }))
  return materials.get(c)
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  g.position.set(x, y, z)
  parent.add(g)
  return g
}
function mesh(p, geo, c, x, y, z, a = 1, b = 1, d = 1) {
  const m = new T.Mesh(geo, mat(c))
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  m.castShadow = m.receiveShadow = true
  p.add(m)
  return m
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  if (!r) return mesh(p, cube, c, x, y, z, w, h, d)
  return mesh(
    p,
    cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)),
    c,
    x,
    y,
    z,
  )
}
export const ball = (p, c, x, y, z, w, h = w, d = w) => mesh(p, sphere, c, x, y, z, w, h, d)
export const cyl = (p, c, x, y, z, w, h) => mesh(p, tube, c, x, y, z, w, h, w)
export function ring(p, c, x, y, z, r, t) {
  return mesh(
    p,
    cached('r' + [r, t].join(), () => new T.TorusGeometry(r, t, 10, 40)),
    c,
    x,
    y,
    z,
  )
}
export function sign(p, txt, x, y, z, w, h, bg = ink, fg = 'white', angle = 0) {
  const key = [txt, bg, fg, w / h].join('|')
  if (!labels.has(key)) {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round((768 * h) / w)
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 768, canvas.height)
    ctx.font = canvas.height * 0.8 + 'px "Lilita One",sans-serif'
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(txt, 384, canvas.height * 0.54, 720)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    labels.set(key, new T.MeshBasicMaterial({ map, transparent: true }))
  }
  const obj = mesh(
    p,
    cached('plane', () => new T.PlaneGeometry()),
    labels.get(key),
    x,
    y,
    z,
    w,
    h,
    1,
  )
  obj.rotation.y = angle
  obj.castShadow = false
  return obj
}
// Instance repeated parts of the architecture, preserving their world transforms.
export function batch(root) {
  root.updateMatrixWorld(true)
  const batches = new Map()
  root.traverse((o) => {
    if (o.isMesh && !o.material.transparent) {
      const key = o.geometry.uuid + o.material.uuid
      if (!batches.has(key)) batches.set(key, [])
      batches.get(key).push(o)
    }
  })
  for (const a of batches.values()) {
    if (a.length < 2) continue
    const m = new T.InstancedMesh(a[0].geometry, a[0].material, a.length)
    m.castShadow = m.receiveShadow = true
    a.forEach((o, i) => {
      m.setMatrixAt(i, o.matrixWorld)
      o.removeFromParent()
    })
    root.add(m)
  }
}
export function renderSetup() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  document.body.prepend(renderer.domElement)
  const camera = new T.PerspectiveCamera(57, 1, 0.06, 140)
  const resize = () => {
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 1 ? 74 : 57
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(1.6, devicePixelRatio, 1800 / innerWidth))
    renderer.setSize(innerWidth, innerHeight)
  }
  resize()
  addEventListener('resize', resize)
  return { camera, renderer }
}
export function light(scene) {
  scene.background = new T.Color('#74d8ff')
  scene.fog = new T.Fog('#b5e5ff', 30, 90)
  const hemi = new T.HemisphereLight(0xfffaff, 0xffe1d0, 1.83)
  scene.add(hemi)
  const sun = new T.DirectionalLight(0xfff2d9, 2.15)
  sun.position.set(-10, 22, 9)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 65 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.024
  sun.shadow.bias = -0.00035
  scene.add(sun)
  return hemi
}
export function blob(p, size) {
  const tex = cached('shadow', () => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const ctx = c.getContext('2d'),
      g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, '#16103388')
    g.addColorStop(1, '#16103300')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
    return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })
  })
  const o = mesh(
    p,
    cached('plane', () => new T.PlaneGeometry()),
    tex,
    0,
    0.047,
    0,
    size,
    size,
    1,
  )
  o.castShadow = false
  o.rotation.x = -Math.PI / 2
  return o
}

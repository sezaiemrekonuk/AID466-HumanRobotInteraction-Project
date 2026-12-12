// three.js world: room, table, object sets on a fixed arc around the robot, cue ring.
import * as THREE from 'three'
import { Robot } from '../robot/robot.ts'
import { SETS, type SetName } from '../study/config.ts'

const ROBOT = new THREE.Vector3(0, 0.7, -0.75)
const TABLE_Y = 0.75
const ARC_R = 0.85 // every object is the same distance from the robot

/** Fixed slot positions: 5 objects spread over ±50°, practice over ±15°. */
export function slots(n: number) {
  const span = n === 5 ? 50 : 15
  return Array.from({ length: n }, (_, i) => {
    const a = THREE.MathUtils.degToRad(n === 1 ? 0 : -span + (2 * span * i) / (n - 1))
    return new THREE.Vector3(ROBOT.x + ARC_R * Math.sin(a), TABLE_Y, ROBOT.z + ARC_R * Math.cos(a))
  })
}

const m = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.2, ...extra })
const mesh = (g: THREE.BufferGeometry, mt: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, mt)
  o.position.set(x, y, z)
  return o
}
const cyl = (r: number, h: number, mt: THREE.Material, y = h / 2) => mesh(new THREE.CylinderGeometry(r, r, h, 32), mt, 0, y)

/** Each builder returns a group standing on y = 0, roughly 0.15 m tall. */
const BUILD: Record<string, () => THREE.Object3D[]> = {
  gear() {
    const g = new THREE.Group()
    const o = m(0xe8902a)
    g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 32), o))
    for (let i = 0; i < 12; i++) {
      const t = mesh(new THREE.BoxGeometry(0.022, 0.03, 0.03), o)
      const a = (i / 12) * Math.PI * 2
      t.position.set(Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07)
      t.rotation.y = -a
      g.add(t)
    }
    g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.04, 16), m(0x555555)))
    g.rotation.x = Math.PI / 2
    g.position.y = 0.085
    return [g, cyl(0.01, 0.02, m(0x555555))]
  },
  pulley() {
    const blue = m(0x2f6fdf)
    const wheel = mesh(new THREE.TorusGeometry(0.045, 0.014, 12, 32), blue, 0, 0.15)
    const rope = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.11, 8), m(0xd9c79e), 0.058, 0.095)
    const load = mesh(new THREE.BoxGeometry(0.045, 0.04, 0.045), m(0x444444), 0.058, 0.02)
    const post = mesh(new THREE.BoxGeometry(0.02, 0.2, 0.02), m(0x777777), -0.03, 0.1, -0.03)
    return [wheel, rope, load, post]
  },
  spring() {
    const pts = Array.from({ length: 200 }, (_, i) => {
      const a = (i / 199) * Math.PI * 2 * 6
      return new THREE.Vector3(Math.cos(a) * 0.04, 0.01 + (i / 199) * 0.15, Math.sin(a) * 0.04)
    })
    return [mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.006, 8), m(0x6cc24a, { metalness: 0.6 }))]
  },
  lever() {
    const bar = mesh(new THREE.BoxGeometry(0.28, 0.018, 0.04), m(0xd4a017), 0, 0.075)
    bar.rotation.z = 0.28
    const fulcrum = mesh(new THREE.ConeGeometry(0.04, 0.07, 3), m(0x7a4b2a), -0.04, 0.035)
    const weight = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), m(0x444444), 0.1, 0.13)
    weight.rotation.z = 0.28
    return [bar, fulcrum, weight]
  },
  valve() {
    const pipe = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12, 24), m(0x9aa3ab, { metalness: 0.7 }), 0, 0.06)
    const wheel = mesh(new THREE.TorusGeometry(0.05, 0.01, 10, 32), m(0xd62828), 0, 0.14)
    const spokes = [0, Math.PI / 2].map(r => {
      const s = mesh(new THREE.BoxGeometry(0.1, 0.008, 0.008), m(0xd62828), 0, 0.14)
      s.rotation.z = r
      return s
    })
    return [pipe, wheel, ...spokes]
  },
  battery() {
    return [
      cyl(0.035, 0.12, m(0x2b9348)),
      cyl(0.0355, 0.03, m(0xb08d57, { metalness: 0.7 }), 0.115),
      cyl(0.012, 0.015, m(0xcccccc, { metalness: 0.8 }), 0.137),
    ]
  },
  magnet() {
    const u = mesh(new THREE.TorusGeometry(0.05, 0.018, 12, 24, Math.PI), m(0xc1121f), 0, 0.07)
    const tips = [-0.05, 0.05].map(x => mesh(new THREE.BoxGeometry(0.036, 0.035, 0.036), m(0xcfd4da, { metalness: 0.8 }), x, 0.055))
    return [u, ...tips]
  },
  lens() {
    const glass = mesh(
      new THREE.SphereGeometry(0.05, 32, 16),
      m(0xa8dadc, { transparent: true, opacity: 0.55, metalness: 0 }),
      0,
      0.12,
    )
    glass.scale.z = 0.25
    const rim = mesh(new THREE.TorusGeometry(0.05, 0.007, 10, 40), m(0x1d3557), 0, 0.12)
    const handle = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 12), m(0x1d3557), 0, 0.04)
    return [glass, rim, handle]
  },
  bulb() {
    return [
      mesh(new THREE.SphereGeometry(0.045, 32, 16), m(0xffe066, { emissive: 0xffd000, emissiveIntensity: 0.35 }), 0, 0.09),
      cyl(0.02, 0.045, m(0x8d99ae, { metalness: 0.8 })),
    ]
  },
  compass() {
    const body = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 40), m(0xc9a227, { metalness: 0.6 }), 0, 0.09)
    body.rotation.x = Math.PI / 2
    const face = mesh(new THREE.CircleGeometry(0.052, 40), m(0xf8f9fa), 0, 0.09, 0.0105)
    const needle = mesh(new THREE.ConeGeometry(0.01, 0.08, 4), m(0xd62828), 0, 0.11, 0.013)
    const stand = mesh(new THREE.BoxGeometry(0.06, 0.03, 0.03), m(0x7a4b2a), 0, 0.015)
    return [body, face, needle, stand]
  },
  cube: () => [mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), m(0x7b2cbf), 0, 0.045)],
  ball: () => [mesh(new THREE.SphereGeometry(0.05, 32, 16), m(0xff5d8f), 0, 0.05)],
}

export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(devicePixelRatio)
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xdfe6ec)
  const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 20)
  camera.position.set(0, 1.45, 1.55)
  camera.lookAt(0, 1.0, -0.4)

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6))
  const sun = new THREE.DirectionalLight(0xffffff, 1.8)
  sun.position.set(1, 3, 2)
  scene.add(sun)

  const floor = mesh(new THREE.PlaneGeometry(10, 10), m(0xb9c2cb))
  floor.rotation.x = -Math.PI / 2
  const wall = mesh(new THREE.PlaneGeometry(10, 4), m(0xeef1f4), 0, 2, -2)
  const wood = m(0xa47551, { metalness: 0 })
  const table = mesh(new THREE.BoxGeometry(1.9, 0.05, 0.85), wood, 0, TABLE_Y - 0.025, -0.25)
  scene.add(floor, wall, table)
  for (const [x, z] of [[-0.9, 0.12], [0.9, 0.12], [-0.9, -0.62], [0.9, -0.62]])
    scene.add(mesh(new THREE.BoxGeometry(0.05, TABLE_Y, 0.05), wood, x, TABLE_Y / 2, z))

  const robot = new Robot(ROBOT)
  scene.add(robot.root)

  const ring = mesh(new THREE.RingGeometry(0.09, 0.11, 48), new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true }))
  ring.rotation.x = -Math.PI / 2
  ring.visible = false
  scene.add(ring)

  const objects = new THREE.Group()
  scene.add(objects)
  let names: readonly string[] = []

  function setObjects(set: SetName | null) {
    clearCue()
    objects.clear()
    names = set ? SETS[set] : []
    const pos = slots(names.length)
    names.forEach((n, i) => {
      const g = new THREE.Group()
      g.add(...BUILD[n]())
      g.position.copy(pos[i])
      g.rotation.y = Math.atan2(camera.position.x - pos[i].x, camera.position.z - pos[i].z)
      g.userData.index = i
      objects.add(g)
    })
  }

  /** World point on the object to look/point at (its centre, ~8 cm above the table). */
  const targetPoint = (i: number) => objects.children[i].position.clone().setY(TABLE_Y + 0.08)

  /** Highlight object i with a ring for ms (ms <= 0 keeps it visible until clearCue or next cue). */
  let cueTimer: ReturnType<typeof setTimeout> | null = null
  function clearCue() {
    if (cueTimer) clearTimeout(cueTimer)
    cueTimer = null
    ring.visible = false
  }
  function cue(i: number, ms: number) {
    if (cueTimer) clearTimeout(cueTimer)
    cueTimer = null
    if (!objects.children[i]) return
    ring.position.copy(objects.children[i].position).setY(TABLE_Y + 0.002)
    ring.visible = true
    if (ms > 0) cueTimer = setTimeout(() => { ring.visible = false; cueTimer = null }, ms)
  }

  /** Object index under a screen point (CSS px), or the nearest object centre within maxPx; else null. */
  const ray = new THREE.Raycaster()
  function pick(x: number, y: number, maxPx = 90): number | null {
    const w = canvas.clientWidth, h = canvas.clientHeight
    ray.setFromCamera(new THREE.Vector2((x / w) * 2 - 1, -(y / h) * 2 + 1), camera)
    const hit = ray.intersectObjects(objects.children, true)[0]
    if (hit) {
      let o: THREE.Object3D | null = hit.object
      while (o && o.userData.index === undefined) o = o.parent
      if (o) return o.userData.index
    }
    let best: number | null = null, bestD = maxPx
    objects.children.forEach((o, i) => {
      const p = targetPoint(i).project(camera)
      const d = Math.hypot(((p.x + 1) / 2) * w - x, ((1 - p.y) / 2) * h - y)
      if (d < bestD) (best = i), (bestD = d)
    })
    return best
  }

  /** Screen position (CSS px) of object i's centre, for the pointing cursor. */
  function screenOf(i: number): [number, number] | null {
    if (!objects.children[i]) return null
    const p = targetPoint(i).project(camera)
    return [((p.x + 1) / 2) * canvas.clientWidth, ((1 - p.y) / 2) * canvas.clientHeight]
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Narrow windows (portrait, split screen) widen the view so the outer objects stay visible; landscape screens keep 45°.
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(22.5)) * Math.max(1, 1.3 / camera.aspect)))
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()
  renderer.setAnimationLoop(now => {
    robot.update(now)
    renderer.render(scene, camera)
  })

  return { robot, setObjects, targetPoint, cue, clearCue, pick, screenOf, names: () => names }
}
export type World = ReturnType<typeof createScene>

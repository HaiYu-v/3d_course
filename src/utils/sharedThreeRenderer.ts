import * as THREE from 'three'

export interface ThreeCardRegistration {
  id: string
  canvas: HTMLCanvasElement
  code: string
  getTiltX?: () => number
  getShowAxes?: () => boolean
  onError?: (msg: string) => void
}

interface ActiveThreeEntry {
  id: string
  canvas: HTMLCanvasElement
  ctx2d: CanvasRenderingContext2D | null
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  axesHelper: THREE.Group
  updateFn: ((t: number, dt: number) => void) | null
  getTiltX?: () => number
  getShowAxes?: () => boolean
  lastTiltX: number
  lastShowAxes: boolean
  elapsed: number
}

const entries = new Map<string, ActiveThreeEntry>()
let sharedRenderer: THREE.WebGLRenderer | null = null
let rafId = 0
let lastTick = 0

/** 与 CSS .viewport-3d 的 perspective: 1450px 保持一致（1 Three.js unit = 125 CSS px，保证模型稳收在卡片框内） */
const CSS_PERSPECTIVE_PX = 1450
const PX_PER_UNIT = 125
const CAM_DIST_UNITS = CSS_PERSPECTIVE_PX / PX_PER_UNIT // 11.6 units
const CANVAS_HEIGHT_RATIO = 1.12

function getRenderer(): THREE.WebGLRenderer {
  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
    sharedRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    sharedRenderer.setClearColor(0x000000, 0)
    sharedRenderer.outputColorSpace = THREE.SRGBColorSpace
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping
    sharedRenderer.toneMappingExposure = 1.12
  }
  return sharedRenderer
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) {
      mesh.geometry.dispose()
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial
        std.map?.dispose()
        std.normalMap?.dispose()
        std.roughnessMap?.dispose()
        std.metalnessMap?.dispose()
        std.emissiveMap?.dispose()
        m.dispose()
      }
    }
  })
}

function isNearViewport(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return false
  const pad = 160
  return (
    rect.right >= -pad &&
    rect.left <= window.innerWidth + pad &&
    rect.bottom >= -pad &&
    rect.top <= window.innerHeight + pad
  )
}

function renderOneEntry(entry: ActiveThreeEntry, dt: number) {
  if (!entry.ctx2d) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cssW = Math.max(120, Math.round(entry.canvas.clientWidth || 480))
  const cssH = Math.max(80, Math.round(entry.canvas.clientHeight || 340))
  const pxW = Math.round(cssW * dpr)
  const pxH = Math.round(cssH * dpr)

  if (entry.canvas.width !== pxW || entry.canvas.height !== pxH) {
    entry.canvas.width = pxW
    entry.canvas.height = pxH
  }

  const renderer = getRenderer()
  renderer.setPixelRatio(1)
  renderer.setSize(pxW, pxH, false)

  // 严格以 XY 平面为 2D 画板平面（z = 0），+Z 轴为垂直画板向上长出的高度轴
  // 通过离轴投影（Off-Axis Frustum）将 Three.js 灭点 100% 锁死在工作台视口中心，
  // 使左/右列及任意 pan/tiltX 下，Three.js 的 XY 平面四条边与 CSS 虚线框完全平行重合
  if (!entry.camera.userData?.customCamera) {
    const tiltDeg = entry.getTiltX ? entry.getTiltX() : 28
    const tiltRad = (tiltDeg * Math.PI) / 180
    const rect = entry.canvas.getBoundingClientRect()
    const scale = Math.max(0.15, rect.width / cssW)
    const localPersp = CSS_PERSPECTIVE_PX / scale
    const camDist = localPersp / PX_PER_UNIT

    // 卡片中心（虚线底座中心在 canvas 上距底边 targetBottomRatio）的屏幕坐标
    const targetBottomRatio = (0.5 * Math.cos(tiltRad)) / CANVAS_HEIGHT_RATIO
    const originScreenX = rect.left + rect.width * 0.5
    const originScreenY = rect.top + rect.height * (1 - targetBottomRatio)

    // 相对工作台视口正中心的局部像素偏移
    const localDx = (originScreenX - window.innerWidth / 2) / scale
    const localDy = (originScreenY - window.innerHeight / 2) / scale
    const vx = -localDx / PX_PER_UNIT
    const vy = localDy / PX_PER_UNIT

    const fovRad = 2 * Math.atan(cssH / (2 * localPersp))
    entry.camera.fov = (fovRad * 180) / Math.PI
    entry.camera.aspect = cssW / cssH

    // 将屏幕正中心相机 (vx, vy, camDist) 绕 X 轴转到画板 XY+Z 局部坐标系，视线严格垂直于屏幕
    const cosT = Math.cos(tiltRad)
    const sinT = Math.sin(tiltRad)
    const camX = vx
    const camY = vy * cosT - camDist * sinT
    const camZ = vy * sinT + camDist * cosT
    entry.camera.position.set(camX, camY, camZ)
    entry.camera.up.set(0, cosT, sinT)
    entry.camera.lookAt(camX, camY + sinT, camZ - cosT)

    // 离轴投影补偿：将卡片原点 (0,0,0) 精准钉在画布的 (0.5, 1 - targetBottomRatio) 处
    const offsetX = localDx * dpr
    const offsetY = (localDy - (0.5 - targetBottomRatio) * cssH) * dpr
    entry.camera.setViewOffset(pxW, pxH, offsetX, offsetY, pxW, pxH)
    entry.lastTiltX = tiltDeg
  } else {
    entry.camera.aspect = cssW / cssH
    entry.camera.clearViewOffset()
    entry.camera.updateProjectionMatrix()
  }

  entry.axesHelper.visible = Boolean(entry.getShowAxes?.())
  entry.lastShowAxes = entry.axesHelper.visible

  entry.elapsed += dt
  if (entry.updateFn) {
    try {
      entry.updateFn(entry.elapsed, dt)
    } catch {
      /* ignore per-frame runtime error */
    }
  }

  renderer.render(entry.scene, entry.camera)
  entry.ctx2d.clearRect(0, 0, pxW, pxH)
  entry.ctx2d.drawImage(renderer.domElement, 0, 0, pxW, pxH)
}

function tick(now: number) {
  if (entries.size === 0) {
    rafId = 0
    return
  }
  if (!lastTick) lastTick = now
  const dtMs = now - lastTick
  const need30Fps = dtMs >= 33
  if (need30Fps) lastTick = now
  const dtSec = need30Fps ? Math.min(0.1, dtMs / 1000) : 0

  for (const entry of entries.values()) {
    if (!isNearViewport(entry.canvas)) continue
    const curTilt = entry.getTiltX ? entry.getTiltX() : 28
    const curAxes = Boolean(entry.getShowAxes?.())
    // 倾角或坐标轴开关变化时 60fps 零延迟立即重绘
    if (curTilt !== entry.lastTiltX || curAxes !== entry.lastShowAxes || need30Fps) {
      renderOneEntry(entry, need30Fps ? dtSec : 0)
    }
  }
  rafId = requestAnimationFrame(tick)
}

function ensureLoop() {
  if (!rafId && entries.size > 0) {
    lastTick = 0
    rafId = requestAnimationFrame(tick)
  }
}

export function registerThreeCard(reg: ThreeCardRegistration): () => void {
  unregisterThreeCard(reg.id)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(16, 16 / 9, 0.1, 100)
  camera.position.set(0, -CAM_DIST_UNITS * Math.sin(0.49), CAM_DIST_UNITS * Math.cos(0.49))
  camera.up.set(0, Math.cos(0.49), Math.sin(0.49))
  camera.lookAt(0, 0, 0)

  // 适配 XY 平面 + Z 轴朝上的三点摄影棚灯光
  const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85)
  hemi.position.set(0, 0, 10)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35)
  keyLight.position.set(5, -4, 10)
  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55)
  fillLight.position.set(-6, 5, 6)
  scene.add(hemi, keyLight, fillLight)

  // Three.js 局部 XYZ 坐标轴（长度 1.2 units = 150px，与 CSS 3D 轴 1:1 等长：红+X、绿+Y、蓝+Z）
  const axesHelper = new THREE.Group()
  const axisLen = 1.2
  const makeAxis = (dir: [number, number, number], color: number) => {
    const geom = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(dir[0] * axisLen, dir[1] * axisLen, dir[2] * axisLen),
    ])
    const mat = new THREE.LineBasicMaterial({ color, depthTest: false })
    const line = new THREE.Line(geom, mat)
    line.renderOrder = 999
    return line
  }
  axesHelper.add(
    makeAxis([1, 0, 0], 0xef4444),
    makeAxis([0, 1, 0], 0x22c55e),
    makeAxis([0, 0, 1], 0x3b82f6),
  )
  axesHelper.visible = Boolean(reg.getShowAxes?.())
  scene.add(axesHelper)

  let updateFn: ((t: number, dt: number) => void) | null = null
  try {
    const cleaned = reg.code
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .trim()
    const factory = new Function('THREE', 'scene', 'camera', 'width', 'height', cleaned) as (
      three: typeof THREE,
      sc: THREE.Scene,
      cam: THREE.PerspectiveCamera,
      w: number,
      h: number,
    ) => unknown
    const ret = factory(
      THREE,
      scene,
      camera,
      reg.canvas.clientWidth || 480,
      reg.canvas.clientHeight || 340,
    )
    if (typeof ret === 'function') {
      updateFn = ret as (t: number, dt: number) => void
    }
    reg.onError?.('')
  } catch (err) {
    reg.onError?.(err instanceof Error ? err.message : String(err))
  }

  const entry: ActiveThreeEntry = {
    id: reg.id,
    canvas: reg.canvas,
    ctx2d: reg.canvas.getContext('2d'),
    scene,
    camera,
    axesHelper,
    updateFn,
    getTiltX: reg.getTiltX,
    getShowAxes: reg.getShowAxes,
    lastTiltX: -1,
    lastShowAxes: false,
    elapsed: 0,
  }
  entries.set(reg.id, entry)
  renderOneEntry(entry, 0)
  ensureLoop()

  return () => unregisterThreeCard(reg.id)
}

export function unregisterThreeCard(id: string) {
  const prev = entries.get(id)
  if (!prev) return
  disposeScene(prev.scene)
  entries.delete(id)
  if (entries.size === 0 && rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
}

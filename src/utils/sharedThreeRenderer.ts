import * as THREE from 'three'

export interface ThreeCardRegistration {
  id: string
  canvas: HTMLCanvasElement
  anchorEl?: HTMLElement | null
  code: string
  getTiltX?: () => number
  getScale?: () => number
  getShowAxes?: () => boolean
  onError?: (msg: string) => void
}

interface ActiveThreeEntry {
  id: string
  canvas: HTMLCanvasElement
  anchorEl?: HTMLElement | null
  ctx2d: CanvasRenderingContext2D | null
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  axesHelper: THREE.Group
  updateFn: ((t: number, dt: number) => void) | null
  getTiltX?: () => number
  getScale?: () => number
  getShowAxes?: () => boolean
  lastTransformSig: string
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
  const canvasRect = entry.canvas.getBoundingClientRect()
  const exactScale = entry.getScale ? entry.getScale() : canvasRect.width / cssW
  const scale = Math.max(0.15, exactScale || 1)
  const renderDpr = Math.min(2.5, dpr * Math.max(1, scale))
  const pxW = Math.round(cssW * renderDpr)
  const pxH = Math.round(cssH * renderDpr)

  if (entry.canvas.width !== pxW || entry.canvas.height !== pxH) {
    entry.canvas.width = pxW
    entry.canvas.height = pxH
  }

  const renderer = getRenderer()
  renderer.setPixelRatio(1)
  renderer.setSize(pxW, pxH, false)

  // 严格以 XY 平面为 2D 画板平面（z = 0），+Z 轴为垂直画板向上长出的高度轴
  // CSS scale(s) 仅缩放 XY 而不缩放 Z 深度，因此卡片局部坐标系下的等效透视距离恒为 CSS_PERSPECTIVE_PX (1450px)
  if (!entry.camera.userData?.customCamera) {
    const tiltDeg = entry.getTiltX ? entry.getTiltX() : 28
    const tiltRad = (tiltDeg * Math.PI) / 180
    const anchorRect = entry.anchorEl ? entry.anchorEl.getBoundingClientRect() : canvasRect
    const localPersp = CSS_PERSPECTIVE_PX
    const camDist = localPersp / PX_PER_UNIT

    // CSS XYZ 坐标轴的真实屏幕原点（虚线底座正中心）
    const originScreenX = anchorRect.left + anchorRect.width * 0.5
    const originScreenY = anchorRect.top + anchorRect.height * 0.5

    // 原点在 canvas 内的精确比例位置（避免任何 cos(tilt) 近似误差）
    const originRatioX = canvasRect.width > 0 ? (originScreenX - canvasRect.left) / canvasRect.width : 0.5
    const originRatioY = canvasRect.height > 0 ? (originScreenY - canvasRect.top) / canvasRect.height : 0.5

    // 相对工作台视口正中心的局部像素偏移
    const localDx = (originScreenX - window.innerWidth / 2) / scale
    const localDy = (originScreenY - window.innerHeight / 2) / scale
    const vx = -localDx / PX_PER_UNIT
    const vy = localDy / PX_PER_UNIT

    const fovRad = 2 * Math.atan(cssH / (2 * localPersp))
    entry.camera.fov = (fovRad * 180) / Math.PI
    entry.camera.aspect = cssW / cssH

    const cosT = Math.cos(tiltRad)
    const sinT = Math.sin(tiltRad)
    const camX = vx
    const camY = vy * cosT - camDist * sinT
    const camZ = vy * sinT + camDist * cosT
    entry.camera.position.set(camX, camY, camZ)
    entry.camera.up.set(0, cosT, sinT)
    entry.camera.lookAt(camX, camY + sinT, camZ - cosT)

    // 离轴投影补偿：将 Three.js 原点 (0,0,0) 精准钉在画布 (originRatioX, originRatioY) 处
    const offsetX = (localDx - (originRatioX - 0.5) * cssW) * renderDpr
    const offsetY = (localDy - (originRatioY - 0.5) * cssH) * renderDpr
    entry.camera.setViewOffset(pxW, pxH, offsetX, offsetY, pxW, pxH)
  } else {
    entry.camera.aspect = cssW / cssH
    entry.camera.clearViewOffset()
    entry.camera.updateProjectionMatrix()
  }

  entry.axesHelper.visible = Boolean(entry.getShowAxes?.())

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

function buildTransformSignature(entry: ActiveThreeEntry): string {
  const r = (entry.anchorEl || entry.canvas).getBoundingClientRect()
  const tilt = entry.getTiltX ? entry.getTiltX() : 28
  const sc = entry.getScale ? entry.getScale() : 1
  const ax = entry.getShowAxes?.() ? 1 : 0
  return `${tilt.toFixed(2)}|${sc.toFixed(4)}|${ax}|${Math.round(r.left * 2)}|${Math.round(r.top * 2)}|${Math.round(r.width * 2)}|${Math.round(r.height * 2)}`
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
    const sig = buildTransformSignature(entry)
    // 倾角、缩放、平移或坐标轴开关任一变化时，立刻 60fps 零延迟同帧重绘
    if (sig !== entry.lastTransformSig || need30Fps) {
      entry.lastTransformSig = sig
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
    anchorEl: reg.anchorEl,
    ctx2d: reg.canvas.getContext('2d'),
    scene,
    camera,
    axesHelper,
    updateFn,
    getTiltX: reg.getTiltX,
    getScale: reg.getScale,
    getShowAxes: reg.getShowAxes,
    lastTransformSig: '',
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

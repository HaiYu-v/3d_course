import * as THREE from 'three'

export interface ThreeCardRegistration {
  id: string
  canvas: HTMLCanvasElement
  code: string
  getTiltX?: () => number
  onError?: (msg: string) => void
}

interface ActiveThreeEntry {
  id: string
  canvas: HTMLCanvasElement
  ctx2d: CanvasRenderingContext2D | null
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  updateFn: ((t: number, dt: number) => void) | null
  getTiltX?: () => number
  lastTiltX: number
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
  // 相机焦距与 CSS perspective(1450px) 数学全等，随画板倾角 tiltX 精确绕 X 轴俯仰
  if (!entry.camera.userData?.customCamera) {
    const tiltDeg = entry.getTiltX ? entry.getTiltX() : 28
    const tiltRad = (tiltDeg * Math.PI) / 180
    const fovRad = 2 * Math.atan(cssH / (2 * CSS_PERSPECTIVE_PX))
    entry.camera.fov = (fovRad * 180) / Math.PI
    entry.camera.aspect = cssW / cssH
    entry.camera.position.set(
      0,
      -CAM_DIST_UNITS * Math.sin(tiltRad),
      CAM_DIST_UNITS * Math.cos(tiltRad),
    )
    entry.camera.up.set(0, Math.cos(tiltRad), Math.sin(tiltRad))
    entry.camera.lookAt(0, 0, 0)

    // 画布高度为虚线底座的 1.12 倍，将 XY 原点 (0,0,0) 精确对齐到虚线底座投影中心
    const targetBottomRatio = (0.5 * Math.cos(tiltRad)) / CANVAS_HEIGHT_RATIO
    const offsetY = -(0.5 - targetBottomRatio) * pxH
    entry.camera.setViewOffset(pxW, pxH, 0, offsetY, pxW, pxH)
    entry.lastTiltX = tiltDeg
  } else {
    entry.camera.aspect = cssW / cssH
    entry.camera.clearViewOffset()
    entry.camera.updateProjectionMatrix()
  }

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
    // 倾角变化时 60fps 零延迟立即重绘，彻底消除滚轮切倾角时的虚影
    if (curTilt !== entry.lastTiltX || need30Fps) {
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
    updateFn,
    getTiltX: reg.getTiltX,
    lastTiltX: -1,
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

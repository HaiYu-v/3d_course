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
  baseCamPos: THREE.Vector3
  baseCamLookAt: THREE.Vector3
  updateFn: ((t: number, dt: number) => void) | null
  getTiltX?: () => number
  elapsed: number
}

const entries = new Map<string, ActiveThreeEntry>()
let sharedRenderer: THREE.WebGLRenderer | null = null
let rafId = 0
let lastTick = 0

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
  const cssH = Math.max(80, Math.round(entry.canvas.clientHeight || 270))
  const pxW = Math.round(cssW * dpr)
  const pxH = Math.round(cssH * dpr)

  if (entry.canvas.width !== pxW || entry.canvas.height !== pxH) {
    entry.canvas.width = pxW
    entry.canvas.height = pxH
  }

  const renderer = getRenderer()
  renderer.setPixelRatio(1)
  renderer.setSize(pxW, pxH, false)

  entry.camera.aspect = cssW / cssH
  entry.camera.updateProjectionMatrix()

  // 相机真实俯视角精确等于 90° - tiltX，并通过离轴投影 setViewOffset 将 Three.js 地面原点 (0,0,0) 像素级对齐到 CSS 虚线框中心
  if (!entry.camera.userData?.customCamera && entry.getTiltX) {
    const tiltDeg = entry.getTiltX()
    const tiltRad = (tiltDeg * Math.PI) / 180
    const radius = entry.baseCamPos.length() || 7.0
    const azim = Math.atan2(entry.baseCamPos.x, entry.baseCamPos.z)
    const elevDeg = Math.max(20, Math.min(89.8, 90 - tiltDeg))
    const elev = (elevDeg * Math.PI) / 180
    const horiz = Math.cos(elev) * radius
    entry.camera.position.set(
      Math.sin(azim) * horiz,
      Math.sin(elev) * radius,
      Math.cos(azim) * horiz,
    )
    entry.camera.lookAt(0, 0, 0)

    // 画布高度是虚线框的 1.25 倍，虚线框中心距底边为 0.5 * cos(tiltX) / 1.25
    const targetBottomRatio = (0.5 * Math.cos(tiltRad)) / 1.25
    const offsetY = -(0.5 - targetBottomRatio) * pxH
    entry.camera.setViewOffset(pxW, pxH, 0, offsetY, pxW, pxH)
  } else {
    entry.camera.clearViewOffset()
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
  if (dtMs >= 33) {
    lastTick = now
    const dtSec = Math.min(0.1, dtMs / 1000)
    for (const entry of entries.values()) {
      if (isNearViewport(entry.canvas)) {
        renderOneEntry(entry, dtSec)
      }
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
  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100)
  camera.position.set(0, 6.6, 3.5)
  camera.lookAt(0, 0, 0)

  // 预置三点摄影棚灯光，让 AI 无需重复配置基础照明
  const hemi = new THREE.HemisphereLight(0xf8fafc, 0x334155, 0.9)
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35)
  keyLight.position.set(5, 8, 6)
  const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.55)
  fillLight.position.set(-6, 4, -4)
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
      reg.canvas.clientHeight || 270,
    )
    if (typeof ret === 'function') {
      updateFn = ret as (t: number, dt: number) => void
    }
    reg.onError?.('')
  } catch (err) {
    reg.onError?.(err instanceof Error ? err.message : String(err))
  }

  const baseCamPos = camera.position.clone()
  const baseCamLookAt = new THREE.Vector3(0, 0, 0)
  const entry: ActiveThreeEntry = {
    id: reg.id,
    canvas: reg.canvas,
    ctx2d: reg.canvas.getContext('2d'),
    scene,
    camera,
    baseCamPos,
    baseCamLookAt,
    updateFn,
    getTiltX: reg.getTiltX,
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

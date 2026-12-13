import * as THREE from 'three'

export interface ThreeCardRegistration {
  id: string
  cellId?: string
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
  cellId: string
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
let lastAnimTick = 0
let lastLiveTiltX = 28
let lastLiveTiltY = 0
let lastLiveScale = 1
/** 导演时间轴中已显式编排了「卡片动效」的卡片时间表；凡在此表内的卡片严格按编排定帧，不再自由自增播放 */
let controlledCardTimes: Record<string, number> = {}

/** 与 CSS .viewport-3d 的 perspective: 1450px 保持一致；单位比例按卡片宽度自适应（卡片宽 = 5.4 units） */
const CSS_PERSPECTIVE_PX = 1450
const CARD_WIDTH_UNITS = 5.4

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

function renderOneEntry(
  entry: ActiveThreeEntry,
  dt: number,
  liveTiltX?: number,
  liveTiltY?: number,
  liveScale?: number,
) {
  if (!entry.ctx2d) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cssW = Math.max(120, Math.round(entry.canvas.clientWidth || 480))
  const cssH = Math.max(80, Math.round(entry.canvas.clientHeight || 340))
  const canvasRect = entry.canvas.getBoundingClientRect()
  const exactScale =
    liveScale ?? (entry.getScale ? entry.getScale() : canvasRect.width / cssW)
  const scale = Math.max(0.02, exactScale || 1)
  const renderDpr = Math.min(2, dpr * Math.max(1, scale))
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
  // 同时同步实时倾角（含呼吸与鼠标视差 finalRx / finalRy），0 帧延迟跟随工作台节奏
  if (!entry.camera.userData?.customCamera) {
    const tiltXDeg = liveTiltX ?? (entry.getTiltX ? entry.getTiltX() : 28)
    const tiltYDeg = liveTiltY ?? 0
    const tiltXRad = (tiltXDeg * Math.PI) / 180
    const tiltYRad = (tiltYDeg * Math.PI) / 180
    const anchorRect = entry.anchorEl ? entry.anchorEl.getBoundingClientRect() : canvasRect
    const anchorCssW = entry.anchorEl?.clientWidth || cssW / 2
    // 分别计算底座虚线框与 3D 画布在屏幕上的真实像素倍率，
    // 让 3D 底座宽度在屏幕上 100% 恒等于 anchorRect.width（随倾角自然透视缩放，绝不反着缩）
    const anchorScreenScale = anchorRect.width > 0 ? anchorRect.width / anchorCssW : scale
    const canvasScreenScale = canvasRect.width > 0 ? canvasRect.width / cssW : anchorScreenScale
    const depthBoost = Math.max(0.5, canvasScreenScale / Math.max(0.02, anchorScreenScale))
    const pxPerUnit = Math.max(40, anchorCssW / CARD_WIDTH_UNITS) / depthBoost
    // 画板采用 scale3d(s, s, s) 真 3D 等比缩放后，屏幕焦距 CSS_PERSPECTIVE_PX 在画布局部坐标系中为 P / canvasScreenScale
    const localPersp = CSS_PERSPECTIVE_PX / Math.max(0.02, canvasScreenScale)
    const camDist = localPersp / pxPerUnit

    const originScreenX = anchorRect.left + anchorRect.width * 0.5
    const originScreenY = anchorRect.top + anchorRect.height * 0.5
    const originRatioX = canvasRect.width > 0 ? (originScreenX - canvasRect.left) / canvasRect.width : 0.5
    const originRatioY = canvasRect.height > 0 ? (originScreenY - canvasRect.top) / canvasRect.height : 0.5

    const localDx = (originScreenX - window.innerWidth / 2) / canvasScreenScale
    const localDy = (originScreenY - window.innerHeight / 2) / canvasScreenScale
    const vx = -localDx / pxPerUnit
    const vy = localDy / pxPerUnit

    const fovRad = 2 * Math.atan(cssH / (2 * localPersp))
    entry.camera.fov = (fovRad * 180) / Math.PI
    entry.camera.aspect = cssW / cssH
    // 动态适配 near / far 裁剪面：低缩放（如 10%）时 camDist 可达数百，避免掉出远裁剪面导致 3D 消失，同时保持高深度精度
    entry.camera.near = Math.max(0.1, camDist * 0.05)
    entry.camera.far = Math.max(500, camDist * 5)

    // 逆向应用 CSS rotateX(tiltX) rotateY(tiltY) 得到相机在画板 XY+Z 局部坐标系下的精确姿态
    // 右手系中 +tiltXRad 将相机置于 -Y/+Z 处，使沿 +Z 生长的 3D 物体朝画面上方立体伸出
    const invQ = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(tiltXRad, -tiltYRad, 0, 'YXZ'),
    )
    const camPos = new THREE.Vector3(vx, vy, camDist).applyQuaternion(invQ)
    const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(invQ)
    const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(invQ)

    entry.camera.position.copy(camPos)
    entry.camera.up.copy(camUp)
    entry.camera.lookAt(camPos.clone().add(camForward))

    const offsetX = (localDx - (originRatioX - 0.5) * cssW) * renderDpr
    const offsetY = (localDy - (originRatioY - 0.5) * cssH) * renderDpr
    entry.camera.setViewOffset(pxW, pxH, offsetX, offsetY, pxW, pxH)
  } else {
    entry.camera.aspect = cssW / cssH
    entry.camera.clearViewOffset()
    entry.camera.updateProjectionMatrix()
  }

  entry.axesHelper.visible = Boolean(entry.getShowAxes?.())

  if (dt >= 0) {
    entry.elapsed += dt
  }
  if (entry.updateFn) {
    try {
      entry.updateFn(entry.elapsed, Math.max(0, dt))
    } catch {
      /* ignore per-frame runtime error */
    }
  }

  renderer.render(entry.scene, entry.camera)
  entry.ctx2d.clearRect(0, 0, pxW, pxH)
  entry.ctx2d.drawImage(renderer.domElement, 0, 0, pxW, pxH)
}

function buildTransformSignature(
  entry: ActiveThreeEntry,
  liveTiltX: number,
  liveTiltY: number,
  liveScale: number,
): string {
  const r = (entry.anchorEl || entry.canvas).getBoundingClientRect()
  const ax = entry.getShowAxes?.() ? 1 : 0
  return `${liveTiltX.toFixed(3)}|${liveTiltY.toFixed(3)}|${liveScale.toFixed(4)}|${ax}|${Math.round(r.left * 2)}|${Math.round(r.top * 2)}|${Math.round(r.width * 2)}|${Math.round(r.height * 2)}`
}

function ensureEntryCellId(entry: ActiveThreeEntry): string {
  if (!entry.cellId) {
    entry.cellId =
      (entry.anchorEl?.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
      (entry.canvas.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
      ''
  }
  return entry.cellId
}

/** 由工作台主循环 updateAmbientCamera 在同一帧同步驱动，实现鼠标视差/呼吸/倾角/缩放 0 帧延迟 */
export function renderAllThreeCardsFrame(
  now: number,
  liveTiltX: number,
  liveTiltY: number,
  liveScale: number,
) {
  lastLiveTiltX = liveTiltX
  lastLiveTiltY = liveTiltY
  lastLiveScale = liveScale
  if (entries.size === 0) return

  if (!lastAnimTick) lastAnimTick = now
  const dtMs = now - lastAnimTick
  const needAnimTick = dtMs >= 33
  if (needAnimTick) lastAnimTick = now
  const dtSec = needAnimTick ? Math.min(0.1, dtMs / 1000) : 0

  for (const entry of entries.values()) {
    if (!isNearViewport(entry.canvas)) continue
    const cid = ensureEntryCellId(entry)
    const isControlled = Boolean(
      cid && Object.prototype.hasOwnProperty.call(controlledCardTimes, cid),
    )
    const sig = buildTransformSignature(entry, liveTiltX, liveTiltY, liveScale)
    if (isControlled) {
      const targetSec = Math.max(0, controlledCardTimes[cid]!)
      if (sig !== entry.lastTransformSig || Math.abs(entry.elapsed - targetSec) > 0.0005) {
        entry.elapsed = targetSec
        entry.lastTransformSig = sig
        renderOneEntry(entry, -1, liveTiltX, liveTiltY, liveScale)
      }
    } else if (sig !== entry.lastTransformSig || needAnimTick) {
      entry.lastTransformSig = sig
      renderOneEntry(entry, needAnimTick ? dtSec : 0, liveTiltX, liveTiltY, liveScale)
    }
  }
}

/** 导演时间轴确定性定帧：直接按指定时间 timeSec（或单卡独立编排时间 cardTimes[cellId]）同步渲染全部可见 3D 卡 */
export function seekAllThreeCardsFrame(
  timeSec: number,
  liveTiltX: number,
  liveTiltY: number,
  liveScale: number,
  cardTimes?: Record<string, number>,
) {
  lastLiveTiltX = liveTiltX
  lastLiveTiltY = liveTiltY
  lastLiveScale = liveScale
  controlledCardTimes = cardTimes ? { ...cardTimes } : {}
  if (entries.size === 0) return

  for (const entry of entries.values()) {
    if (!isNearViewport(entry.canvas)) continue
    const cid = ensureEntryCellId(entry)
    const hasOverride = Boolean(
      cardTimes && cid && typeof cardTimes[cid] === 'number',
    )
    const overrideSec = hasOverride ? cardTimes![cid]! : timeSec
    entry.elapsed = Math.max(0, overrideSec)
    entry.lastTransformSig = buildTransformSignature(entry, liveTiltX, liveTiltY, liveScale)
    renderOneEntry(entry, -1, liveTiltX, liveTiltY, liveScale)
  }
}

export function registerThreeCard(reg: ThreeCardRegistration): () => void {
  unregisterThreeCard(reg.id)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(16, 16 / 9, 0.1, 5000)
  camera.position.set(0, -14.5 * Math.sin(0.49), 14.5 * Math.cos(0.49))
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

  const resolvedCellId =
    reg.cellId ||
    (reg.anchorEl?.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
    (reg.canvas.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
    ''

  const entry: ActiveThreeEntry = {
    id: reg.id,
    cellId: resolvedCellId,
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
  renderOneEntry(entry, 0, lastLiveTiltX, lastLiveTiltY, lastLiveScale)

  return () => unregisterThreeCard(reg.id)
}

export function unregisterThreeCard(id: string) {
  const prev = entries.get(id)
  if (!prev) return
  disposeScene(prev.scene)
  entries.delete(id)
}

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
/** 单卡独立子动效通道时间表：controlledCardAnimTimes[cellId][levelOrLabel] = localSec */
let controlledCardAnimTimes: Record<string, Record<string, number>> = {}

/**
 * 自动将 return (t, dt) => { ... // @anim ... } 内部各个 @anim 标注块的时间变量隔离，
 * 使同一张 3D 卡片里的不同子动效能够完全独立启动、独立变速、互不干扰。
 */
function instrumentThreeAnimBlocks(code: string): string {
  const retRegex = /return\s*\(\s*([a-zA-Z_$][\w$]*)(\s*,\s*[a-zA-Z_$][\w$]*)?\s*\)\s*=>\s*\{/g
  let lastMatch: RegExpExecArray | null = null
  let m: RegExpExecArray | null
  while ((m = retRegex.exec(code)) !== null) {
    lastMatch = m
  }
  if (!lastMatch) return code

  const tVar = lastMatch[1]!
  const dtParam = lastMatch[2] || ''
  const bodyStart = lastMatch.index + lastMatch[0].length
  const closeIdx = code.lastIndexOf('}')
  if (closeIdx <= bodyStart) return code

  const body = code.slice(bodyStart, closeIdx)
  const lines = body.split(/\r?\n/)
  const animLineRegex = /^\s*\/\/\s*@anim\s+(?:(\d+(?:\.\d+){0,2})\s+)?(.+?)(?:\s*\[[^\]]+\])?\s*$/i

  const sections: Array<{ level: string; label: string; lines: string[] }> = []
  const preamble: string[] = []
  let current: { level: string; label: string; lines: string[] } | null = null

  for (const line of lines) {
    const am = line.match(animLineRegex)
    if (am && am[2]) {
      current = { level: am[1] || String(sections.length + 1), label: am[2].trim(), lines: [] }
      sections.push(current)
    } else if (current) {
      current.lines.push(line)
    } else {
      preamble.push(line)
    }
  }

  // 没有 @anim 块在 return(t) 内部则不改写
  if (sections.length === 0) return code

  const allKeys = sections.map((s) => ({ level: s.level, label: s.label }))
  const preambleText = preamble.join('\n')
  const rewrittenBlocks = sections.map((sec) => {
    return [
      '  {',
      `    const ${tVar} = __getAnimTime(${JSON.stringify(sec.level)}, ${JSON.stringify(sec.label)}, __globalT, ${JSON.stringify(allKeys)});`,
      preambleText,
      ...sec.lines,
      '  }',
    ].join('\n')
  })

  return (
    code.slice(0, lastMatch.index) +
    `return (__globalT${dtParam}) => {\n` +
    rewrittenBlocks.join('\n') +
    '\n}' +
    code.slice(closeIdx + 1)
  )
}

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

const _tmpQuat = new THREE.Quaternion()
const _tmpEuler = new THREE.Euler()
const _tmpCamPos = new THREE.Vector3()
const _tmpCamForward = new THREE.Vector3()
const _tmpCamUp = new THREE.Vector3()
const _tmpLookAt = new THREE.Vector3()

function isRectNearViewport(rect: DOMRect): boolean {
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
  cachedCanvasRect?: DOMRect,
  cachedAnchorRect?: DOMRect,
  previewFast = false,
) {
  if (!entry.ctx2d) return
  const dpr = Math.min(window.devicePixelRatio || 1, previewFast ? 1.5 : 2)
  const cssW = Math.max(120, Math.round(entry.canvas.clientWidth || 480))
  const cssH = Math.max(80, Math.round(entry.canvas.clientHeight || 340))
  const canvasRect = cachedCanvasRect ?? entry.canvas.getBoundingClientRect()
  const exactScale =
    liveScale ?? (entry.getScale ? entry.getScale() : canvasRect.width / cssW)
  const scale = Math.max(0.02, exactScale || 1)
  const maxDpr = previewFast ? 1.5 : 2
  const renderDpr = Math.min(maxDpr, dpr * Math.max(1, previewFast ? Math.min(scale, 1.25) : scale))
  const pxW = Math.round(cssW * renderDpr)
  const pxH = Math.round(cssH * renderDpr)

  if (entry.canvas.width !== pxW || entry.canvas.height !== pxH) {
    entry.canvas.width = pxW
    entry.canvas.height = pxH
  }

  const renderer = getRenderer()
  if (renderer.domElement.width !== pxW || renderer.domElement.height !== pxH) {
    renderer.setPixelRatio(1)
    renderer.setSize(pxW, pxH, false)
  }

  // 严格以 XY 平面为 2D 画板平面（z = 0），+Z 轴为垂直画板向上长出的高度轴
  // 同时同步实时倾角（含呼吸与鼠标视差 finalRx / finalRy），0 帧延迟跟随工作台节奏
  if (!entry.camera.userData?.customCamera) {
    const tiltXDeg = liveTiltX ?? (entry.getTiltX ? entry.getTiltX() : 28)
    const tiltYDeg = liveTiltY ?? 0
    const tiltXRad = (tiltXDeg * Math.PI) / 180
    const tiltYRad = (tiltYDeg * Math.PI) / 180
    const anchorRect =
      cachedAnchorRect ?? (entry.anchorEl ? entry.anchorEl.getBoundingClientRect() : canvasRect)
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
    _tmpEuler.set(tiltXRad, -tiltYRad, 0, 'YXZ')
    _tmpQuat.setFromEuler(_tmpEuler)
    _tmpCamPos.set(vx, vy, camDist).applyQuaternion(_tmpQuat)
    _tmpCamForward.set(0, 0, -1).applyQuaternion(_tmpQuat)
    _tmpCamUp.set(0, 1, 0).applyQuaternion(_tmpQuat)
    _tmpLookAt.copy(_tmpCamPos).add(_tmpCamForward)

    entry.camera.position.copy(_tmpCamPos)
    entry.camera.up.copy(_tmpCamUp)
    entry.camera.lookAt(_tmpLookAt)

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
  anchorRect: DOMRect,
): string {
  const ax = entry.getShowAxes?.() ? 1 : 0
  return `${liveTiltX.toFixed(3)}|${liveTiltY.toFixed(3)}|${liveScale.toFixed(4)}|${ax}|${Math.round(anchorRect.left * 2)}|${Math.round(anchorRect.top * 2)}|${Math.round(anchorRect.width * 2)}|${Math.round(anchorRect.height * 2)}`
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
    const canvasRect = entry.canvas.getBoundingClientRect()
    if (!isRectNearViewport(canvasRect)) continue
    const anchorRect = entry.anchorEl ? entry.anchorEl.getBoundingClientRect() : canvasRect
    const cid = ensureEntryCellId(entry)
    const isControlled = Boolean(
      cid &&
        (Object.prototype.hasOwnProperty.call(controlledCardTimes, cid) ||
          Object.prototype.hasOwnProperty.call(controlledCardAnimTimes, cid)),
    )
    const sig = buildTransformSignature(entry, liveTiltX, liveTiltY, liveScale, anchorRect)
    if (isControlled) {
      const targetSec = Math.max(0, controlledCardTimes[cid] ?? 0)
      const animSig = JSON.stringify(controlledCardAnimTimes[cid] || {})
      const fullSig = `${sig}|${animSig}`
      if (fullSig !== entry.lastTransformSig || Math.abs(entry.elapsed - targetSec) > 0.0005) {
        entry.elapsed = targetSec
        entry.lastTransformSig = fullSig
        renderOneEntry(entry, -1, liveTiltX, liveTiltY, liveScale, canvasRect, anchorRect, false)
      }
    } else if (sig !== entry.lastTransformSig || needAnimTick) {
      entry.lastTransformSig = sig
      renderOneEntry(entry, needAnimTick ? dtSec : 0, liveTiltX, liveTiltY, liveScale, canvasRect, anchorRect, false)
    }
  }
}

/** 导演时间轴确定性定帧：直接按指定时间 timeSec（或单卡独立编排时间 cardTimes / cardAnimTimes）同步渲染全部可见 3D 卡 */
export function seekAllThreeCardsFrame(
  timeSec: number,
  liveTiltX: number,
  liveTiltY: number,
  liveScale: number,
  cardTimes?: Record<string, number>,
  cardAnimTimes?: Record<string, Record<string, number>>,
  previewFast = false,
) {
  lastLiveTiltX = liveTiltX
  lastLiveTiltY = liveTiltY
  lastLiveScale = liveScale
  controlledCardTimes = cardTimes ? { ...cardTimes } : {}
  controlledCardAnimTimes = cardAnimTimes ? { ...cardAnimTimes } : {}
  if (entries.size === 0) return

  for (const entry of entries.values()) {
    const canvasRect = entry.canvas.getBoundingClientRect()
    if (!isRectNearViewport(canvasRect)) continue
    const anchorRect = entry.anchorEl ? entry.anchorEl.getBoundingClientRect() : canvasRect
    const cid = ensureEntryCellId(entry)
    const hasOverride = Boolean(
      cardTimes && cid && typeof cardTimes[cid] === 'number',
    )
    const targetSec = Math.max(0, hasOverride ? cardTimes![cid]! : timeSec)
    const animSig = cid && cardAnimTimes?.[cid] ? JSON.stringify(cardAnimTimes[cid]) : ''
    const fullSig = `${buildTransformSignature(entry, liveTiltX, liveTiltY, liveScale, anchorRect)}|${animSig}|${previewFast ? 1 : 0}`
    // 变换与时间均未变化时跳过 WebGL 渲染，避免静止/定格卡片空耗 GPU
    if (fullSig === entry.lastTransformSig && Math.abs(entry.elapsed - targetSec) <= 0.0005) {
      continue
    }
    entry.elapsed = targetSec
    entry.lastTransformSig = fullSig
    renderOneEntry(entry, -1, liveTiltX, liveTiltY, liveScale, canvasRect, anchorRect, previewFast)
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

  const resolvedCellId =
    reg.cellId ||
    (reg.anchorEl?.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
    (reg.canvas.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
    ''

  // 为当前 3D 卡片生成独立的 @anim 通道时间查询器
  const getAnimTimeForThisCard = (
    level: string,
    label: string,
    globalT: number,
    allBlocks?: Array<{ level: string; label: string }>,
  ): number => {
    const cid =
      resolvedCellId ||
      (reg.anchorEl?.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
      (reg.canvas.closest('[data-cell-id]') as HTMLElement | null)?.dataset.cellId ||
      ''
    const channels = cid ? controlledCardAnimTimes[cid] : undefined
    // 未编排该卡时：所有子动效自由跟随全局时间播放
    if (!channels) return globalT
    // 编排了整卡 '*' 时：所有子动效跟随整卡变速时间
    if (typeof channels['*'] === 'number') return channels['*']
    // 精确命中当前子动效通道
    if (typeof channels[level] === 'number') return channels[level]
    if (typeof channels[label] === 'number') return channels[label]

    // 兼容模糊匹配：如果用户拖了旧标注（如"轨道环与光点入场"），匹配包含公共关键词的动画块（如"轨道环旋转与上下浮动"）
    const channelEntries = Object.entries(channels)
    for (const [k, v] of channelEntries) {
      if (k.length >= 2 && (label.includes(k.slice(0, 2)) || k.includes(label.slice(0, 2)))) {
        return v
      }
    }

    // 只要该卡已编排了本函数内的任意子动效，未命中的其他子动效严格冻结为 0
    if (allBlocks && allBlocks.some((b) => typeof channels[b.level] === 'number' || typeof channels[b.label] === 'number')) {
      return 0
    }
    return 0
  }

  let updateFn: ((t: number, dt: number) => void) | null = null
  try {
    const cleaned = reg.code
      .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
      .trim()
    const instrumented = instrumentThreeAnimBlocks(cleaned)
    let factory: (
      three: typeof THREE,
      sc: THREE.Scene,
      cam: THREE.PerspectiveCamera,
      w: number,
      h: number,
      getAnimTime: (level: string, label: string, globalT: number) => number,
    ) => unknown
    try {
      factory = new Function(
        'THREE',
        'scene',
        'camera',
        'width',
        'height',
        '__getAnimTime',
        instrumented,
      ) as typeof factory
    } catch {
      // 若特殊语法导致自动隔离编译失败，安全回退至原始代码
      factory = new Function(
        'THREE',
        'scene',
        'camera',
        'width',
        'height',
        '__getAnimTime',
        cleaned,
      ) as typeof factory
    }
    const ret = factory(
      THREE,
      scene,
      camera,
      reg.canvas.clientWidth || 480,
      reg.canvas.clientHeight || 340,
      getAnimTimeForThisCard,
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

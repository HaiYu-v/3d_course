export interface HeapObject {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  gen: 'eden' | 'survivor' | 'old'
  age: number
}

export function createHeapObjects(count = 42): HeapObject[] {
  return Array.from({ length: count }, (_, i) => {
    const gen: HeapObject['gen'] = i < 22 ? 'eden' : i < 32 ? 'survivor' : 'old'
    return {
      x: gen === 'eden' ? 80 + Math.random() * 340 : gen === 'survivor' ? 490 + Math.random() * 210 : 770 + Math.random() * 410,
      y: 160 + Math.random() * 410,
      vx: (Math.random() - 0.5) * 0.9,
      vy: (Math.random() - 0.5) * 0.9,
      r: gen === 'old' ? 9 + Math.random() * 6 : 6 + Math.random() * 5,
      gen,
      age: gen === 'old' ? 15 : Math.floor(Math.random() * 6)
    }
  })
}

export function stepHeapObjects(objects: HeapObject[]) {
  objects.forEach((o) => {
    o.x += o.vx
    o.y += o.vy
    const bounds =
      o.gen === 'eden'
        ? [72, 428]
        : o.gen === 'survivor'
          ? [476, 714]
          : [762, 1208]
    if (o.x < bounds[0] || o.x > bounds[1]) o.vx *= -1
    if (o.y < 152 || o.y > 578) o.vy *= -1
  })
}

/** 动效 01：JVM 堆内存分代与 G1 GC 扫描实录 */
export function drawJvmHeapFrame(
  canvas: HTMLCanvasElement,
  t: number,
  objects: HeapObject[]
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#0b0e11'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = 'rgba(255,255,255,0.035)'
  ctx.lineWidth = 1
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }

  const zones = [
    { x: 56, y: 92, w: 388, h: 506, title: 'EDEN · 新生代分配区', color: '#38bdf8', sub: 'TLAB Fast Alloc' },
    { x: 462, y: 92, w: 270, h: 506, title: 'SURVIVOR S0/S1', color: '#f59e0b', sub: 'Age 1 → 15' },
    { x: 750, y: 92, w: 474, h: 506, title: 'OLD GEN · 老年代 (G1 Regions)', color: '#10b981', sub: 'Mixed GC / Humongous' }
  ]

  zones.forEach((z) => {
    ctx.fillStyle = 'rgba(255,255,255,0.025)'
    ctx.strokeStyle = `${z.color}66`
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.roundRect(z.x, z.y, z.w, z.h, 18)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = z.color
    ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText(z.title, z.x + 20, z.y + 34)
    ctx.fillStyle = 'rgba(255,255,255,0.45)'
    ctx.font = '600 15px ui-monospace, SFMono-Regular, Menlo, monospace'
    ctx.fillText(z.sub, z.x + 20, z.y + 56)
  })

  const flowPhase = (t * 0.7) % 1
  const arrowX1 = 434 + flowPhase * 36
  const arrowX2 = 722 + flowPhase * 36
  ;[arrowX1, arrowX2].forEach((ax) => {
    ctx.beginPath()
    ctx.arc(ax, 355, 6, 0, Math.PI * 2)
    ctx.fillStyle = '#34d399'
    ctx.shadowColor = '#10b981'
    ctx.shadowBlur = 14
    ctx.fill()
    ctx.shadowBlur = 0
  })

  const scanX = 56 + ((t * 170) % 1168)
  const beam = ctx.createLinearGradient(scanX - 50, 0, scanX + 10, 0)
  beam.addColorStop(0, 'rgba(16,185,129,0)')
  beam.addColorStop(1, 'rgba(16,185,129,0.22)')
  ctx.fillStyle = beam
  ctx.fillRect(scanX - 50, 92, 60, 506)
  ctx.strokeStyle = 'rgba(52,211,153,0.75)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(scanX + 10, 92)
  ctx.lineTo(scanX + 10, 598)
  ctx.stroke()

  objects.forEach((o) => {
    const c = o.gen === 'eden' ? '#38bdf8' : o.gen === 'survivor' ? '#fbbf24' : '#34d399'
    ctx.beginPath()
    ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2)
    ctx.fillStyle = c
    ctx.shadowColor = c
    ctx.shadowBlur = Math.abs(o.x - scanX) < 35 ? 20 : 6
    ctx.fill()
    ctx.shadowBlur = 0
  })
}

/** 动效 02：ConcurrentHashMap 16 桶并发 CAS 头插 + 细粒度桶锁实录 */
export function drawChmBucketsFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#090d10'
  ctx.fillRect(0, 0, w, h)

  // 顶部标题与并发线程标签
  ctx.fillStyle = '#34d399'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('ConcurrentHashMap (JDK 8+) · Node<K,V>[] table[16]', 56, 66)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = '700 16px ui-monospace, monospace'
  ctx.fillText('Empty Bucket → CAS(tabAt)  |  Hash Collision → synchronized(f)', 56, 94)

  // 顶部 4 个并发写入线程节点
  const writers = [
    { name: 'Thread-1', color: '#38bdf8', target: Math.floor(t * 1.1) % 16 },
    { name: 'Thread-2', color: '#34d399', target: (Math.floor(t * 1.4) + 5) % 16 },
    { name: 'Thread-3', color: '#fbbf24', target: (Math.floor(t * 0.9) + 10) % 16 },
    { name: 'Thread-4', color: '#a78bfa', target: (Math.floor(t * 1.25) + 13) % 16 }
  ]

  const bucketStartX = 56
  const bucketGap = 74
  const bucketY = 276

  writers.forEach((wr, idx) => {
    const wx = 140 + idx * 320
    const wy = 142
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.strokeStyle = wr.color
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.roundRect(wx - 78, wy - 24, 156, 48, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = wr.color
    ctx.font = '800 18px ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`${wr.name} · put()`, wx, wy + 6)

    // 指向目标桶的并发路径曲线
    const tx = bucketStartX + wr.target * bucketGap + 29
    ctx.beginPath()
    ctx.moveTo(wx, wy + 24)
    ctx.bezierCurveTo(wx, wy + 80, tx, bucketY - 70, tx, bucketY - 8)
    ctx.strokeStyle = `${wr.color}aa`
    ctx.lineWidth = 2.4
    ctx.stroke()

    // 流动数据包
    const p = (t * 1.6 + idx * 0.25) % 1
    const px = wx + (tx - wx) * p
    const py = wy + 24 + (bucketY - 8 - (wy + 24)) * p
    ctx.beginPath()
    ctx.arc(px, py, 6, 0, Math.PI * 2)
    ctx.fillStyle = wr.color
    ctx.shadowColor = wr.color
    ctx.shadowBlur = 14
    ctx.fill()
    ctx.shadowBlur = 0
  })
  ctx.textAlign = 'left'

  // 16 个 Hash 桶槽位 + 下挂链表/树节点
  const baseLens = [2, 0, 3, 1, 0, 4, 1, 2, 0, 3, 2, 0, 1, 4, 0, 2]
  for (let i = 0; i < 16; i++) {
    const bx = bucketStartX + i * bucketGap
    const activeWriter = writers.find((wr) => wr.target === i)
    const isLocked = Boolean(activeWriter) && baseLens[i] > 0
    const isCas = Boolean(activeWriter) && baseLens[i] === 0

    ctx.fillStyle = isLocked
      ? 'rgba(251,191,36,0.22)'
      : isCas
        ? 'rgba(16,185,129,0.26)'
        : 'rgba(255,255,255,0.04)'
    ctx.strokeStyle = isLocked
      ? '#fbbf24'
      : isCas
        ? '#34d399'
        : 'rgba(255,255,255,0.18)'
    ctx.lineWidth = activeWriter ? 2.6 : 1.5
    ctx.beginPath()
    ctx.roundRect(bx, bucketY, 58, 56, 10)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = activeWriter ? '#ffffff' : 'rgba(255,255,255,0.65)'
    ctx.font = '800 17px ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`[${i}]`, bx + 29, bucketY + 26)
    ctx.font = '700 12px ui-monospace, monospace'
    ctx.fillStyle = isLocked ? '#fbbf24' : isCas ? '#34d399' : 'rgba(255,255,255,0.35)'
    ctx.fillText(isLocked ? 'SYNC' : isCas ? 'CAS' : 'IDLE', bx + 29, bucketY + 46)

    // 桶下挂载的链表/红黑树节点
    const chainLen = baseLens[i]
    for (let n = 0; n < chainLen; n++) {
      const ny = bucketY + 84 + n * 58
      ctx.strokeStyle = 'rgba(255,255,255,0.2)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(bx + 29, ny - 28)
      ctx.lineTo(bx + 29, ny)
      ctx.stroke()

      const isTree = chainLen >= 4
      ctx.fillStyle = isTree ? 'rgba(239,68,68,0.2)' : 'rgba(56,189,248,0.14)'
      ctx.strokeStyle = isTree ? '#f87171' : '#38bdf8'
      ctx.lineWidth = 1.8
      ctx.beginPath()
      ctx.roundRect(bx + 6, ny, 46, 34, 8)
      ctx.fill()
      ctx.stroke()

      ctx.fillStyle = '#e2e8f0'
      ctx.font = '700 12px ui-monospace, monospace'
      ctx.fillText(isTree ? `T${n + 1}` : `N${n + 1}`, bx + 29, ny + 21)
    }
  }
  ctx.textAlign = 'left'
}

/** 动效 03：LRU / Caffeine W-TinyLFU 热键缓存命中与淘汰实录 */
export function drawLruCacheFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#090d0c'
  ctx.fillRect(0, 0, w, h)

  // 标题与命中率统计
  ctx.fillStyle = '#34d399'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('LRU / Caffeine W-TinyLFU · Hot-Key Eviction Pipeline', 56, 66)

  const hitRate = (98.4 + Math.sin(t * 0.8) * 0.5).toFixed(1)
  ctx.fillStyle = 'rgba(16,185,129,0.16)'
  ctx.strokeStyle = 'rgba(52,211,153,0.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(960, 34, 264, 52, 12)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#6ee7b7'
  ctx.font = '800 20px ui-monospace, monospace'
  ctx.fillText(`HIT RATE: ${hitRate}%`, 986, 67)

  // 双向链表缓存槽位（MRU Head -> LRU Tail）
  const keys = ['user:1024', 'sku:8891', 'cfg:pay', 'auth:jwt', 'ord:5502', 'feed:hot', 'old:0091']
  const shift = Math.floor(t * 0.9) % keys.length

  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.font = '700 16px ui-monospace, monospace'
  ctx.fillText('← MRU HEAD (热数据高频命中)', 56, 152)
  ctx.fillText('LRU TAIL (冷数据优先淘汰) →', 944, 152)

  for (let i = 0; i < 7; i++) {
    const x = 56 + i * 168
    const y = 178
    const keyLabel = keys[(i + shift) % keys.length]
    const isHot = i < 2
    const isEvict = i === 6

    ctx.fillStyle = isHot
      ? 'rgba(16,185,129,0.22)'
      : isEvict
        ? 'rgba(239,68,68,0.18)'
        : 'rgba(255,255,255,0.05)'
    ctx.strokeStyle = isHot ? '#34d399' : isEvict ? '#f87171' : 'rgba(255,255,255,0.2)'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.roundRect(x, y, 144, 120, 14)
    ctx.fill()
    ctx.stroke()

    // 双向指针箭头
    if (i < 6) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x + 144, y + 52)
      ctx.lineTo(x + 168, y + 52)
      ctx.moveTo(x + 168, y + 68)
      ctx.lineTo(x + 144, y + 68)
      ctx.stroke()
    }

    ctx.fillStyle = isHot ? '#6ee7b7' : isEvict ? '#fca5a5' : '#e2e8f0'
    ctx.font = '800 18px ui-monospace, monospace'
    ctx.fillText(keyLabel, x + 16, y + 46)

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '700 14px ui-monospace, monospace'
    ctx.fillText(isHot ? 'FREQ: HIGH' : isEvict ? 'EVICTING...' : `TTL: ${320 - i * 40}s`, x + 16, y + 76)

    // 热度进度条
    ctx.fillStyle = 'rgba(255,255,255,0.1)'
    ctx.fillRect(x + 16, y + 92, 112, 10)
    ctx.fillStyle = isHot ? '#10b981' : isEvict ? '#ef4444' : '#38bdf8'
    ctx.fillRect(x + 16, y + 92, Math.max(12, 112 * (1 - i * 0.13)), 10)
  }

  // 下半区：HashMap O(1) 索引直达 + Frequency Sketch 频次柱状波
  ctx.fillStyle = 'rgba(255,255,255,0.03)'
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(56, 356, 1168, 250, 18)
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#38bdf8'
  ctx.font = '800 18px ui-monospace, monospace'
  ctx.fillText('O(1) HashIndex + Count-Min Sketch 频次实时分布', 84, 396)

  for (let b = 0; b < 24; b++) {
    const bx = 86 + b * 46
    const wave = 40 + Math.abs(Math.sin(t * 2.1 + b * 0.45)) * 130
    ctx.fillStyle = b < 6 ? '#10b981' : b > 18 ? '#f87171' : '#38bdf8'
    ctx.globalAlpha = 0.78
    ctx.beginPath()
    ctx.roundRect(bx, 580 - wave, 28, wave, 6)
    ctx.fill()
    ctx.globalAlpha = 1
  }
}

/** 动效 04：ThreadPoolExecutor 任务调度实录 */
export function drawThreadPoolFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#0c0f12'
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = 'rgba(56,189,248,0.55)'
  ctx.lineWidth = 2.5
  ctx.fillStyle = 'rgba(56,189,248,0.08)'
  ctx.beginPath()
  ctx.roundRect(56, 210, 220, 240, 18)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#38bdf8'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('execute(Task)', 78, 258)
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.font = '600 17px ui-monospace, monospace'
  ctx.fillText('QPS: 48,200/s', 78, 294)

  ctx.strokeStyle = 'rgba(245,158,11,0.6)'
  ctx.fillStyle = 'rgba(245,158,11,0.06)'
  ctx.beginPath()
  ctx.roundRect(360, 150, 350, 360, 18)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#fbbf24'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('ArrayBlockingQueue', 392, 196)

  for (let i = 0; i < 6; i++) {
    const active = ((Math.floor(t * 4) + i) % 6) < 4
    ctx.fillStyle = active ? 'rgba(251,191,36,0.34)' : 'rgba(255,255,255,0.05)'
    ctx.strokeStyle = active ? '#fbbf24' : 'rgba(255,255,255,0.14)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(392, 224 + i * 44, 286, 32, 8)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = active ? '#fef3c7' : 'rgba(255,255,255,0.35)'
    ctx.font = '700 16px ui-monospace, monospace'
    ctx.fillText(active ? `Task#${1040 + i} · QUEUED` : 'EMPTY SLOT', 410, 245 + i * 44)
  }

  ctx.strokeStyle = 'rgba(16,185,129,0.65)'
  ctx.fillStyle = 'rgba(16,185,129,0.06)'
  ctx.beginPath()
  ctx.roundRect(796, 110, 428, 440, 18)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#34d399'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('Worker Threads (Core + Max)', 824, 156)

  for (let i = 0; i < 4; i++) {
    const wy = 190 + i * 86
    const progress = (t * (0.65 + i * 0.17) + i * 0.25) % 1
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.strokeStyle = i < 3 ? 'rgba(16,185,129,0.55)' : 'rgba(249,115,22,0.6)'
    ctx.beginPath()
    ctx.roundRect(824, wy, 372, 66, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = i < 3 ? '#34d399' : '#fb923c'
    ctx.font = '700 18px ui-monospace, monospace'
    ctx.fillText(i < 3 ? `CoreWorker-${i + 1} · RUN` : 'BurstWorker-4 · PEAK', 842, wy + 28)

    ctx.fillStyle = 'rgba(255,255,255,0.1)'
    ctx.fillRect(842, wy + 40, 336, 10)
    ctx.fillStyle = i < 3 ? '#10b981' : '#f97316'
    ctx.fillRect(842, wy + 40, 336 * progress, 10)
  }

  for (let p = 0; p < 5; p++) {
    const phase = (t * 0.9 + p * 0.2) % 1
    const px = 276 + phase * 84
    const py = 330 + Math.sin(phase * Math.PI * 2 + p) * 24
    ctx.beginPath()
    ctx.arc(px, py, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#38bdf8'
    ctx.shadowColor = '#38bdf8'
    ctx.shadowBlur = 14
    ctx.fill()

    const px2 = 710 + phase * 86
    ctx.beginPath()
    ctx.arc(px2, 240 + (p % 4) * 80, 7, 0, Math.PI * 2)
    ctx.fillStyle = '#34d399'
    ctx.shadowColor = '#10b981'
    ctx.shadowBlur = 14
    ctx.fill()
    ctx.shadowBlur = 0
  }
}

/** 动效 05：JDK 21 虚拟线程 M:N 挂载调度场 */
export function drawVirtualThreadFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#090d0c'
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 30, w * 0.5, h * 0.42, w * 0.56)
  glow.addColorStop(0, 'rgba(16,185,129,0.24)')
  glow.addColorStop(1, 'rgba(9,13,12,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = '#6ee7b7'
  ctx.font = '800 22px ui-monospace, monospace'
  ctx.fillText('M:N VIRTUAL THREADS (100,000+ FIBERS)', 68, 76)

  const carriers = [220, 490, 760, 1030]
  carriers.forEach((cx, idx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.05)'
    ctx.strokeStyle = 'rgba(52,211,153,0.75)'
    ctx.lineWidth = 2.5
    ctx.beginPath()
    ctx.roundRect(cx - 104, 492, 208, 92, 16)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#ffffff'
    ctx.font = '800 19px ui-monospace, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(`Carrier OS-${idx + 1}`, cx, 532)
    ctx.fillStyle = '#34d399'
    ctx.font = '700 15px ui-monospace, monospace'
    ctx.fillText('ForkJoinPool · MOUNTED', cx, 560)
  })
  ctx.textAlign = 'left'

  for (let i = 0; i < 28; i++) {
    const col = i % 14
    const row = Math.floor(i / 14)
    const vx = 104 + col * 83 + Math.sin(t * 1.4 + i) * 6
    const vy = 152 + row * 94 + Math.cos(t * 1.7 + i * 0.7) * 8
    const targetCarrier = carriers[i % 4]
    const isMounted = Math.floor(t * 3 + i) % 7 === 0

    if (isMounted) {
      ctx.beginPath()
      ctx.moveTo(vx, vy + 14)
      ctx.bezierCurveTo(vx, 340, targetCarrier, 370, targetCarrier, 492)
      ctx.strokeStyle = 'rgba(52,211,153,0.72)'
      ctx.lineWidth = 2.4
      ctx.stroke()
    }

    ctx.beginPath()
    ctx.arc(vx, vy, isMounted ? 14 : 10, 0, Math.PI * 2)
    ctx.fillStyle = isMounted ? '#10b981' : 'rgba(52,211,153,0.22)'
    ctx.strokeStyle = isMounted ? '#a7f3d0' : 'rgba(52,211,153,0.55)'
    ctx.lineWidth = 2
    if (isMounted) {
      ctx.shadowColor = '#10b981'
      ctx.shadowBlur = 22
    }
    ctx.fill()
    ctx.stroke()
    ctx.shadowBlur = 0
  }
}

/** 动效 06：生产级高并发实时观测波形 */
export function drawPerfTelemetryFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#090d0c'
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 40, w * 0.5, h * 0.44, w * 0.58)
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.25)')
  glow.addColorStop(1, 'rgba(9, 13, 12, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  const kpis = [
    { label: 'THROUGHPUT (QPS)', value: '124,800', color: '#34d399' },
    { label: 'P99 LATENCY', value: '3.4 ms', color: '#38bdf8' },
    { label: 'ZGC MAX PAUSE', value: '0.42 ms', color: '#fbbf24' }
  ]
  kpis.forEach((k, idx) => {
    const x = 64 + idx * 392
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(x, 56, 368, 124, 16)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.font = '700 17px ui-monospace, monospace'
    ctx.fillText(k.label, x + 24, 96)
    ctx.fillStyle = k.color
    ctx.font = '900 42px ui-monospace, monospace'
    ctx.fillText(k.value, x + 24, 152)
  })

  for (let layer = 0; layer < 5; layer++) {
    ctx.beginPath()
    const baseY = 270 + layer * 64
    for (let x = 64; x <= w - 64; x += 14) {
      const nx = x / w
      const y =
        baseY +
        Math.sin(nx * Math.PI * 3.8 + t * (1.1 + layer * 0.16) + layer) * (24 + layer * 4) +
        Math.cos(nx * Math.PI * 7.2 - t * 0.8 + layer) * 10
      if (x === 64) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = `rgba(52, 211, 153, ${(0.22 + layer * 0.14).toFixed(2)})`
    ctx.lineWidth = 2.6 + layer * 0.5
    ctx.stroke()
  }
}

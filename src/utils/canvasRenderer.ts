export interface FoomParticle {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  alpha: number
}

export function createFoomParticles(count = 34): FoomParticle[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.8 + Math.random() * 3.2,
    vx: (Math.random() - 0.5) * 0.00055,
    vy: -0.00035 - Math.random() * 0.00075,
    alpha: 0.16 + Math.random() * 0.36
  }))
}

export function stepFoomParticles(particles: FoomParticle[]) {
  particles.forEach((p) => {
    p.x += p.vx
    p.y += p.vy
    if (p.y < 0) {
      p.y = 1
      p.x = Math.random()
    }
    if (p.x < 0) p.x = 1
    if (p.x > 1) p.x = 0
  })
}

export function drawFoomFrame(
  canvas: HTMLCanvasElement,
  t: number,
  particles: FoomParticle[]
) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720
  const cx = w * 0.5
  const cy = h * 0.45

  ctx.fillStyle = '#0f0f11'
  ctx.fillRect(0, 0, w, h)

  const bgGlow = ctx.createRadialGradient(cx, cy, 24, cx, cy, w * 0.6)
  bgGlow.addColorStop(0, 'rgba(154, 52, 18, 0.38)')
  bgGlow.addColorStop(0.45, 'rgba(69, 10, 10, 0.24)')
  bgGlow.addColorStop(1, 'rgba(14, 11, 11, 0)')
  ctx.fillStyle = bgGlow
  ctx.fillRect(0, 0, w, h)

  ctx.save()
  ctx.translate(cx, cy)
  for (let i = 0; i < 3; i++) {
    ctx.save()
    ctx.rotate(t * (0.14 + i * 0.06) * (i % 2 === 0 ? 1 : -1))
    ctx.beginPath()
    ctx.ellipse(0, 0, w * (0.28 + i * 0.09), h * (0.18 + i * 0.07), 0, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(234, 88, 12, ${0.12 - i * 0.025})`
    ctx.lineWidth = 2.6
    ctx.stroke()
    ctx.restore()
  }
  ctx.restore()

  particles.forEach((p) => {
    ctx.beginPath()
    ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(251, 146, 60, ${p.alpha})`
    ctx.fill()
  })

  const oOffset = w * 0.098
  const leftOx = cx - oOffset
  const rightOx = cx + oOffset
  const baseR = h * 0.148

  ;[leftOx, rightOx].forEach((ox, idx) => {
    for (let k = 0; k < 4; k++) {
      const phase = (t * 0.42 + k * 0.25 + idx * 0.12) % 1
      const r = baseR + phase * baseR * 2.15
      const alpha = (1 - phase) * 0.42

      ctx.beginPath()
      ctx.arc(ox, cy, r, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(249, 115, 22, ${alpha.toFixed(3)})`
      ctx.lineWidth = 3.2 - phase * 1.8
      ctx.stroke()
    }

    ctx.save()
    ctx.shadowColor = 'rgba(234, 88, 12, 0.9)'
    ctx.shadowBlur = 32

    ctx.beginPath()
    ctx.arc(ox, cy, baseR, 0, Math.PI * 2)
    ctx.strokeStyle = '#ff5e1a'
    ctx.lineWidth = 17
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(ox, cy, baseR, 0, Math.PI * 2)
    ctx.strokeStyle = '#ff9a5a'
    ctx.lineWidth = 5
    ctx.stroke()
    ctx.restore()
  })

  const breathe = Math.sin(t * 1.8) * 5
  ctx.save()
  ctx.font = `900 245px ${getComputedStyle(document.body).fontFamily}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(255, 255, 255, 0.45)'
  ctx.shadowBlur = 28
  ctx.fillText('F', cx - w * 0.255 - breathe, cy + 4)
  ctx.fillText('M', cx + w * 0.268 + breathe, cy + 4)
  ctx.restore()
}

export function drawWaveFrame(canvas: HTMLCanvasElement, t: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = 1280
  const h = 720

  ctx.fillStyle = '#090d0c'
  ctx.fillRect(0, 0, w, h)

  const glow = ctx.createRadialGradient(w * 0.5, h * 0.44, 40, w * 0.5, h * 0.44, w * 0.58)
  glow.addColorStop(0, 'rgba(16, 185, 129, 0.26)')
  glow.addColorStop(0.55, 'rgba(6, 78, 59, 0.14)')
  glow.addColorStop(1, 'rgba(9, 13, 12, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  for (let layer = 0; layer < 6; layer++) {
    ctx.beginPath()
    const baseY = h * (0.28 + layer * 0.085)
    for (let x = 0; x <= w; x += 16) {
      const nx = x / w
      const y =
        baseY +
        Math.sin(nx * Math.PI * 3.2 + t * (0.9 + layer * 0.14) + layer) * (34 + layer * 6) +
        Math.cos(nx * Math.PI * 6.0 - t * 0.7 + layer * 1.4) * 14
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = `rgba(52, 211, 153, ${(0.18 + layer * 0.11).toFixed(2)})`
    ctx.lineWidth = 2.4 + layer * 0.55
    ctx.stroke()
  }

  const pulseR = 108 + Math.sin(t * 2.1) * 14
  ctx.save()
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.44, pulseR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.72)'
  ctx.lineWidth = 4
  ctx.shadowColor = 'rgba(16, 185, 129, 0.85)'
  ctx.shadowBlur = 26
  ctx.stroke()
  ctx.restore()
}

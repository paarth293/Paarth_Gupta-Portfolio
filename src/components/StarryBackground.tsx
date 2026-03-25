'use client'

import { useEffect, useRef } from 'react'

// ─── Types ────────────────────────────────────────────────
interface Star {
  x: number; y: number
  r: number
  baseOpacity: number; opacity: number
  twinkleSpeed: number; twinkleOffset: number
  color: string
  cluster: number
}

interface Dust {
  x: number; y: number
  vx: number; vy: number
  r: number; opacity: number; maxOp: number
  life: number; maxLife: number
}

interface AuroraStreak {
  x: number; y: number
  width: number; height: number
  color: string
  opacity: number; maxOp: number
  life: number; maxLife: number
  angle: number
}

// ─── Warm star palette (no cyan) ─────────────────────────
const STAR_COLORS = [
  '#FFFFFF',   // pure white (most common)
  '#FFF8F0',   // warm white
  '#FFE8D6',   // very pale terracotta
  '#EDEDED',   // off-white
  '#FFD6B0',   // warm peach — for bright stars
  '#C8D8E8',   // cool blue-white — for contrast
  '#E07A5F',   // terracotta — rare accent
  '#FFB74D',   // orange — rarest accent
]

function pickStarColor(): string {
  const r = Math.random()
  if (r < 0.50) return STAR_COLORS[0]
  if (r < 0.70) return STAR_COLORS[1]
  if (r < 0.82) return STAR_COLORS[3]
  if (r < 0.89) return STAR_COLORS[5]  // cool blue-white
  if (r < 0.94) return STAR_COLORS[4]  // warm peach
  if (r < 0.97) return STAR_COLORS[2]  // pale terracotta
  if (r < 0.99) return STAR_COLORS[6]  // terracotta accent
  return STAR_COLORS[7]                 // orange — rarest
}

// ─── Aurora streak colors ─────────────────────────────────
const AURORA_COLORS = [
  'rgba(224,122,95,',    // terracotta
  'rgba(255,183,77,',    // soft orange
  'rgba(200,90,60,',     // deep terracotta
  'rgba(255,140,100,',   // salmon
  'rgba(108,158,191,',   // muted blue (contrast)
]

export default function StarryBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let raf: number
    let w = 0, h = 0

    const stars: Star[] = []
    const dustParticles: Dust[] = []
    const auroraStreaks: AuroraStreak[] = []

    // Constellation adjacency (pairs of star indices)
    const constellationLines: [number, number][] = []

    function resize() {
      w = canvas.width  = window.innerWidth
      h = canvas.height = window.innerHeight
    }

    // ── Build stars in loose spatial clusters ───────────────
    function buildStars() {
      stars.length = 0
      constellationLines.length = 0

      const totalStars = Math.floor((w * h) / 2200)

      // Define 4-6 cluster centers
      const numClusters = 4 + Math.floor(Math.random() * 3)
      const clusters = Array.from({ length: numClusters }, () => ({
        cx: Math.random() * w,
        cy: Math.random() * h * 0.8,
        radius: 120 + Math.random() * 200,
      }))

      for (let i = 0; i < totalStars; i++) {
        const inCluster = Math.random() < 0.35
        let x: number, y: number, clusterIdx = -1

        if (inCluster) {
          const cl = clusters[Math.floor(Math.random() * clusters.length)]
          clusterIdx = clusters.indexOf(cl)
          const angle = Math.random() * Math.PI * 2
          const dist = Math.random() * cl.radius
          x = cl.cx + Math.cos(angle) * dist
          y = cl.cy + Math.sin(angle) * dist
        } else {
          x = Math.random() * w
          y = Math.random() * h
        }

        const tier = Math.random()
        const r = tier < 0.62
          ? 0.25 + Math.random() * 0.4   // tiny
          : tier < 0.90
          ? 0.65 + Math.random() * 0.5   // medium
          : 1.3  + Math.random() * 1.0   // large / bright

        const base = inCluster
          ? 0.35 + Math.random() * 0.55
          : 0.12 + Math.random() * 0.55

        stars.push({
          x, y, r,
          baseOpacity: base,
          opacity: base,
          twinkleSpeed: 0.3 + Math.random() * 1.6,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: pickStarColor(),
          cluster: clusterIdx,
        })
      }

      // ── Build constellation lines within clusters ──────────
      // Connect stars that are close neighbours within the same cluster
      const clusterStars = stars.reduce<number[][]>((acc, _, i) => {
        const ci = stars[i].cluster
        if (ci >= 0) {
          if (!acc[ci]) acc[ci] = []
          acc[ci].push(i)
        }
        return acc
      }, [])

      for (const group of clusterStars) {
        if (!group || group.length < 2) continue
        // Build a minimal spanning-tree-like connection (nearest neighbour)
        const connected = new Set<number>([group[0]])
        const remaining = new Set<number>(group.slice(1))

        while (remaining.size > 0) {
          let bestDist = Infinity, bestFrom = -1, bestTo = -1
          for (const from of connected) {
            for (const to of remaining) {
              const dx = stars[from].x - stars[to].x
              const dy = stars[from].y - stars[to].y
              const d  = dx*dx + dy*dy
              if (d < bestDist) { bestDist = d; bestFrom = from; bestTo = to }
            }
          }
          if (bestDist < 120*120 && bestFrom >= 0) {
            constellationLines.push([bestFrom, bestTo])
          }
          connected.add(bestTo)
          remaining.delete(bestTo)
        }
      }
    }

    // ── Spawn floating micro-dust ────────────────────────────
    function spawnDust() {
      const maxDust = 40
      if (dustParticles.length >= maxDust) return
      dustParticles.push({
        x: Math.random() * w,
        y: h + 5,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.12 - Math.random() * 0.22,
        r: 0.5 + Math.random() * 1.2,
        opacity: 0,
        maxOp: 0.08 + Math.random() * 0.18,
        life: 0,
        maxLife: 300 + Math.random() * 400,
      })
    }

    // ── Spawn aurora streaks ─────────────────────────────────
    let nextAurora = 80 + Math.random() * 120
    function spawnAurora() {
      const color = AURORA_COLORS[Math.floor(Math.random() * AURORA_COLORS.length)]
      auroraStreaks.push({
        x: Math.random() * w * 0.9,
        y: Math.random() * h * 0.6,
        width: 80 + Math.random() * 200,
        height: 8 + Math.random() * 24,
        color,
        opacity: 0,
        maxOp: 0.04 + Math.random() * 0.07,
        life: 0,
        maxLife: 180 + Math.random() * 240,
        angle: (Math.random() - 0.5) * 0.3,
      })
    }

    resize()
    buildStars()

    const handleResize = () => { resize(); buildStars() }
    window.addEventListener('resize', handleResize)

    let t = 0
    let dustTimer = 0

    function draw() {
      raf = requestAnimationFrame(draw)
      t += 0.016

      ctx.clearRect(0, 0, w, h)

      // ── Constellation lines (faint, warm) ──────────────────
      for (const [ai, bi] of constellationLines) {
        const sa = stars[ai], sb = stars[bi]
        const avgOp = (sa.opacity + sb.opacity) * 0.5 * 0.18
        ctx.save()
        ctx.globalAlpha = Math.max(0, avgOp)
        ctx.strokeStyle = '#FFE8D6'
        ctx.lineWidth = 0.4
        ctx.setLineDash([2, 6])
        ctx.beginPath()
        ctx.moveTo(sa.x, sa.y)
        ctx.lineTo(sb.x, sb.y)
        ctx.stroke()
        ctx.restore()
      }

      // ── Stars with twinkling ───────────────────────────────
      for (const s of stars) {
        const wave = Math.sin(t * s.twinkleSpeed + s.twinkleOffset)
        s.opacity = Math.max(0, Math.min(1, s.baseOpacity + wave * s.baseOpacity * 0.5))

        ctx.save()
        ctx.globalAlpha = s.opacity

        if (s.r > 1.1) {
          // Larger stars: cross-spike effect + glow
          ctx.shadowColor = s.color
          ctx.shadowBlur  = s.r * 4
          ctx.fillStyle = s.color
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          ctx.fill()

          // Subtle cross spikes for bright stars
          if (s.r > 1.6) {
            ctx.globalAlpha = s.opacity * 0.35
            ctx.strokeStyle = s.color
            ctx.lineWidth = 0.5
            ctx.shadowBlur = s.r * 6
            const spike = s.r * 3.5
            ctx.beginPath()
            ctx.moveTo(s.x - spike, s.y)
            ctx.lineTo(s.x + spike, s.y)
            ctx.stroke()
            ctx.beginPath()
            ctx.moveTo(s.x, s.y - spike)
            ctx.lineTo(s.x, s.y + spike)
            ctx.stroke()
          }
        } else {
          ctx.fillStyle = s.color
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // ── Aurora / nebula streaks ────────────────────────────
      if (t > nextAurora) {
        spawnAurora()
        nextAurora = t + 12 + Math.random() * 18
      }

      for (let i = auroraStreaks.length - 1; i >= 0; i--) {
        const a = auroraStreaks[i]
        a.life++
        const progress = a.life / a.maxLife
        const fade = progress < 0.2
          ? progress / 0.2
          : progress > 0.7
          ? 1 - (progress - 0.7) / 0.3
          : 1

        ctx.save()
        ctx.globalAlpha = a.maxOp * fade
        ctx.translate(a.x + a.width / 2, a.y)
        ctx.rotate(a.angle)
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, a.width * 0.6)
        grad.addColorStop(0,   `${a.color}1.0)`)
        grad.addColorStop(0.4, `${a.color}0.4)`)
        grad.addColorStop(1,   `${a.color}0.0)`)
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.ellipse(0, 0, a.width * 0.6, a.height * 0.6, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        if (a.life >= a.maxLife) auroraStreaks.splice(i, 1)
      }

      // ── Micro dust particles ───────────────────────────────
      dustTimer++
      if (dustTimer % 8 === 0) spawnDust()

      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const d = dustParticles[i]
        d.x += d.vx; d.y += d.vy; d.life++

        const progress = d.life / d.maxLife
        d.opacity = progress < 0.15
          ? (progress / 0.15) * d.maxOp
          : progress > 0.75
          ? d.maxOp * (1 - (progress - 0.75) / 0.25)
          : d.maxOp

        ctx.save()
        ctx.globalAlpha = Math.max(0, d.opacity)
        ctx.fillStyle = '#FFE8D6'
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        if (d.life >= d.maxLife || d.y < -10) dustParticles.splice(i, 1)
      }
    }

    draw()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <>
      {/* Deep space base */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 90% 70% at 15% 8%,  rgba(30,10,5,0.92) 0%, transparent 65%),' +
            'radial-gradient(ellipse 70% 55% at 88% 88%, rgba(10,18,30,0.85) 0%, transparent 65%),' +
            'radial-gradient(ellipse 100% 100% at 50% 50%, #0F0F0F 0%, #0A0808 100%)',
        }}
      />

      {/* Warm nebula corner — top-left terracotta blush */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
          background:
            'radial-gradient(ellipse 50% 38% at -8% 3%,  rgba(224,122,95,0.07) 0%, transparent 70%),' +
            'radial-gradient(ellipse 40% 30% at 108% 98%, rgba(108,158,191,0.05) 0%, transparent 70%),' +
            'radial-gradient(ellipse 28% 22% at 102% 5%, rgba(255,183,77,0.04) 0%, transparent 60%),' +
            'radial-gradient(ellipse 32% 24% at -2% 96%, rgba(200,80,50,0.05) 0%, transparent 60%)',
        }}
      />

      {/* Subtle vignette overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 100% 100% at 50% 50%, transparent 55%, rgba(0,0,0,0.45) 100%)',
        }}
      />

      {/* Star + constellation + aurora canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
      />
    </>
  )
}

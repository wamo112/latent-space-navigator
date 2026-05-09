/**
 * Manifold.jsx
 * ------------
 * 3D point-cloud renderer using a raw HTML5 Canvas with a custom perspective
 * projection (no Three.js dependency — keeps the bundle lean).
 *
 * Responsibilities:
 *  - Render N background "star" points rotated by rotX / rotY
 *  - Render 4 glowing anchor stars with a pulse ring every 3 s
 *  - Render the draggable probe sphere with blended color + dashed anchor lines
 *  - Expose mouse/wheel interactions via callbacks to parent
 *  - Hover detection over anchor stars → tooltip
 */

import React, { useRef, useEffect, useCallback, useMemo } from 'react'
import { ANCHORS, computeWeights, mixAnchorColor } from '../constants/anchors'

// ─── Star generation ──────────────────────────────────────────────────────────
const NUM_STARS = 200

function generateStars() {
  const rng = (a, b) => a + Math.random() * (b - a)
  const stars = Array.from({ length: NUM_STARS }, () => ({
    x: rng(-14, 14), y: rng(-14, 14), z: rng(-14, 14),
    r: rng(1.2, 3.2),
    alpha: rng(0.2, 0.7),
    anchorIdx: null,
  }))
  // Place anchor stars at fixed positions
  ANCHORS.forEach((anchor, i) => {
    stars[i] = { x: anchor.pos[0], y: anchor.pos[1], z: anchor.pos[2], r: 5, alpha: 1, anchorIdx: i }
  })
  return stars
}

// ─── 3D → 2D perspective projection ─────────────────────────────────────────
function project(px, py, pz, rotX, rotY, W, H) {
  const cx = Math.cos(rotX), sx = Math.sin(rotX)
  const cy = Math.cos(rotY), sy = Math.sin(rotY)
  const y1 = py * cx - pz * sx
  const z1 = py * sx + pz * cx
  const x2 = px * cy + z1 * sy
  const z2 = -px * sy + z1 * cy
  const fov = Math.min(W, H) * 1.5
  const zd = z2 + 30
  return { x: W / 2 + x2 * (fov / zd), y: H / 2 - y1 * (fov / zd), depth: zd }
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Manifold({
  probe,
  onProbeChange,
  rotX,
  rotY,
  onRotationChange,
  onHoverAnchor,
}) {
  const canvasRef  = useRef(null)
  const wrapRef    = useRef(null)
  const starsRef   = useRef(generateStars())
  const rafRef     = useRef(null)
  const stateRef   = useRef({
    rotX, rotY,
    targetRotX: rotX, targetRotY: rotY,
    probe: { ...probe },
    isDragging: false, probeDrag: false,
    dragStart: null,
    probeScreen: { x: 0, y: 0 },
    lastPulse: 0,
    pulseTime: null,
  })

  // Sync external prop changes into ref
  useEffect(() => { stateRef.current.probe = { ...probe } }, [probe])
  useEffect(() => {
    stateRef.current.targetRotX = rotX
    stateRef.current.targetRotY = rotY
  }, [rotX, rotY])

  // ── Resize ──────────────────────────────────────────────────────────────────
  const resize = useCallback(() => {
    const canvas = canvasRef.current
    const wrap   = wrapRef.current
    if (!canvas || !wrap) return
    const W = wrap.clientWidth
    const H = wrap.clientHeight
    canvas.width  = W * devicePixelRatio
    canvas.height = H * devicePixelRatio
    const ctx = canvas.getContext('2d')
    ctx.scale(devicePixelRatio, devicePixelRatio)
  }, [])

  // ── Draw loop ───────────────────────────────────────────────────────────────
  const draw = useCallback((ts) => {
    const canvas = canvasRef.current
    const wrap   = wrapRef.current
    if (!canvas || !wrap) return
    const W = wrap.clientWidth
    const H = wrap.clientHeight
    const ctx = canvas.getContext('2d')
    const s   = stateRef.current

    ctx.clearRect(0, 0, W, H)

    // Smooth rotation interpolation
    s.rotX += (s.targetRotX - s.rotX) * 0.05
    s.rotY += (s.targetRotY - s.rotY) * 0.05

    // Trigger pulse every 3 s
    if (ts - s.lastPulse > 3000) { s.lastPulse = ts; s.pulseTime = ts }
    const pulseFrac = s.pulseTime ? Math.min(1, (ts - s.pulseTime) / 800) : 0

    // Project all stars
    const projected = starsRef.current.map(star => {
      const p = project(star.x, star.y, star.z, s.rotX, s.rotY, W, H)
      return { ...star, px: p.x, py: p.y, depth: p.depth }
    })
    projected.sort((a, b) => b.depth - a.depth)

    // ── Draw stars ──
    projected.forEach(star => {
      if (star.anchorIdx !== null) {
        const color = ANCHORS[star.anchorIdx].color
        // Pulse ring
        if (pulseFrac < 1) {
          ctx.beginPath()
          ctx.arc(star.px, star.py, star.r + pulseFrac * 20, 0, Math.PI * 2)
          ctx.fillStyle = color + Math.round((1 - pulseFrac) * 80).toString(16).padStart(2, '0')
          ctx.fill()
        }
        // Glow halo
        ctx.globalAlpha = 0.3
        ctx.beginPath()
        ctx.arc(star.px, star.py, star.r + 4, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()
        ctx.globalAlpha = 1
        // Core
        ctx.beginPath()
        ctx.arc(star.px, star.py, star.r, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()
      } else {
        const df = Math.max(0.2, Math.min(1, 40 / star.depth))
        ctx.beginPath()
        ctx.arc(star.px, star.py, star.r * df, 0, Math.PI * 2)
        ctx.fillStyle = '#64748b'
        ctx.globalAlpha = star.alpha * df
        ctx.fill()
        ctx.globalAlpha = 1
      }
    })

    // ── Project probe ──
    const pp = project(s.probe.x, s.probe.y, s.probe.z, s.rotX, s.rotY, W, H)
    s.probeScreen = { x: pp.x, y: pp.y }
    const weights   = computeWeights(s.probe.x, s.probe.y, s.probe.z)
    const probeColor = mixAnchorColor(weights)

    // Dashed lines from probe to anchors (opacity = weight)
    ANCHORS.forEach((anchor, i) => {
      const ap = project(anchor.pos[0], anchor.pos[1], anchor.pos[2], s.rotX, s.rotY, W, H)
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(pp.x, pp.y)
      ctx.lineTo(ap.x, ap.y)
      ctx.strokeStyle = anchor.color
      ctx.globalAlpha = weights[i] * 0.65
      ctx.lineWidth   = weights[i] * 3
      ctx.setLineDash([3, 6])
      ctx.stroke()
      ctx.restore()
    })

    // Probe: outer ring
    ctx.beginPath()
    ctx.arc(pp.x, pp.y, 12, 0, Math.PI * 2)
    ctx.fillStyle = probeColor + '22'
    ctx.fill()
    // Probe: core
    ctx.beginPath()
    ctx.arc(pp.x, pp.y, 6, 0, Math.PI * 2)
    ctx.fillStyle = probeColor
    ctx.fill()
    // Probe: white ring
    ctx.beginPath()
    ctx.arc(pp.x, pp.y, 6, 0, Math.PI * 2)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.stroke()

    rafRef.current = requestAnimationFrame(draw)
  }, [])

  // ── Mount / unmount ──────────────────────────────────────────────────────────
  useEffect(() => {
    resize()
    rafRef.current = requestAnimationFrame(draw)
    const observer = new ResizeObserver(resize)
    if (wrapRef.current) observer.observe(wrapRef.current)
    return () => {
      cancelAnimationFrame(rafRef.current)
      observer.disconnect()
    }
  }, [resize, draw])

  // ── Mouse events ─────────────────────────────────────────────────────────────
  const handleMouseMove = useCallback((e) => {
    const rect = wrapRef.current.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const s  = stateRef.current
    const W  = wrapRef.current.clientWidth
    const H  = wrapRef.current.clientHeight

    if (s.isDragging && s.dragStart) {
      if (s.probeDrag) {
        const dx = (mx - s.dragStart.x) / W * 20
        const dy = (my - s.dragStart.y) / H * 20
        s.probe.x = Math.max(-13, Math.min(13, s.probe.x + dx))
        s.probe.y = Math.max(-13, Math.min(13, s.probe.y - dy))
        s.dragStart = { x: mx, y: my }
        onProbeChange({ ...s.probe })
      } else {
        s.targetRotY += (mx - s.dragStart.x) * 0.008
        s.targetRotX += (my - s.dragStart.y) * 0.008
        s.dragStart = { x: mx, y: my }
        onRotationChange(s.targetRotX, s.targetRotY)
      }
    } else {
      // Subtle parallax rotation on mouse move
      s.targetRotY += (mx / W - 0.5) * 0.004
      s.targetRotX += (my / H - 0.5) * 0.004
    }

    // Hover detection over anchor stars
    const projected = starsRef.current
      .filter(st => st.anchorIdx !== null)
      .map(st => {
        const p = project(st.x, st.y, st.z, s.rotX, s.rotY, W, H)
        return { ...st, px: p.x, py: p.y }
      })
    const hovered = projected.find(st => {
      const dx = st.px - mx, dy = st.py - my
      return Math.sqrt(dx * dx + dy * dy) < 14
    })
    onHoverAnchor(hovered ? ANCHORS[hovered.anchorIdx] : null)

    // Cursor style
    const pdx = s.probeScreen.x - mx, pdy = s.probeScreen.y - my
    wrapRef.current.style.cursor =
      Math.sqrt(pdx * pdx + pdy * pdy) < 14 ? 'grab' : 'crosshair'
  }, [onProbeChange, onRotationChange, onHoverAnchor])

  const handleMouseDown = useCallback((e) => {
    const rect = wrapRef.current.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top
    const s  = stateRef.current
    const pdx = s.probeScreen.x - mx, pdy = s.probeScreen.y - my
    s.probeDrag  = Math.sqrt(pdx * pdx + pdy * pdy) < 14
    s.isDragging = true
    s.dragStart  = { x: mx, y: my }
    if (s.probeDrag) wrapRef.current.style.cursor = 'grabbing'
  }, [])

  const handleMouseUp = useCallback(() => {
    const s = stateRef.current
    s.isDragging = false; s.probeDrag = false; s.dragStart = null
  }, [])

  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const s = stateRef.current
    s.probe.z = Math.max(-13, Math.min(13, s.probe.z - e.deltaY * 0.04))
    onProbeChange({ ...s.probe })
  }, [onProbeChange])

  return (
    <div
      ref={wrapRef}
      className="relative w-full h-full min-h-[420px]"
      onMouseMove={handleMouseMove}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onWheel={handleWheel}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}

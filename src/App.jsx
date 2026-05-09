/**
 * App.jsx
 * ───────
 * Root component for the Latent Space Manifold Navigator.
 *
 * Layout:
 *   ┌─────────────────── Header (fixed) ────────────────────┐
 *   │ ┌──────────────── Main viewport ──┐ ┌── Sidebar ────┐ │
 *   │ │         Manifold 3D canvas      │ │  CoordPanel   │ │
 *   │ │                                 │ │  AnchorLegend │ │
 *   │ │                                 │ │  Terminal     │ │
 *   │ └─────────────────────────────────┘ └───────────────┘ │
 *   │ ┌──────────────── Morpher ─────────────────────────┐  │
 *   └─────────────────────────────────────────────────────┘  │
 */

import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

import Header     from './components/Header.jsx'
import Manifold   from './components/Manifold.jsx'
import CoordPanel from './components/CoordPanel.jsx'
import Terminal   from './components/Terminal.jsx'
import Morpher    from './components/Morpher.jsx'

import { ANCHORS, computeWeights, getDominantAnchor } from './constants/anchors.js'

// ─── Initial state ────────────────────────────────────────────────────────────
const INITIAL_PROBE   = { x: 0, y: 0, z: 0 }
const INITIAL_ROT_X   = 0.35
const INITIAL_ROT_Y   = 0.6

// ─── Log helpers ─────────────────────────────────────────────────────────────
const MAX_LOG_LINES = 40

function makeLog(text, type = 'out') { return { text, type } }

function generateLogLine(probe, weights) {
  const dom = getDominantAnchor(weights)
  const msgs = [
    makeLog(`probe=[${probe.x.toFixed(1)}, ${probe.y.toFixed(1)}, ${probe.z.toFixed(1)}]`, 'val'),
    makeLog(`dominant: ${ANCHORS[dom].label} (${Math.round(weights[dom] * 100)}%)`, 'out'),
    makeLog(`interpolating ${ANCHORS.length} anchor embeddings...`, 'out'),
    makeLog(`grad-cam layer-4 activation → ${Math.round(weights[dom] * 100)}% conf`, 'val'),
    makeLog(`euclidean blend | ${ANCHORS.map((a, i) => `${a.id.slice(0,3)}: ${Math.round(weights[i]*100)}%`).join(' | ')}`, 'out'),
  ]
  return msgs[Math.floor(Math.random() * msgs.length)]
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [probe,        setProbe]        = useState(INITIAL_PROBE)
  const [rotX,         setRotX]         = useState(INITIAL_ROT_X)
  const [rotY,         setRotY]         = useState(INITIAL_ROT_Y)
  const [hoveredAnchor, setHoveredAnchor] = useState(null)
  const [logLines,     setLogLines]     = useState([
    makeLog('manifold loaded · 512-dim projected to 3D', 'val'),
    makeLog('4 anchor points registered', 'out'),
    makeLog('probe initialized at origin [0, 0, 0]', 'out'),
  ])

  const weights    = computeWeights(probe.x, probe.y, probe.z)
  const lastLogRef = useRef(0)

  // ── Periodic log updates ──────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setLogLines(prev => {
        const next = [...prev, generateLogLine(probe, weights)]
        return next.length > MAX_LOG_LINES ? next.slice(-MAX_LOG_LINES) : next
      })
    }, 1300)
    return () => clearInterval(interval)
  }, [probe, weights])

  // ── Neural pulse log every 3 s ───────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => {
      setLogLines(prev => {
        const next = [...prev, makeLog('neural pulse broadcast · manifold active', 'warn')]
        return next.length > MAX_LOG_LINES ? next.slice(-MAX_LOG_LINES) : next
      })
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  // ── Callbacks ─────────────────────────────────────────────────────────────
  const handleProbeChange    = useCallback(p  => setProbe(p), [])
  const handleRotationChange = useCallback((rx, ry) => { setRotX(rx); setRotY(ry) }, [])
  const handleHoverAnchor    = useCallback(a  => setHoveredAnchor(a), [])

  return (
    <div className="relative min-h-screen bg-[#050A0F] overflow-hidden">

      {/* Animated grid background */}
      <div className="fixed inset-0 grid-bg pointer-events-none z-0" />

      {/* Scan line */}
      <div className="fixed left-0 right-0 h-[2px] pointer-events-none z-10 scan-line"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(0,200,255,0.3), transparent)' }}
      />

      {/* Header */}
      <Header hoveredAnchor={hoveredAnchor} />

      {/* Main layout */}
      <main className="relative z-20 pt-[72px] pb-4 px-3 min-h-screen flex flex-col gap-3">

        {/* Top row: canvas + sidebar */}
        <div className="flex gap-3 flex-1">

          {/* ── Manifold viewport ── */}
          <motion.div
            className="glass-card flex-1 overflow-hidden"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ minHeight: 420 }}
          >
            {/* Tooltip (rendered inside viewport) */}
            {hoveredAnchor && (
              <div className="absolute top-3 left-3 z-30 glass-card px-3 py-1.5 font-mono text-[11px] pointer-events-none"
                style={{ color: hoveredAnchor.color }}>
                ◆ {hoveredAnchor.label}
              </div>
            )}

            <Manifold
              probe={probe}
              onProbeChange={handleProbeChange}
              rotX={rotX}
              rotY={rotY}
              onRotationChange={handleRotationChange}
              onHoverAnchor={handleHoverAnchor}
            />
          </motion.div>

          {/* ── Sidebar ── */}
          <motion.div
            className="flex flex-col gap-3 w-[240px] flex-shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {/* Coordinates + bars */}
            <CoordPanel probe={probe} weights={weights} />

            {/* Anchor legend */}
            <div className="glass-card p-3">
              <p className="sec-tag text-[10px]">Anchor Points</p>
              <div className="flex flex-wrap gap-1.5">
                {ANCHORS.map(a => (
                  <div key={a.id} className="flex items-center gap-1.5 px-2 py-1 rounded
                                              bg-black/20 border border-white/5 font-mono text-[10px] text-slate-500">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: a.color }} />
                    {a.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Terminal */}
            <div className="flex-1">
              <Terminal lines={logLines} />
            </div>
          </motion.div>
        </div>

        {/* Bottom: Morpher */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Morpher weights={weights} />
        </motion.div>

        {/* Instructions footer */}
        <p className="text-center font-mono text-[10px] text-slate-700 pb-1">
          drag canvas to rotate · drag probe (⊙) to navigate · scroll to move Z axis · hover anchor stars to inspect
        </p>
      </main>
    </div>
  )
}

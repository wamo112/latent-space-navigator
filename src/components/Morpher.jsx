/**
 * Morpher.jsx
 * ───────────
 * "Reconstructed Concept" widget — morphs its shape, color, and glow
 * using Framer Motion based on the probe's dominant anchor and blend weights.
 */

import React from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'
import { ANCHORS, getDominantAnchor } from '../constants/anchors'

function lerpColor(weights) {
  let r = 0, g = 0, b = 0
  ANCHORS.forEach(({ colorRgb }, i) => {
    r += colorRgb[0] * (weights[i] || 0)
    g += colorRgb[1] * (weights[i] || 0)
    b += colorRgb[2] * (weights[i] || 0)
  })
  return { r: Math.round(r), g: Math.round(g), b: Math.round(b) }
}

function weightedRadius(weights) {
  const radii = ['50%', '4px', '30% 0 30% 0', '50% 20% 50% 20%']
  // Simple: pick dominant's radius but blend via opacity
  const dom = getDominantAnchor(weights)
  return radii[dom]
}

export default function Morpher({ weights }) {
  const dom   = getDominantAnchor(weights)
  const anchor = ANCHORS[dom]
  const { r, g, b } = lerpColor(weights)
  const bg    = `rgb(${r},${g},${b})`
  const glow  = `0 0 24px rgba(${r},${g},${b},0.55), 0 0 48px rgba(${r},${g},${b},0.2)`

  return (
    <div className="glass-card p-4 flex items-center gap-5">
      {/* Morphing shape */}
      <div className="flex-shrink-0">
        <p className="font-mono text-[9px] text-slate-600 tracking-widest mb-2 uppercase">
          Reconstructed Concept
        </p>
        <motion.div
          className="w-[72px] h-[72px]"
          animate={{
            backgroundColor: bg,
            borderRadius: weightedRadius(weights),
            boxShadow: glow,
          }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ border: '1px solid rgba(255,255,255,0.1)' }}
        />
      </div>

      {/* Concept info */}
      <div className="flex-1 min-w-0">
        <motion.p
          key={anchor.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-[15px] font-semibold text-slate-100 mb-1 truncate"
          style={{ color: anchor.color }}
        >
          {anchor.label}
        </motion.p>
        <motion.p
          key={anchor.id + '-desc'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="font-mono text-[11px] text-slate-500 leading-relaxed"
        >
          {anchor.desc}
        </motion.p>

        {/* Tags */}
        <div className="flex gap-2 mt-2 flex-wrap">
          {anchor.tags.map(tag => (
            <span
              key={tag}
              className="font-mono text-[9px] px-2 py-0.5 rounded border border-white/5 bg-white/3 text-slate-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Weight readout for all anchors */}
      <div className="flex-shrink-0 hidden sm:flex flex-col gap-1">
        {ANCHORS.map((a, i) => (
          <div key={a.id} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: a.color }} />
            <span className="font-mono text-[9px] text-slate-600 w-[60px] truncate">{a.label.split(' ')[0]}</span>
            <span className="font-mono text-[9px]" style={{ color: a.color }}>
              {Math.round((weights[i] || 0) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

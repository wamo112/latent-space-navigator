/**
 * CoordPanel.jsx
 * ──────────────
 * Displays live probe [X, Y, Z] coordinates and concept proximity bars.
 */

import React from 'react'
import { motion } from 'framer-motion'
import { ANCHORS } from '../constants/anchors'

export default function CoordPanel({ probe, weights }) {
  return (
    <div className="glass-card p-4 flex flex-col gap-4">
      {/* Coordinates */}
      <div>
        <p className="sec-tag text-[10px]">Probe Coordinates</p>
        <div className="grid grid-cols-3 gap-2">
          {['x', 'y', 'z'].map(axis => (
            <div key={axis} className="bg-black/30 border border-white/5 rounded-lg p-2 text-center">
              <span className="block text-[9px] font-mono text-slate-500 uppercase mb-1">{axis}</span>
              <span className="font-mono text-[12px] text-slate-200">
                {probe[axis].toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Concept proximity bars */}
      <div>
        <p className="sec-tag text-[10px]">Concept Proximity</p>
        <div className="flex flex-col gap-2">
          {ANCHORS.map((anchor, i) => {
            const pct = Math.round((weights[i] || 0) * 100)
            return (
              <div key={anchor.id}>
                <div className="flex justify-between font-mono text-[11px] mb-1">
                  <span className="text-slate-300">{anchor.label}</span>
                  <span className="text-slate-500">{pct}%</span>
                </div>
                <div className="h-[5px] rounded-full bg-black/40 border border-white/5 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: anchor.color }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

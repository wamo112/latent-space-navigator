/**
 * Header.jsx
 * ──────────
 * Navigation bar with glassmorphism + concept explainer badge.
 */

import React from 'react'
import { Cpu, GitBranch, Layers } from 'lucide-react'

const CONCEPTS = [
  { icon: Layers,    label: 'Manifolds',            desc: 'High-dim data lying on a lower-dim surface' },
  { icon: Cpu,       label: 'Embeddings',           desc: 'Semantic concepts as vectors in ℝⁿ' },
  { icon: GitBranch, label: 'Dim. Reduction',       desc: 'PCA / t-SNE projecting 512D → 3D' },
]

export default function Header({ hoveredAnchor }) {
  return (
    <header className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-full max-w-5xl px-4">
      <div className="glass-card flex items-center justify-between px-4 py-2.5 gap-4">
        {/* Left: title */}
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(29,158,117,0.8)]" />
          <div>
            <p className="text-[13px] font-bold text-slate-100 leading-tight">
              Latent Space Manifold Navigator
            </p>
            <p className="font-mono text-[9px] text-slate-600 leading-tight hidden sm:block">
              512-dim → 3D projection · Euclidean interpolation · Grad-CAM morpher
            </p>
          </div>
        </div>

        {/* Center: concept badges */}
        <div className="hidden md:flex items-center gap-2">
          {CONCEPTS.map(({ icon: Icon, label, desc }) => (
            <div key={label} className="group relative">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/3 border border-white/5 cursor-default">
                <Icon size={10} className="text-cyan-500" />
                <span className="font-mono text-[10px] text-slate-500">{label}</span>
              </div>
              {/* Tooltip */}
              <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap
                              glass-card px-2.5 py-1.5 font-mono text-[10px] text-slate-400
                              opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                {desc}
              </div>
            </div>
          ))}
        </div>

        {/* Right: hover anchor label or LIVE badge */}
        <div className="flex-shrink-0">
          {hoveredAnchor ? (
            <div className="flex items-center gap-1.5 font-mono text-[10px]" style={{ color: hoveredAnchor.color }}>
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: hoveredAnchor.color }} />
              {hoveredAnchor.label}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400/70
                            px-2.5 py-1 rounded-md bg-cyan-400/5 border border-cyan-400/10">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              LIVE
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

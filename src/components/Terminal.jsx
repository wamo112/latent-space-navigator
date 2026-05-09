/**
 * Terminal.jsx
 * ────────────
 * Live processing log that mimics a real-time AI inference terminal.
 * Lines are added from the parent via the `lines` prop.
 */

import React, { useRef, useEffect } from 'react'

const TYPE_COLORS = {
  val:  'text-cyan-400',
  warn: 'text-amber-400',
  err:  'text-red-400',
  out:  'text-slate-500',
}

export default function Terminal({ lines }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  return (
    <div className="glass-card p-4 flex flex-col gap-2">
      {/* Title bar */}
      <div className="flex items-center gap-2 pb-2 border-b border-white/5">
        <div className="w-2 h-2 rounded-full bg-red-500/60" />
        <div className="w-2 h-2 rounded-full bg-amber-500/60" />
        <div className="w-2 h-2 rounded-full bg-emerald-500/60" />
        <span className="font-mono text-[10px] text-slate-600 ml-2">walid@neural-core ~ model_eval</span>
      </div>

      {/* Log output */}
      <div className="font-mono text-[10px] leading-[1.9] max-h-[140px] overflow-y-auto pr-1">
        {lines.map((line, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-emerald-500 flex-shrink-0">›</span>
            <span className={TYPE_COLORS[line.type] || TYPE_COLORS.out}>{line.text}</span>
          </div>
        ))}
        {/* Blinking cursor on last line */}
        <div className="flex gap-2">
          <span className="text-emerald-500">›</span>
          <span className="inline-block w-2 h-3 bg-cyan-400 cursor-blink align-middle" />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  )
}

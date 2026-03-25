'use client'

import { useStore } from '@/lib/store'
import { SECTIONS } from '@/lib/sceneConfig'
import { useEffect, useRef, useState } from 'react'

export default function HintLabel() {
  const hovered = useStore(s => s.hoveredLayer)
  const transitioning = useStore(s => s.transitioning)
  const labelRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })

  // Track mouse to position the small float tag
  useEffect(() => {
    const move = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])

  const showTag = hovered >= 0 && !transitioning

  return (
    <div style={{ pointerEvents: 'none', position: 'fixed', inset: 0, zIndex: 50 }}>
      {/* Pill Tag indicating hovered section, exactly like Vite reference */}
      <div
        ref={labelRef}
        style={{
          position: 'absolute',
          left: pos.x + 30, // Offset from cursor
          top: pos.y - 12,
          opacity: showTag ? 1 : 0,
          transform: showTag ? 'translateX(0)' : 'translateX(-10px)',
          transition: 'opacity 0.2s ease, transform 0.2s ease',
          background: 'rgba(15, 15, 15, 0.85)',
          border: '1px solid rgba(224,122,95,0.4)',
          borderRadius: '20px',
          padding: '4px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backdropFilter: 'blur(4px)',
          boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        }}
      >
        <span style={{ 
          display: 'inline-block', width: 6, height: 6, 
          borderRadius: '50%', background: '#E07A5F',
          boxShadow: '0 0 8px #E07A5F' 
        }} />
        <span style={{
          fontFamily: '"Courier New", monospace',
          fontSize: '0.65rem',
          fontWeight: 600,
          color: '#EDEDED',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
        }}>
          {hovered >= 0 ? SECTIONS[hovered] : ''}
        </span>
      </div>

      {/* Centered instruction text restored based on user feedback */}
      <div 
        className={`hint-text ${hovered < 0 && !transitioning ? '' : 'hidden'}`}
        style={{
          position: 'absolute',
          bottom: '12%',
          left: '50%',
          transform: 'translateX(-50%)',
          color: '#FFFFFF',
          fontSize: '0.8rem',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          fontWeight: 600,
          textShadow: '0 0 10px rgba(0,0,0,0.8)',
          transition: 'opacity 0.4s ease',
          fontFamily: '"Courier New", monospace',
        }}
      >
        hover a layer · click to enter
      </div>

    </div>
  )
}

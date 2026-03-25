'use client'

import { useEffect } from 'react'
import CubeCanvas from './CubeCanvas'
import CursorDot  from './CursorDot'
import HintLabel  from './HintLabel'
import { useStore } from '@/lib/store'

export default function Portfolio() {
  // Always reset navigation state when landing page mounts
  // This handles the back-button case where `transitioning` stays true
  useEffect(() => {
    useStore.getState().setTransitioning(false)
    useStore.getState().setHoveredLayer(-1)
  }, [])

  useEffect(() => {
    document.body.classList.add('landing-page')
    return () => document.body.classList.remove('landing-page')
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: 'transparent', position: 'relative' }}>
      <CubeCanvas />
      <CursorDot />
      <HintLabel />
    </div>
  )
}

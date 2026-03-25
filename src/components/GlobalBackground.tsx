'use client'

import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'

const StarryBackground = dynamic(() => import('./StarryBackground'), { ssr: false })

// We no longer skip the root path '/', so landing page gets the background too.
// We only skip '/home' because /home has ParticleCanvas.ts grid.
const SKIP = new Set(['/home'])

export default function GlobalBackground() {
  const pathname = usePathname()
  if (SKIP.has(pathname)) return null
  return <StarryBackground />
}

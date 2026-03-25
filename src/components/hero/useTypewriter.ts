'use client'

import { useEffect, useState } from 'react'

const ROLES = [
  'Smart Contract Engineer',
  'Full Stack Developer',
  'Blockchain Architect',
  'AI × Web3 Enthusiast',
]

export function useTypewriter() {
  const [displayed, setDisplayed] = useState('')
  const [roleIndex, setRoleIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const current = ROLES[roleIndex]

    let timeout: ReturnType<typeof setTimeout>

    if (!deleting) {
      // Typing
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex + 1))
        setCharIndex((c) => c + 1)
        if (charIndex + 1 === current.length) {
          // Pause then start deleting
          setTimeout(() => setDeleting(true), 1800)
        }
      }, 65 + Math.random() * 45)
    } else {
      // Deleting
      timeout = setTimeout(() => {
        setDisplayed(current.slice(0, charIndex - 1))
        setCharIndex((c) => c - 1)
        if (charIndex - 1 === 0) {
          setDeleting(false)
          setRoleIndex((r) => (r + 1) % ROLES.length)
        }
      }, 30 + Math.random() * 20)
    }

    return () => clearTimeout(timeout)
  }, [charIndex, deleting, roleIndex])

  return displayed
}

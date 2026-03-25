'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

const NAV_LINKS = [
  { id: 'home',       label: 'Home',       route: '/home'       },
  { id: 'skills',     label: 'Skills',     route: '/skills'     },
  { id: 'experience', label: 'Experience', route: '/experience' },
  { id: 'projects',   label: 'Projects',   route: '/projects'   },
  { id: 'contact',    label: 'Contact',    route: '/contact'    },
] as const

type NavId = typeof NAV_LINKS[number]['id']

function CubeIcon({ hovered }: { hovered: boolean }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: 'inline-block', width: 18, height: 18, position: 'relative',
        transformStyle: 'preserve-3d',
        transform: hovered
          ? 'rotateX(25deg) rotateY(45deg) rotateZ(8deg)'
          : 'rotateX(15deg) rotateY(30deg) rotateZ(4deg)',
        transition: 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        flexShrink: 0,
      }}
    >
      <span style={{ position: 'absolute', inset: 0, border: '1.5px solid #E07A5F', background: 'rgba(224,122,95,0.12)', borderRadius: 2 }} />
      <span style={{ position: 'absolute', width: '100%', height: '100%', border: '1.5px solid #FFB74D', background: 'rgba(255,183,77,0.08)', borderRadius: 2, transform: 'translateY(-6px) rotateX(90deg)', transformOrigin: 'top' }} />
      <span style={{ position: 'absolute', width: '100%', height: '100%', border: '1.5px solid #E07A5F', background: 'rgba(224,122,95,0.06)', borderRadius: 2, transform: 'translateX(6px) rotateY(-90deg)', transformOrigin: 'right' }} />
    </span>
  )
}

function NavDots() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx    = canvas.getContext('2d')!
    let raf: number
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    const dots = Array.from({ length: 8 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: 1 + Math.random() * 1.5, op: 0.15 + Math.random() * 0.25,
    }))
    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      dots.forEach(d => {
        d.x += d.vx; d.y += d.vy
        if (d.x < 0) d.x = canvas.width
        if (d.x > canvas.width) d.x = 0
        if (d.y < 0) d.y = canvas.height
        if (d.y > canvas.height) d.y = 0
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(224,122,95,${d.op})`; ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <canvas ref={canvasRef} aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
    />
  )
}

function HamburgerIcon({ isOpen }: { isOpen: boolean }) {
  const dots = [
    { x: 0, y: 0 }, { x: 8, y: 0 }, { x: 16, y: 0 },
    { x: 0, y: 8 }, { x: 8, y: 8 }, { x: 16, y: 8 },
  ]
  return (
    <span aria-hidden="true" style={{ position: 'relative', display: 'block', width: 20, height: 12 }}>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          animate={isOpen ? {
            x: [d.x, 8], y: [d.y, 4],
            opacity: i === 1 || i === 4 ? 0 : 1,
            rotate: i === 0 ? 45 : i === 3 ? -45 : i === 2 ? -45 : i === 5 ? 45 : 0,
          } : { x: d.x, y: d.y, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          style={{ position: 'absolute', width: 4, height: 4, borderRadius: 1, background: '#E07A5F', left: 0, top: 0 }}
        />
      ))}
    </span>
  )
}

function NavLink({ id, label, active, onClick, mobile = false }: {
  id: NavId; label: string; active: boolean; onClick: () => void; mobile?: boolean
}) {
  const [hov, setHov] = useState(false)
  const reduced = useReducedMotion()
  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => setHov(true)} onHoverEnd={() => setHov(false)}
      onFocus={() => setHov(true)} onBlur={() => setHov(false)}
      whileHover={reduced ? {} : { y: -2 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      style={{
        position: 'relative', background: 'none', border: 'none', cursor: 'pointer',
        padding: mobile ? '10px 0' : '4px 0',
        fontSize: mobile ? '1.1rem' : '0.9rem',
        fontFamily: '"Courier New", monospace', letterSpacing: '0.08em',
        color: active ? '#E07A5F' : hov ? '#FFB74D' : '#D1D5DB',
        transition: 'color 0.2s ease', outline: 'none', textTransform: 'capitalize', userSelect: 'none',
      }}
      aria-current={active ? 'page' : undefined}
    >
      <motion.span
        animate={{ opacity: hov ? 1 : 0, x: hov ? 0 : -4 }}
        transition={{ duration: 0.15 }}
        style={{ display: 'inline-block', width: 4, height: 4, borderRadius: '50%', background: '#FFB74D', marginRight: 6, verticalAlign: 'middle', marginBottom: 2 }}
        aria-hidden="true"
      />
      {label}
      <motion.span
        animate={{ scaleX: active ? 1 : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: 'linear-gradient(90deg, #E07A5F, #FFB74D)', transformOrigin: 'left', borderRadius: 1 }}
        aria-hidden="true"
      />
    </motion.button>
  )
}

export default function Navbar() {
  const router   = useRouter()
  const pathname = usePathname()
  const [isOpen,  setIsOpen]  = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [logoHov,  setLogoHov]  = useState(false)
  const reduced = useReducedMotion()

  const activeSection: NavId = (
    pathname === '/home'       ? 'home'       :
    pathname === '/skills'     ? 'skills'     :
    pathname === '/experience' ? 'experience' :
    pathname === '/projects'   ? 'projects'   :
    pathname === '/contact'    ? 'contact'    :
    'home'
  )

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setIsOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navigate = useCallback((route: string) => {
    setIsOpen(false)
    router.push(route)
  }, [router])

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        role="navigation"
        aria-label="Main navigation"
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
          borderBottom: scrolled ? '1px solid rgba(224,122,95,0.18)' : '1px solid rgba(224,122,95,0.06)',
          background: scrolled ? 'rgba(10,10,10,0.72)' : 'rgba(10,10,10,0.35)',
          backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
          transition: 'background 0.3s ease, border-color 0.3s ease',
          overflow: 'hidden',
        }}
      >
        <NavDots />
        <div style={{
          position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto',
          padding: '0 24px', height: 60,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          {/* Logo → back to landing */}
          <motion.button
            onHoverStart={() => setLogoHov(true)} onHoverEnd={() => setLogoHov(false)}
            onFocus={() => setLogoHov(true)} onBlur={() => setLogoHov(false)}
            onClick={() => navigate('/')}
            aria-label="Back to landing"
            style={{ background: 'none', border: 'none', cursor: 'pointer', outline: 'none', display: 'flex', alignItems: 'center', gap: 10, padding: 0 }}
          >
            <CubeIcon hovered={logoHov} />
            <span style={{
              fontFamily: '"Courier New", monospace', fontWeight: 700,
              fontSize: '1.05rem', letterSpacing: '0.04em',
              color: logoHov ? '#FFB74D' : '#F3F4F6',
              transition: 'color 0.25s ease', userSelect: 'none',
            }}>
              Paarth Gupta
            </span>
            <motion.span
              animate={{ opacity: logoHov ? 1 : 0, scale: logoHov ? 1 : 0.5 }}
              transition={{ duration: 0.2 }}
              aria-hidden="true"
              style={{ width: 5, height: 5, borderRadius: '50%', background: '#E07A5F', flexShrink: 0 }}
            />
          </motion.button>

          {/* Desktop nav links */}
          <ul
            role="list"
            style={{ display: 'flex', alignItems: 'center', gap: 36, listStyle: 'none', margin: 0, padding: 0 }}
            className="hidden md:flex"
          >
            {NAV_LINKS.map(({ id, label, route }) => (
              <li key={id}>
                <NavLink id={id} label={label} active={activeSection === id} onClick={() => navigate(route)} />
              </li>
            ))}
          </ul>

          {/* Mobile hamburger */}
          <motion.button
            onClick={() => setIsOpen(v => !v)}
            whileTap={{ scale: 0.9 }}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            style={{ background: 'none', border: 'none', cursor: 'pointer', outline: 'none', padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            className="md:hidden"
          >
            <HamburgerIcon isOpen={isOpen} />
          </motion.button>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            style={{ position: 'fixed', inset: 0, zIndex: 190, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(2px)' }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="mobile-menu" id="mobile-menu"
            role="dialog" aria-label="Navigation menu" aria-modal="true"
            initial={{ x: '100%', opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{
              position: 'fixed', top: 0, right: 0, width: '75vw', maxWidth: 320,
              height: '100vh', zIndex: 210,
              background: 'rgba(10,10,10,0.96)',
              backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
              borderLeft: '1px solid rgba(224,122,95,0.2)',
              display: 'flex', flexDirection: 'column',
              padding: '80px 32px 40px',
            }}
          >
            <motion.button
              onClick={() => setIsOpen(false)} whileTap={{ scale: 0.9 }}
              aria-label="Close menu"
              style={{
                position: 'absolute', top: 18, right: 18,
                width: 36, height: 36,
                background: 'rgba(224,122,95,0.12)', border: '1px solid rgba(224,122,95,0.3)',
                borderRadius: 4, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#E07A5F', fontSize: 18, lineHeight: 1, outline: 'none',
              }}
            >✕</motion.button>

            <div style={{
              fontFamily: '"Courier New", monospace', fontWeight: 700,
              fontSize: '1rem', color: '#E07A5F', letterSpacing: '0.06em',
              marginBottom: 40, borderBottom: '1px solid rgba(224,122,95,0.15)', paddingBottom: 20,
            }}>
              ⬡ Paarth Gupta
            </div>

            <ul role="list" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {NAV_LINKS.map(({ id, label, route }, i) => (
                <motion.li
                  key={id}
                  initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.3 }}
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <NavLink id={id} label={label} active={activeSection === id} onClick={() => navigate(route)} mobile />
                </motion.li>
              ))}
            </ul>

            <div style={{ marginTop: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
              {[0,1,2].map(i => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.3, 0.8, 0.3] }}
                  transition={{ duration: 1.8, delay: i * 0.3, repeat: Infinity }}
                  style={{ width: 5, height: 5, borderRadius: 1, background: '#E07A5F' }}
                  aria-hidden="true"
                />
              ))}
              <span style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: 'rgba(255,255,255,0.2)', letterSpacing: '0.15em' }}>
                PORTFOLIO
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

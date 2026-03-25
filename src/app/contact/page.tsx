'use client'

import Navbar from '@/components/Navbar'
import { motion } from 'framer-motion'
import { useState, useRef } from 'react'

function DecoratCube({ size, top, left, right, bottom, delay }: {
  size: number; top?: string; left?: string; right?: string; bottom?: string; delay: number
}) {
  const half = size / 2
  const faces = [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ]
  return (
    <div style={{
      position: 'fixed', top, left, right, bottom,
      width: size, height: size,
      perspective: `${size * 5}px`,
      pointerEvents: 'none', zIndex: 0, opacity: 0.4,
    }}>
      <motion.div
        animate={{ rotateY: 360, rotateX: 20 }}
        transition={{ duration: 18 + delay * 4, repeat: Infinity, ease: 'linear' }}
        style={{ width: '100%', height: '100%', position: 'relative', transformStyle: 'preserve-3d' }}
      >
        {faces.map((t, i) => (
          <span key={i} style={{
            position: 'absolute', inset: 0,
            background: 'rgba(224,122,95,0.04)',
            border: '1px solid rgba(224,122,95,0.28)',
            boxShadow: 'inset 0 0 8px rgba(224,122,95,0.05)',
            transform: t,
            display: 'block',
          }} />
        ))}
      </motion.div>
    </div>
  )
}

const SOCIAL = [
  { cmd: '$ open github.com/paarthgupta',          label: 'GitHub',   url: 'https://github.com/paarthgupta' },
  { cmd: '$ open linkedin.com/in/paarth-g',        label: 'LinkedIn', url: 'https://linkedin.com/in/paarth-g' },
  { cmd: '$ mailto i.m.paarthgupta@gmail.com',     label: 'Mail',     url: 'mailto:i.m.paarthgupta@gmail.com' },
]

export default function ContactPage() {
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sent,    setSent]    = useState(false)
  const [burst,   setBurst]   = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setBurst(true)
    setTimeout(() => { setSent(true); setBurst(false) }, 600)
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '14px 18px',
    background: 'rgba(26,18,16,0.8)',
    border: '1px solid rgba(224,122,95,0.18)',
    borderRadius: 3, color: '#EDEDED',
    fontFamily: '"Courier New", monospace', fontSize: '0.9rem',
    boxShadow: '3px 3px 0px rgba(224,122,95,0.06)',
    outline: 'none', transition: 'all 0.2s ease',
    boxSizing: 'border-box',
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: '"Courier New", monospace',
    fontSize: '0.65rem', color: 'rgba(224,122,95,0.55)',
    letterSpacing: '0.15em', textTransform: 'uppercase',
    display: 'block', marginBottom: 6, marginTop: 18,
  }

  function focusInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    e.target.style.borderColor = '#E07A5F'
    e.target.style.boxShadow   = '0 0 0 2px rgba(224,122,95,0.12), 3px 3px 0px rgba(224,122,95,0.15)'
  }
  function blurInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    e.target.style.borderColor = 'rgba(224,122,95,0.18)'
    e.target.style.boxShadow   = '3px 3px 0px rgba(224,122,95,0.06)'
  }

  return (
    <>
      <Navbar />
      <main style={{ position: 'relative', minHeight: '100vh', background: 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingTop: 80 }}>

        {/* Dot grid — muted blue */}
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, backgroundImage: 'radial-gradient(circle, rgba(108,158,191,0.07) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        {/* Decorative cubes */}
        <DecoratCube size={50} top="8rem"  left="3rem"      delay={0} />
        <DecoratCube size={40} top="6rem"  right="4rem"     delay={1} />
        <DecoratCube size={60} bottom="4rem" left="5rem"    delay={2} />
        <DecoratCube size={45} bottom="3rem" right="3rem"   delay={3} />

        <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 560, padding: '0 1.5rem 4rem' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22,1,0.36,1] }} style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.68rem', letterSpacing: '0.3em', color: 'rgba(224,122,95,0.45)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              05 / Connect
            </p>
            <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 900, fontSize: 'clamp(2rem,5vw,3.2rem)', color: '#E07A5F', textShadow: '0 0 40px rgba(224,122,95,0.5)', letterSpacing: '0.1em', marginBottom: '0.4rem' }}>
              CONTACT.INIT
            </h1>
            <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.78rem', color: 'rgba(237,237,237,0.3)', letterSpacing: '0.08em' }}>
              transmit(message) → paarth.gupta
            </p>
          </motion.div>

          {/* Form */}
          <motion.form
            initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.22,1,0.36,1] }}
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column' }}
          >
            <label style={labelStyle}>&gt;&nbsp; name:</label>
            <input style={inputStyle} type="text" placeholder="your_name" value={name} onChange={e => setName(e.target.value)} onFocus={focusInput} onBlur={blurInput} required />

            <label style={labelStyle}>&gt;&nbsp; email:</label>
            <input style={inputStyle} type="email" placeholder="you@domain.eth" value={email} onChange={e => setEmail(e.target.value)} onFocus={focusInput} onBlur={blurInput} required />

            <label style={labelStyle}>&gt;&nbsp; subject:</label>
            <input style={inputStyle} type="text" placeholder="what's the signal" value={subject} onChange={e => setSubject(e.target.value)} onFocus={focusInput} onBlur={blurInput} />

            <label style={labelStyle}>&gt;&nbsp; message:</label>
            <textarea
              style={{ ...inputStyle, resize: 'vertical', minHeight: 120 }}
              rows={5} placeholder="// drop your message here"
              value={message} onChange={e => setMessage(e.target.value)}
              onFocus={focusInput as unknown as React.FocusEventHandler<HTMLTextAreaElement>}
              onBlur={blurInput   as unknown as React.FocusEventHandler<HTMLTextAreaElement>}
              required
            />

            <div style={{ position: 'relative', marginTop: 24 }}>
              {sent ? (
                <div style={{
                  width: '100%', padding: 16, textAlign: 'center',
                  fontFamily: '"Courier New",monospace', fontSize: '0.85rem',
                  color: '#8ABF7F', letterSpacing: '0.15em',
                  border: '1px solid rgba(138,191,127,0.3)', borderRadius: 3,
                  background: 'rgba(138,191,127,0.05)', boxShadow: '0 0 20px rgba(138,191,127,0.1)',
                }}>
                  &gt; message.sent() ✓
                </div>
              ) : (
                <motion.button
                  ref={btnRef}
                  type="submit"
                  whileHover={{ x: -2, y: -2 }}
                  whileTap={{ x: 0, y: 0 }}
                  style={{
                    width: '100%', padding: 16,
                    background: burst ? '#E07A5F' : 'rgba(224,122,95,0.07)',
                    border: '1px solid #E07A5F', color: burst ? '#0F0F0F' : '#E07A5F',
                    fontFamily: '"Courier New",monospace', letterSpacing: '0.2em',
                    fontSize: '0.85rem', borderRadius: 3,
                    boxShadow: '4px 4px 0px rgba(224,122,95,0.1)',
                    cursor: 'pointer', textTransform: 'uppercase',
                    transition: 'background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease',
                  }}
                  onMouseEnter={e => {
                    if (!burst) {
                      (e.currentTarget as HTMLElement).style.background = '#E07A5F';
                      (e.currentTarget as HTMLElement).style.color = '#0F0F0F';
                      (e.currentTarget as HTMLElement).style.boxShadow = '6px 6px 0px rgba(224,122,95,0.3)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!burst) {
                      (e.currentTarget as HTMLElement).style.background = 'rgba(224,122,95,0.07)';
                      (e.currentTarget as HTMLElement).style.color = '#E07A5F';
                      (e.currentTarget as HTMLElement).style.boxShadow = '4px 4px 0px rgba(224,122,95,0.1)';
                    }
                  }}
                >
                  &gt;&gt; transmit_message()
                </motion.button>
              )}
            </div>
          </motion.form>

          {/* Social */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3, ease: [0.22,1,0.36,1] }}
            style={{ marginTop: '2.5rem', borderTop: '1px dashed rgba(108,158,191,0.15)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            {SOCIAL.map(s => (
              <a
                key={s.label} href={s.url} target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', textDecoration: 'none', transition: 'all 0.2s ease' }}
                onMouseEnter={e => { (e.currentTarget.querySelector('.cmd') as HTMLElement).style.color = '#FFB74D' }}
                onMouseLeave={e => { (e.currentTarget.querySelector('.cmd') as HTMLElement).style.color = 'rgba(237,237,237,0.35)' }}
              >
                <span className="cmd" style={{ fontFamily: '"Courier New",monospace', fontSize: '0.72rem', color: 'rgba(237,237,237,0.35)', transition: 'color 0.2s ease' }}>{s.cmd}</span>
                <span style={{ fontFamily: '"Courier New",monospace', fontSize: '0.7rem', color: 'rgba(224,122,95,0.7)', borderBottom: '1px dotted rgba(224,122,95,0.35)', paddingBottom: 1 }}>
                  [{s.label}]
                </span>
              </a>
            ))}
          </motion.div>

        </div>
      </main>
    </>
  )
}

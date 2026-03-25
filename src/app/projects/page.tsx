'use client'

import Navbar from '@/components/Navbar'
import { motion } from 'framer-motion'
import { useRef, useState } from 'react'

const PROJECTS = [
  {
    id: 'resume-analyzer',
    title: 'AI Resume Analyzer',
    period: 'Jan 2026 – Feb 2026',
    stack: ['LangChain', 'Gemini', 'FastAPI', 'RAG', 'Python'],
    description: 'AI-powered Resume Analyzer using RAG architecture and embeddings. Analyzes resumes against job descriptions, generates structured feedback, with vector search + Gemini integration.',
    highlights: [
      'RAG architecture with vector embeddings',
      'Gemini API for contextual Q&A',
      'FastAPI backend for real-time analysis',
    ],
    tag: '// ai.agent',
    accentColor: '#FF8C69',
    status: 'shipped',
  },
  {
    id: 'nova-crm',
    title: 'NovaCRM',
    period: 'Feb 2026',
    stack: ['React', 'Node.js', 'DynamoDB', 'AWS', 'JWT'],
    description: 'Full-stack CRM system with role-based access control. Scalable backend on Node.js + DynamoDB. JWT auth, RESTful APIs, dynamic dashboards, lead tracking, and pipeline management.',
    highlights: [
      'Role-based access control (RBAC)',
      'DynamoDB + AWS architecture',
      'Lead tracking & pipeline management',
    ],
    tag: '// crm.system',
    accentColor: '#8ABF7F',
    status: 'shipped',
  },
]

function ProjectCard({ p, idx }: { p: typeof PROJECTS[0]; idx: number }) {
  const [hov, setHov] = useState(false)
  const ac = p.accentColor

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: idx * 0.15, ease: [0.22,1,0.36,1] }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        minWidth: 340, maxWidth: 480, width: 'clamp(340px, 38vw, 480px)',
        background: 'rgba(26,18,16,0.85)',
        border: '1px solid rgba(224,122,95,0.12)',
        borderRadius: 6,
        scrollSnapAlign: 'center',
        flexShrink: 0,
        perspective: 1000,
        transform: hov ? 'translateY(-8px) rotateX(2deg) rotateY(-2deg)' : 'translateY(0) rotateX(0) rotateY(0)',
        boxShadow: hov
          ? `4px 4px 0px ${ac}18, 8px 8px 0px ${ac}0a, 0 20px 60px ${ac}30`
          : `4px 4px 0px rgba(224,122,95,0.06), 8px 8px 0px rgba(224,122,95,0.03)`,
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
      }}
    >
      {/* Accent stripe */}
      <div style={{ height: 3, background: ac, width: '100%' }} />

      {/* Top */}
      <div style={{ padding: '1.2rem 1.4rem 0.8rem' }}>
        <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.65rem', color: `${ac}99`, marginBottom: '0.4rem' }}>{p.tag}</p>
        <h2 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#EDEDED', marginBottom: '0.3rem', letterSpacing: '0.04em' }}>{p.title}</h2>
        <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.7rem', color: 'rgba(237,237,237,0.3)' }}>{p.period}</p>
      </div>

      {/* Description */}
      <div style={{ padding: '0 1.4rem', flex: 1 }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontWeight: 400, fontSize: '0.85rem', color: 'rgba(237,237,237,0.5)', lineHeight: 1.7, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: '0.9rem' }}>
          {p.description}
        </p>

        {/* Stack pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: '0.9rem' }}>
          {p.stack.map(t => (
            <span key={t} style={{
              fontFamily: '"Courier New",monospace', fontSize: '0.65rem',
              padding: '2px 8px', borderRadius: 2,
              background: `${ac}18`, border: `1px solid ${ac}44`, color: ac,
            }}>{t}</span>
          ))}
        </div>

        {/* Highlights - slide up on hover */}
        <div style={{ overflow: 'hidden', maxHeight: hov ? 120 : 0, transition: 'max-height 0.35s ease', marginBottom: hov ? '0.7rem' : 0 }}>
          {p.highlights.map(h => (
            <p key={h} style={{ fontFamily: '"Courier New",monospace', fontSize: '0.7rem', color: 'rgba(237,237,237,0.45)', paddingLeft: '0.8rem', borderLeft: `2px solid ${ac}44`, marginBottom: 5, lineHeight: 1.5 }}>
              {h}
            </p>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div style={{ padding: '0.8rem 1.4rem 1.2rem', borderTop: '1px dotted rgba(108,158,191,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: '"Courier New",monospace', fontSize: '0.68rem', color: '#8ABF7F', letterSpacing: '0.15em' }}>
          STATUS: {p.status.toUpperCase()}
        </span>
        <span style={{ fontFamily: '"Courier New",monospace', fontSize: '0.72rem', color: '#FFB74D', cursor: 'pointer', letterSpacing: '0.05em' }}>
          → View Details
        </span>
      </div>
    </motion.div>
  )
}

export default function ProjectsPage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIdx, setActiveIdx] = useState(0)

  function scrollTo(dir: -1 | 1) {
    if (!scrollRef.current) return
    const next = Math.max(0, Math.min(PROJECTS.length - 1, activeIdx + dir))
    setActiveIdx(next)
    const child = scrollRef.current.children[next] as HTMLElement
    if (child) child.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }

  return (
    <>
      <Navbar />
      <main style={{ position: 'relative', minHeight: '100vh', background: 'transparent', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>

        {/* Dot grid — muted blue */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: 'radial-gradient(circle, rgba(108,158,191,0.07) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          background: 'radial-gradient(ellipse at center, rgba(224,122,95,0.03) 0%, transparent 70%)',
        }} />

        <div style={{ position: 'relative', zIndex: 1, paddingTop: 100 }}>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22,1,0.36,1] }}
            style={{ padding: '0 clamp(2rem,8vw,10rem)', marginBottom: '2.5rem' }}
          >
            <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.68rem', letterSpacing: '0.3em', color: 'rgba(224,122,95,0.45)', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
              04 / Work
            </p>
            <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 900, fontSize: 'clamp(2rem,5vw,3.8rem)', color: '#E07A5F', textShadow: '0 0 40px rgba(224,122,95,0.55)', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>
              PROJECTS.DEPLOYED
            </h1>
            <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.75rem', color: 'rgba(237,237,237,0.3)', letterSpacing: '0.1em' }}>
              drag or use arrows to explore
            </p>
          </motion.div>

          {/* Carousel area */}
          <div style={{ position: 'relative' }}>

            {/* Arrow Left */}
            <button
              onClick={() => scrollTo(-1)}
              style={{
                position: 'absolute', left: 'clamp(0.5rem,2vw,2rem)', top: '50%', transform: 'translateY(-50%)',
                zIndex: 5, width: 44, height: 44, border: '1px solid rgba(224,122,95,0.3)',
                background: 'rgba(26,18,16,0.8)', color: '#E07A5F',
                borderRadius: 4, cursor: 'pointer', fontSize: '1.2rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(224,122,95,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(26,18,16,0.8)')}
            >←</button>

            {/* Card strip */}
            <div
              ref={scrollRef}
              style={{
                display: 'flex', gap: 32,
                padding: '40px clamp(2rem,8vw,10rem)',
                overflowX: 'auto', scrollSnapType: 'x mandatory',
                scrollbarWidth: 'none',
              }}
            >
              {/* Dotted SVG track — muted blue */}
              <svg style={{ position: 'absolute', top: '50%', left: 0, right: 0, height: 2, pointerEvents: 'none', opacity: 0.15 }} preserveAspectRatio="none">
                <line x1="0" y1="1" x2="100%" y2="1" stroke="#6C9EBF" strokeWidth="1" strokeDasharray="6 6" />
              </svg>

              {PROJECTS.map((p, i) => (
                <ProjectCard key={p.id} p={p} idx={i} />
              ))}
            </div>

            {/* Arrow Right */}
            <button
              onClick={() => scrollTo(1)}
              style={{
                position: 'absolute', right: 'clamp(0.5rem,2vw,2rem)', top: '50%', transform: 'translateY(-50%)',
                zIndex: 5, width: 44, height: 44, border: '1px solid rgba(224,122,95,0.3)',
                background: 'rgba(26,18,16,0.8)', color: '#E07A5F',
                borderRadius: 4, cursor: 'pointer', fontSize: '1.2rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backdropFilter: 'blur(8px)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(224,122,95,0.12)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(26,18,16,0.8)')}
            >→</button>

          </div>

          {/* Progress dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: '1.5rem', marginBottom: '2rem' }}>
            {PROJECTS.map((_, i) => (
              <div
                key={i}
                onClick={() => { setActiveIdx(i); scrollTo(i - activeIdx as -1|1) }}
                style={{
                  width: i === activeIdx ? 20 : 6, height: 6, borderRadius: 3,
                  background: i === activeIdx ? '#E07A5F' : 'rgba(224,122,95,0.25)',
                  cursor: 'pointer', transition: 'all 0.3s ease',
                }}
              />
            ))}
          </div>

        </div>
      </main>
    </>
  )
}

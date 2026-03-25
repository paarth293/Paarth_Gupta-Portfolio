'use client'

import Navbar from '@/components/Navbar'
import { motion } from 'framer-motion'
import { useRef } from 'react'

const CARDS = [
  {
    comment: '// hackathon.participant',
    title: 'Research',
    contract: 'contract Research {',
    fields: [
      { key: 'period',   val: '"2025 – 2026"' },
      { key: 'org',      val: '"Various Platforms & KIET Group of Institutions"' },
      { key: 'tools',    val: '["React", "Node.js", "Agentic AI", "ML"]' },
    ],
    bullets: [
      'Built AI-driven full-stack solutions during multiple hackathons, translating real-world problem statements into functional prototypes within limited timelines.',
      'Applied ML, NLP, and embeddings to develop intelligent systems, improving model performance through structured preprocessing.',
      'Collaborated across teams implementing ML + blockchain + React/Node.js to build scalable projects.',
    ],
  },
  {
    comment: '// community.contributor',
    title: 'TechCommunity',
    contract: 'contract TechCommunity {',
    fields: [
      { key: 'period',   val: '"Sept 2024 – Present"' },
      { key: 'role',     val: '"Tech Community Volunteer + Hackathon Organizer"' },
    ],
    bullets: [
      'Mentor students in Web Development and DSA, providing project guidance and structured learning paths.',
      'Organized multiple hackathons including a national-level event, managing coordination and technical execution.',
    ],
  },
  {
    comment: '// education.record',
    title: 'KIET',
    contract: 'contract KIET {',
    fields: [
      { key: 'degree',   val: '"B.Tech — Computer Science & Engineering"' },
      { key: 'period',   val: '"2024 – 2028"' },
      { key: 'cgpa',     val: '"8.79 / 10"' },
      { key: 'org',      val: '"KIET Group of Institutions, Ghaziabad, UP"' },
    ],
    bullets: [],
  },
]

const cardVariants = {
  hidden:  { opacity: 0, y: 32 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] as [number,number,number,number] },
  }),
}

function SmallCube() {
  return (
    <div style={{ width: 14, height: 14, position: 'relative', transformStyle: 'preserve-3d', transform: 'rotateX(25deg) rotateY(35deg)', flexShrink: 0 }}>
      {(['translateZ(7px)','rotateY(180deg) translateZ(7px)','rotateY(-90deg) translateZ(7px)','rotateY(90deg) translateZ(7px)','rotateX(90deg) translateZ(7px)','rotateX(-90deg) translateZ(7px)'] as const).map((t, i) => (
        <span key={i} style={{ position: 'absolute', inset: 0, background: 'rgba(224,122,95,0.04)', border: '1px solid rgba(224,122,95,0.35)', transform: t }} />
      ))}
    </div>
  )
}

export default function ExperiencePage() {
  const lineRef = useRef(null)

  return (
    <>
      <Navbar />
      <main style={{ position: 'relative', minHeight: '100vh', background: 'transparent', overflow: 'hidden', paddingTop: 100 }}>

        {/* Dot grid — muted blue for technical feel */}
        <div style={{
          position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
          backgroundImage: 'radial-gradient(circle, rgba(108,158,191,0.07) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 900, margin: '0 auto', padding: '0 clamp(1.5rem,5vw,6rem) 6rem' }}>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22,1,0.36,1] }} style={{ marginBottom: '3rem' }}>
            <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.68rem', letterSpacing: '0.3em', color: 'rgba(224,122,95,0.45)', textTransform: 'uppercase', marginBottom: '0.6rem' }}>
              03 / Journey
            </p>
            <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 900, fontSize: 'clamp(2rem,5vw,3.8rem)', color: '#E07A5F', textShadow: '0 0 40px rgba(224,122,95,0.55)', letterSpacing: '0.1em' }}>
              EXPERIENCE.LOG
            </h1>
          </motion.div>

          {/* Timeline + Cards */}
          <div style={{ position: 'relative', paddingLeft: '40px' }}>

            {/* Vertical dashed line — muted blue */}
            <motion.div
              ref={lineRef}
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
              transition={{ duration: 1.2, ease: [0.22,1,0.36,1], delay: 0.3 }}
              style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: 1,
                borderLeft: '1px dashed rgba(108,158,191,0.28)',
                transformOrigin: 'top',
              }}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              {CARDS.map((card, i) => (
                <motion.div
                  key={card.title}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-80px' }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  style={{
                    position: 'relative',
                    background: 'rgba(26,18,16,0.8)',
                    border: '1px solid rgba(224,122,95,0.15)',
                    borderTop: '2px solid #E07A5F',
                    borderRadius: 4,
                    padding: '1.6rem 1.8rem',
                    boxShadow: '0 0 30px rgba(224,122,95,0.04)',
                    cursor: 'default',
                    transition: 'box-shadow 0.3s ease',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 40px rgba(224,122,95,0.1)'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.boxShadow = '0 0 30px rgba(224,122,95,0.04)'
                  }}
                >
                  {/* Cube icon */}
                  <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
                    <SmallCube />
                  </div>

                  {/* Node on timeline — terracotta */}
                  <div style={{
                    position: 'absolute', left: 'calc(-40px - 5px)', top: '1.5rem',
                    width: 10, height: 10, borderRadius: '50%',
                    background: '#E07A5F', boxShadow: '0 0 12px rgba(224,122,95,0.7)',
                  }} />

                  {/* Comment — muted blue for code-comment flavor */}
                  <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.7rem', color: 'rgba(108,158,191,0.55)', fontStyle: 'italic', marginBottom: '0.5rem' }}>
                    {card.comment}
                  </p>

                  {/* Contract block */}
                  <pre style={{ fontFamily: '"Courier New",monospace', fontSize: '0.82rem', lineHeight: 1.9, margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                    <span style={{ color: '#E07A5F' }}>{card.contract}{'\n'}</span>
                    {card.fields.map(f => (
                      <span key={f.key}>
                        {'  '}<span style={{ color: '#FFB74D' }}>{f.key}:</span>
                        {'   '}<span style={{ color: '#EDEDED' }}>{f.val}</span>{'\n'}
                      </span>
                    ))}
                    {card.bullets.length > 0 && '\n'}
                    {card.bullets.map((b, bi) => (
                      <span key={bi}>
                        {'  '}<span style={{ color: '#E07A5F' }}>→</span>
                        {' '}<span style={{ color: 'rgba(237,237,237,0.55)', fontFamily: 'Inter, sans-serif', fontStyle: 'normal' }}>{b}</span>{'\n'}
                      </span>
                    ))}
                    <span style={{ color: '#E07A5F' }}>{'}'}</span>
                  </pre>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </>
  )
}

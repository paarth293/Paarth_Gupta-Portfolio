'use client'

import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { useTypewriter } from './useTypewriter'
import styles from './Hero.module.css'

const ParticleCanvas = dynamic(() => import('./ParticleCanvas'), { ssr: false })

const STATS = [
  'B.Tech CSE · KIET Ghaziabad · CGPA 8.79',
  '10+ Projects · from AI Agents to DeFi Dashboards',
  '2 Hackathons · 1 obsession: systems that actually ship',
]

export default function Hero() {
  const typed  = useTypewriter()
  const router = useRouter()

  return (
    <section className={styles.hero}>
      <ParticleCanvas />
      <div className={styles.bgOverlay} />

      <div className={styles.inner}>

        {/* ── LEFT column ──────────────────── */}
        <div className={styles.left}>

          <p className={styles.codeTag}>
            <span className={styles.codePrefix}>&gt;_</span>{' '}
            <span className={styles.codeFn}>paarth.gupta()</span>
          </p>

          <div className={styles.nameBlock}>
            <div className={styles.nameRow}>
              <span className={styles.nameWhite}>PAARTH</span>
              <span className={styles.nameCyan}>GUPTA</span>
            </div>
            <svg className={styles.nameUnderline} height="8" viewBox="0 0 400 8" fill="none">
              <path d="M0 4 Q100 1 200 4 Q300 7 400 4" stroke="url(#ugrad)" strokeWidth="1.5" fill="none" />
              <defs>
                <linearGradient id="ugrad" x1="0" y1="0" x2="400" y2="0">
                  <stop offset="0%"   stopColor="#E07A5F" />
                  <stop offset="55%"  stopColor="#FFB74D" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className={styles.roleRow}>
            <span className={styles.roleArrow}>&gt;</span>
            <span className={styles.roleText}>{typed}</span>
            <span className={styles.caret} />
          </div>

          <div className={styles.initSep}>
            <div className={styles.sepLine} />
            <span className={styles.sepText}>init()</span>
            <div className={styles.sepLine} />
          </div>

          <p className={styles.bio}>
            I&apos;m Paarth. I build{' '}
            <span className={styles.bioCyan}>backend systems</span> and push into{' '}
            <span className={styles.bioCyan}>DeFi protocols</span>. Right now I&apos;m excited
            about <span className={styles.bioWhite}>AI agents on-chain</span> — building at the
            edge of what&apos;s possible.
          </p>

          <ul className={styles.stats}>
            {STATS.map((s) => (
              <li key={s} className={styles.statItem}>
                <span className={styles.statArrow}>→</span>
                <span className={styles.statText}>{s}</span>
              </li>
            ))}
          </ul>

          <div className={styles.btns}>
            <button
              className={styles.btnFilled}
              onClick={() => router.push('/projects')}
            >
              Explore Work <span className={styles.btnArrow}>→</span>
            </button>
            <button
              className={styles.btnOutline}
              onClick={() => window.open('https://drive.google.com/your-resume-link', '_blank')}
            >
              Download Resume
            </button>
          </div>

        </div>

        {/* ── RIGHT column — CSS 3D cube ──── */}
        <div className={styles.right}>
          <div className={styles.sceneWrap}>
            <div className={styles.orbitRing} />
            <div className={styles.cubeWrapper}>
              <div className={styles.cube}>
                <div className={`${styles.face} ${styles.faceF}`} />
                <div className={`${styles.face} ${styles.faceB}`} />
                <div className={`${styles.face} ${styles.faceL}`} />
                <div className={`${styles.face} ${styles.faceR}`} />
                <div className={`${styles.face} ${styles.faceTop}`} />
                <div className={`${styles.face} ${styles.faceBot}`} />
              </div>
            </div>
            <p className={styles.cubeTag}>&lt;PG /&gt;</p>
          </div>
        </div>

      </div>
    </section>
  )
}

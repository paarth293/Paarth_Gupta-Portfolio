'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'
import Navbar from '@/components/Navbar'

// ─── Data ───────────────────────────────────────────────────────────────────
const SKILLS = [
  { id: 'react',      label: 'React',       group: 'frontend',    pos: [-2.5,  1.2,  0.8] as [number,number,number] },
  { id: 'nextjs',     label: 'Next.js',     group: 'frontend',    pos: [-1.8, -0.5,  1.5] as [number,number,number] },
  { id: 'typescript', label: 'TypeScript',  group: 'frontend',    pos: [-3.2, -0.2, -0.5] as [number,number,number] },
  { id: 'nodejs',     label: 'Node.js',     group: 'backend',     pos: [ 0.2,  1.8,  0.5] as [number,number,number] },
  { id: 'express',    label: 'Express.js',  group: 'backend',     pos: [ 1.0,  0.4,  1.8] as [number,number,number] },
  { id: 'mongodb',    label: 'MongoDB',     group: 'backend',     pos: [ 0.8, -1.2,  0.9] as [number,number,number] },
  { id: 'fastapi',    label: 'FastAPI',     group: 'backend',     pos: [ 1.8, -0.3, -1.2] as [number,number,number] },
  { id: 'solidity',   label: 'Solidity',    group: 'blockchain',  pos: [ 2.8,  1.5, -0.8] as [number,number,number] },
  { id: 'rust',       label: 'Rust',        group: 'blockchain',  pos: [ 3.5,  0.2,  0.5] as [number,number,number] },
  { id: 'anchor',     label: 'Anchor',      group: 'blockchain',  pos: [ 2.2, -1.0, -1.8] as [number,number,number] },
  { id: 'langchain',  label: 'LangChain',   group: 'ai',          pos: [-0.5,  2.5, -1.5] as [number,number,number] },
  { id: 'python',     label: 'Python',      group: 'ai',          pos: [-1.2,  1.0, -2.2] as [number,number,number] },
  { id: 'gemini',     label: 'Gemini API',  group: 'ai',          pos: [ 0.5,  2.0, -2.5] as [number,number,number] },
  { id: 'java',       label: 'Java',        group: 'core',        pos: [-2.0, -1.8,  0.2] as [number,number,number] },
  { id: 'dsa',        label: 'DSA',         group: 'core',        pos: [-0.8, -2.2, -0.5] as [number,number,number] },
  { id: 'sql',        label: 'SQL',         group: 'core',        pos: [ 0.3, -2.5,  1.2] as [number,number,number] },
]

const CONNECTIONS = [
  ['react','nextjs'],['react','typescript'],['nextjs','nodejs'],
  ['nodejs','express'],['nodejs','mongodb'],['express','fastapi'],
  ['solidity','rust'],['rust','anchor'],['solidity','anchor'],
  ['langchain','python'],['langchain','gemini'],['python','fastapi'],
  ['java','dsa'],['java','sql'],['dsa','mongodb'],
  ['react','nodejs'],['typescript','nodejs'],['python','gemini'],
]

const GROUP_COLORS: Record<string, number> = {
  frontend:   0xE07A5F,
  backend:    0x8ABF7F,
  blockchain: 0xFFB74D,
  ai:         0xFF8C69,
  core:       0x6C9EBF,
}

const GROUP_CSS: Record<string, string> = {
  frontend:   '#E07A5F',
  backend:    '#8ABF7F',
  blockchain: '#FFB74D',
  ai:         '#FF8C69',
  core:       '#6C9EBF',
}

const SKILL_DESCS: Record<string, string> = {
  react:      'Component-driven UI architecture',
  nextjs:     'SSR, SSG & App Router expert',
  typescript: 'Type-safe codebases at scale',
  nodejs:     'Backend APIs & real-time services',
  express:    'RESTful API design',
  mongodb:    'Document DB & aggregation pipelines',
  fastapi:    'High-performance Python APIs',
  solidity:   'EVM smart contract development',
  rust:       'Systems-level + Solana programs',
  anchor:     'Solana program framework',
  langchain:  'RAG, chains & AI agent pipelines',
  python:     'ML, embeddings & data processing',
  gemini:     'Multimodal AI integration',
  java:       'Core CS & backend foundations',
  dsa:        'Algorithms & problem solving',
  sql:        'Relational DB queries & design',
}

function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function hexAvg(a: number, b: number) {
  const r = Math.round(((a >> 16 & 0xFF) + (b >> 16 & 0xFF)) / 2)
  const g = Math.round(((a >>  8 & 0xFF) + (b >>  8 & 0xFF)) / 2)
  const bl= Math.round(((a       & 0xFF) + (b       & 0xFF)) / 2)
  return (r << 16) | (g << 8) | bl
}

export default function SkillsPage() {
  const mountRef   = useRef<HTMLDivElement>(null)
  const [hoveredSkill, setHoveredSkill] = useState<{ label: string; group: string; desc: string; x: number; y: number } | null>(null)

  useEffect(() => {
    if (!mountRef.current) return
    const el: HTMLDivElement = mountRef.current

    // Scene
    const W = el.clientWidth, H = el.clientHeight
    const scene    = new THREE.Scene()
    // Transparent background so global StarryBackground shows through


    const camera   = new THREE.PerspectiveCamera(50, W / H, 0.1, 100)
    camera.position.set(0, 0, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(W, H)
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // CSS2D label renderer (overlaid on top of WebGL canvas)
    const labelRenderer = new CSS2DRenderer()
    labelRenderer.setSize(W, H)
    labelRenderer.domElement.style.position = 'absolute'
    labelRenderer.domElement.style.top = '0'
    labelRenderer.domElement.style.left = '0'
    labelRenderer.domElement.style.pointerEvents = 'none'
    labelRenderer.domElement.style.overflow = 'visible'
    el.appendChild(labelRenderer.domElement)

    const ambLight = new THREE.AmbientLight(0x404060, 1.2)
    const dirLight = new THREE.DirectionalLight(0xddf8ff, 1.5)
    dirLight.position.set(5, 8, 6)
    scene.add(ambLight, dirLight)

    // BG particles
    const bgGeo  = new THREE.BufferGeometry()
    const bgPts  = new Float32Array(400 * 3)
    for (let i = 0; i < 400; i++) {
      bgPts[i*3]   = (Math.random()-0.5)*20
      bgPts[i*3+1] = (Math.random()-0.5)*20
      bgPts[i*3+2] = (Math.random()-0.5)*20 - 5
    }
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPts, 3))
    const bgMat  = new THREE.PointsMaterial({ color: 0xE07A5F, size: 0.04, transparent: true, opacity: 0.06 })
    scene.add(new THREE.Points(bgGeo, bgMat))

    // Group for all skill nodes
    const group = new THREE.Group()
    scene.add(group)

    // Build cubes
    const cubeRefs: Array<{
      mesh: THREE.Mesh; edges: THREE.LineSegments; hit: THREE.Mesh;
      rotSpeed: number; group: string; idx: number;
    }> = []

    SKILLS.forEach((sk, idx) => {
      const col = GROUP_COLORS[sk.group]
      const cssCol = GROUP_CSS[sk.group]
      const mat = new THREE.MeshStandardMaterial({
        color: 0x111118, transparent: true, opacity: 0.75,
        roughness: 0.2, metalness: 0.9,
        emissive: new THREE.Color(col), emissiveIntensity: 0.15,
      })
      const geo  = new THREE.BoxGeometry(0.32, 0.32, 0.32)
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.set(...sk.pos)

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.9 })
      )
      mesh.add(edges)
      group.add(mesh)

      // CSS2D label — always faces camera, always visible
      const labelDiv = document.createElement('div')
      labelDiv.textContent = sk.label
      labelDiv.style.cssText = [
        `color: ${cssCol}`,
        'font-family: "Courier New", monospace',
        'font-size: 10px',
        'font-weight: 700',
        'letter-spacing: 0.08em',
        'white-space: nowrap',
        'padding: 2px 6px',
        'border-radius: 2px',
        `background: rgba(10,10,15,0.72)`,
        `border: 1px solid ${cssCol}44`,
        `text-shadow: 0 0 8px ${cssCol}88`,
        'backdrop-filter: blur(4px)',
        'pointer-events: none',
        'user-select: none',
        'transition: opacity 0.2s ease',
        'line-height: 1.4',
      ].join(';')
      const labelObj = new CSS2DObject(labelDiv)
      // Position label slightly below the cube centre
      labelObj.position.set(0, -0.30, 0)
      mesh.add(labelObj)

      // Invisible hit box
      const hitGeo = new THREE.BoxGeometry(0.55, 0.55, 0.55)
      const hitMat = new THREE.MeshBasicMaterial({ visible: false })
      const hit    = new THREE.Mesh(hitGeo, hitMat)
      hit.position.set(...sk.pos)
      group.add(hit)

      cubeRefs.push({ mesh, edges, hit, rotSpeed: 0.3 + Math.random() * 0.5, group: sk.group, idx })
    })

    // Build connections
    const lineRefs: Array<{
      line: THREE.LineSegments;
      idxA: number; idxB: number;
    }> = []

    CONNECTIONS.forEach(([a, b]) => {
      const idxA = SKILLS.findIndex(s => s.id === a)
      const idxB = SKILLS.findIndex(s => s.id === b)
      if (idxA < 0 || idxB < 0) return
      const colA = GROUP_COLORS[SKILLS[idxA].group]
      const colB = GROUP_COLORS[SKILLS[idxB].group]
      const col  = hexAvg(colA, colB)
      const pts  = [
        new THREE.Vector3(...SKILLS[idxA].pos),
        new THREE.Vector3(...SKILLS[idxB].pos),
      ]
      const geo  = new THREE.BufferGeometry().setFromPoints(pts)
      const mat  = new THREE.LineDashedMaterial({ color: col, transparent: true, opacity: 0.25, dashSize: 0.08, gapSize: 0.05 })
      const line = new THREE.LineSegments(geo, mat)
      line.computeLineDistances()
      group.add(line)
      lineRefs.push({ line, idxA, idxB })
    })

    // Interaction state
    let autoRotate  = true
    let mouseDown   = false
    let lastMx = 0, lastMy = 0
    let hovIdx = -1
    const scaleTargets = new Array(SKILLS.length).fill(1)

    const raycaster = new THREE.Raycaster()
    const pointer   = new THREE.Vector2()

    function onMouseMove(e: MouseEvent) {
      const rect = el.getBoundingClientRect()
      pointer.x =  ((e.clientX - rect.left)  / rect.width)  * 2 - 1
      pointer.y = -((e.clientY - rect.top)   / rect.height) * 2 + 1

      if (mouseDown) {
        const dx = e.clientX - lastMx
        const dy = e.clientY - lastMy
        group.rotation.y += dx * 0.008
        group.rotation.x  = Math.max(-0.6, Math.min(0.6, group.rotation.x + dy * 0.008))
        lastMx = e.clientX; lastMy = e.clientY
        autoRotate = false
      }

      // Raycast hit boxes
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(cubeRefs.map(c => c.hit))
      if (hits.length > 0) {
        const worldPos = hits[0].object.position.clone()
        const hitObj   = hits[0].object
        const found    = cubeRefs.findIndex(c => c.hit === hitObj)
        hovIdx = found
        const sk       = SKILLS[found]
        const projected = worldPos.clone().project(camera)
        const cx = (projected.x * 0.5 + 0.5) * W
        const cy = (projected.y * -0.5 + 0.5) * H
        setHoveredSkill({ label: sk.label, group: sk.group, desc: SKILL_DESCS[sk.id] ?? '', x: cx, y: cy })
        autoRotate = false
      } else {
        hovIdx = -1
        setHoveredSkill(null)
        if (!mouseDown) autoRotate = true
      }
    }

    function onMouseDown(e: MouseEvent) { mouseDown = true; lastMx = e.clientX; lastMy = e.clientY; autoRotate = false }
    function onMouseUp() { mouseDown = false; autoRotate = true }

    el.addEventListener('mousemove', onMouseMove)
    el.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)

    let rafId: number
    function animate() {
      rafId = requestAnimationFrame(animate)

      cubeRefs.forEach((cr, i) => {
        const isHov = i === hovIdx
        scaleTargets[i] = isHov ? 1.25 : 1
        const cs = cr.mesh.scale.x
        const ns = lerp(cs, scaleTargets[i], 0.1)
        cr.mesh.scale.setScalar(ns)

        const mat = cr.mesh.material as THREE.MeshStandardMaterial
        mat.emissiveIntensity = lerp(mat.emissiveIntensity, isHov ? 0.7 : 0.15, 0.1)
        const edgeMat = cr.edges.material as THREE.LineBasicMaterial
        edgeMat.opacity = lerp(edgeMat.opacity, isHov ? 1.0 : 0.9, 0.1)

        // Pulse label opacity on hover
        const labelEl = cr.mesh.children.find(c => c instanceof CSS2DObject) as CSS2DObject | undefined
        if (labelEl?.element) {
          ;(labelEl.element as HTMLElement).style.opacity = isHov ? '1' : '0.75'
          ;(labelEl.element as HTMLElement).style.fontSize = isHov ? '11px' : '10px'
        }

        cr.mesh.rotation.y += 0.003 * cr.rotSpeed
      })

      lineRefs.forEach(lr => {
        const isActive = lr.idxA === hovIdx || lr.idxB === hovIdx
        const mat = lr.line.material as THREE.LineDashedMaterial
        mat.opacity = lerp(mat.opacity, isActive ? 0.85 : 0.25, 0.08)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (isActive) (mat as any).dashOffset -= 0.02
      })

      if (autoRotate) group.rotation.y += 0.003

      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
    }
    animate()

    function onResize() {
      const W2 = el.clientWidth, H2 = el.clientHeight
      camera.aspect = W2 / H2
      camera.updateProjectionMatrix()
      renderer.setSize(W2, H2)
      labelRenderer.setSize(W2, H2)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(rafId)
      el.removeEventListener('mousemove', onMouseMove)
      el.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
      if (el.contains(labelRenderer.domElement)) el.removeChild(labelRenderer.domElement)
    }
  }, [])

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', background: 'transparent', overflow: 'hidden' }}>
      <Navbar />

      {/* Three.js mount */}
      <div ref={mountRef} style={{ position: 'absolute', inset: 0 }} />

      {/* HUD overlay */}
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10, pointerEvents: 'none', padding: '80px clamp(1.5rem,5vw,6rem) 0' }}>
        <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.68rem', letterSpacing: '0.3em', color: 'rgba(224,122,95,0.45)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
          02 / Capabilities
        </p>
        <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontWeight: 700, fontSize: 'clamp(2rem,4vw,3.5rem)', color: '#E07A5F', textShadow: '0 0 40px rgba(224,122,95,0.6), 0 0 80px rgba(224,122,95,0.2)', letterSpacing: '0.12em', marginBottom: '0.3rem' }}>
          SKILLS.NETWORK
        </h1>
        <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.7rem', color: 'rgba(243,244,246,0.3)', letterSpacing: '0.12em' }}>
          drag to explore · hover to inspect
        </p>
      </div>

      {/* Legend */}
      <div style={{ position: 'fixed', bottom: '2.5rem', left: 'clamp(1.5rem,5vw,6rem)', zIndex: 10, pointerEvents: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {Object.entries(GROUP_CSS).map(([g, c]) => (
          <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: c, boxShadow: `0 0 8px ${c}88`, flexShrink: 0 }} />
            <span style={{ fontFamily: '"Courier New",monospace', fontSize: '0.65rem', color: 'rgba(243,244,246,0.4)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{g}</span>
          </div>
        ))}
      </div>

      {/* Hover tooltip */}
      {hoveredSkill && (
        <div style={{
          position: 'fixed',
          left: Math.min(hoveredSkill.x + 16, window.innerWidth - 200),
          top:  Math.max(hoveredSkill.y - 60, 70),
          zIndex: 20, pointerEvents: 'none',
          background: 'rgba(17,17,24,0.92)',
          border: `1px solid ${GROUP_CSS[hoveredSkill.group]}44`,
          borderRadius: 4, padding: '10px 14px',
          backdropFilter: 'blur(12px)',
          boxShadow: `0 0 20px ${GROUP_CSS[hoveredSkill.group]}22`,
          maxWidth: 180,
        }}>
          <p style={{ fontFamily: 'Orbitron, sans-serif', fontSize: '0.75rem', color: GROUP_CSS[hoveredSkill.group], marginBottom: 4, fontWeight: 700 }}>{hoveredSkill.label}</p>
          <p style={{ fontFamily: '"Courier New",monospace', fontSize: '0.65rem', color: 'rgba(243,244,246,0.5)', lineHeight: 1.5 }}>{hoveredSkill.desc}</p>
        </div>
      )}
    </div>
  )
}

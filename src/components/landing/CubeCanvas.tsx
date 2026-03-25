'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import * as THREE from 'three'
import { useStore } from '@/lib/store'
import {
  COLOR_BG, COLOR_EMISSIVE, COLOR_AMB, COLOR_KEY,
  SECTIONS, LW, LD, LH, LIFT, NG,
  H_SLICES, D_PER_SL, TDOTS,
  CAM_POS, CAM_FOV, restY, hourglassR,
  SECTION_ROUTES, LAYER_COLORS,
  type SectionName,
} from '@/lib/sceneConfig'

function lerp(a: number, b: number, t: number) { return a + (b - a) * t }
function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)) }
function eL(c: number, t: number, s: number, dt: number) { return lerp(c, t, 1 - Math.exp(-s * dt)) }

interface LayerObj {
  mesh: THREE.Mesh; edges: THREE.LineSegments
  hitMesh: THREE.Mesh; ry: number; y: number; hT: number
}

export default function CubeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const router    = useRouter()
  const routerRef = useRef(router)
  useEffect(() => { routerRef.current = router }, [router])

  const getStore = useStore.getState

  useEffect(() => {
    useStore.getState().setTransitioning(false)
    useStore.getState().setHoveredLayer(-1)
    Object.values(SECTION_ROUTES).forEach(route => routerRef.current.prefetch(route))

    const canvas = canvasRef.current!

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(innerWidth, innerHeight)
    renderer.setClearColor(0x000000, 0) // transparent

    const scene  = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(CAM_FOV, innerWidth / innerHeight, 0.1, 200)
    camera.position.set(...CAM_POS)
    camera.lookAt(0, 0, 0)

    scene.add(new THREE.AmbientLight(0x202025, 3))
    const kL = new THREE.DirectionalLight(0xFFFFFF, 1.5); kL.position.set(3, 8, 5); scene.add(kL)
    const rL = new THREE.DirectionalLight(0x404050, 2.0); rL.position.set(-5, 0, -4); scene.add(rL)

    const visGroup = new THREE.Group()
    const hitGroup = new THREE.Group()
    scene.add(visGroup); scene.add(hitGroup)

    const layers: LayerObj[] = SECTIONS.map((lbl, i) => {
      const ry = restY(i)
      const isTop = (i === SECTIONS.length - 1)
      const layerColor = LAYER_COLORS[i]

      // ALL LAYERS: Solid dark top, glowing vibrant sides
      const topMat = new THREE.MeshStandardMaterial({
        color: 0x111111, roughness: 0.1, metalness: 0.8
      })
      const sideMat = new THREE.MeshStandardMaterial({
        color: layerColor, emissive: layerColor, emissiveIntensity: 0.8,
        roughness: 0.2, metalness: 0.1
      })
      const mats = [sideMat, sideMat, topMat, topMat, sideMat, sideMat]
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, LD), mats)

      mesh.position.y = ry; visGroup.add(mesh)

      // EDGES: Subtle borders that brighten on hover
      const edgeColor = 0xFFFFFF // Base white for all, adjust opacity
      const edgeOpacity = 0.5 
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(LW, LH, LD)),
        new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: edgeOpacity })
      )
      edges.position.y = ry; visGroup.add(edges)

      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(LW * 1.5, LH * 1.5, LD * 1.5),
        new THREE.MeshBasicMaterial({ visible: false })
      )
      hitMesh.position.y = ry
      hitMesh.userData   = { idx: i, lbl }
      hitGroup.add(hitMesh)

      return { mesh, edges, hitMesh, ry, y: ry, hT: 0 }
    })

    // Dot pipes
    const pipeOri   = new Float32Array(TDOTS * 3)
    const pipeCur   = new Float32Array(TDOTS * 3)
    const pipeGap   = new Uint8Array(TDOTS)
    const pGeo  = new THREE.BufferGeometry()
    pGeo.setAttribute('position', new THREE.BufferAttribute(pipeCur, 3))
    const pMat = new THREE.PointsMaterial({
      color: 0x6C9EBF, size: 0.04, transparent: true,
      opacity: 0, sizeAttenuation: true, depthWrite: false,
    })
    visGroup.add(new THREE.Points(pGeo, pMat))

    let hgRot = 0
    function buildOri(rot = 0) {
      let idx = 0
      for (let g = 0; g < NG; g++) {
        const yBot = layers[g].y   + LH / 2
        const yTop = layers[g+1].y - LH / 2
        const span = Math.max(yTop - yBot, 0.001)
        for (let si = 0; si < H_SLICES; si++) {
          const t = si / (H_SLICES - 1)
          const y = yBot + t * span
          const r = hourglassR(t)
          for (let di = 0; di < D_PER_SL; di++) {
            const a = (di / D_PER_SL) * Math.PI * 2 + (si % 2) * (Math.PI / D_PER_SL) + rot
            pipeOri[idx*3]   = Math.cos(a) * r
            pipeOri[idx*3+1] = y
            pipeOri[idx*3+2] = Math.sin(a) * r
            pipeGap[idx] = g; idx++
          }
        }
      }
    }
    buildOri(); pipeCur.set(pipeOri)

    let idleRotY  = 0
    let burstOn   = false
    const burstTgt = new Float32Array(TDOTS * 3)
    let burstT0 = 0
    const gOp = new Float32Array(NG)
    
    // Track transition state visually
    const transitionData = { active: false, t: 0 }

    const ndcMouse = new THREE.Vector2(999, 999)
    const rc = new THREE.Raycaster()

    function onMouseMove(e: MouseEvent) {
      ndcMouse.set(
        (e.clientX / innerWidth)  *  2 - 1,
        -((e.clientY / innerHeight) * 2 - 1)
      )
      if (getStore().transitioning) return
      rc.setFromCamera(ndcMouse, camera)
      const hits = rc.intersectObjects(layers.map(l => l.hitMesh))
      if (hits.length) {
        useStore.getState().setHoveredLayer((hits[0].object.userData as { idx: number }).idx)
      } else {
        useStore.getState().setHoveredLayer(-1)
      }
    }

    function onClick() {
      const { transitioning, hoveredLayer } = getStore()
      if (transitioning || hoveredLayer < 0) return
      enterSection(SECTIONS[hoveredLayer] as SectionName)
    }

    function onResize() {
      camera.aspect = innerWidth / innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(innerWidth, innerHeight)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('click',     onClick)
    window.addEventListener('resize',    onResize)

    function triggerBurst() {
      for (let i = 0; i < TDOTS; i++) {
        const x = pipeCur[i*3], y = pipeCur[i*3+1], z = pipeCur[i*3+2]
        const L = Math.sqrt(x*x + y*y + z*z) || 1
        const m = 5 + Math.random() * 7
        burstTgt[i*3]   = x/L*m + (Math.random() - 0.5) * 3
        burstTgt[i*3+1] = y/L*m + (Math.random() - 0.5) * 4
        burstTgt[i*3+2] = z/L*m + (Math.random() - 0.5) * 3
      }
      burstT0 = performance.now(); burstOn = true
    }

    function enterSection(name: SectionName) {
      useStore.getState().setTransitioning(true)
      triggerBurst()
      // Allow the 3D animation to complete before Next.js routing blocks the main thread
      // This prevents the "frozen" look during dev-mode compilation.
      setTimeout(() => routerRef.current.push(SECTION_ROUTES[name]), 400)
    }

    const clock = new THREE.Clock()
    function animate() {
      const dt  = Math.min(clock.getDelta(), 0.05)
      const { hoveredLayer } = getStore()

      if (hoveredLayer < 0) idleRotY += dt * (Math.PI * 2 / 16)
      visGroup.rotation.y = eL(visGroup.rotation.y, idleRotY, 3, dt)
      hitGroup.rotation.copy(visGroup.rotation)
      hitGroup.position.copy(visGroup.position)

      layers.forEach((l, i) => { l.hT = eL(l.hT, i === hoveredLayer ? 1 : 0, 15, dt) })
      const aHT = hoveredLayer >= 0 ? layers[hoveredLayer].hT : 0

      layers.forEach((l, i) => {
        const isH = i === hoveredLayer
        const isTop = (i === SECTIONS.length - 1)
        const off = (hoveredLayer >= 0 && i >= hoveredLayer) ? aHT * LIFT : 0
        l.y = eL(l.y, l.ry + off, 18, dt)

        l.mesh.position.y    = l.y
        l.edges.position.y   = l.y
        
        const edgesMat = l.edges.material as THREE.LineBasicMaterial
        // Brighten hovered layer edges and tint them with the layer color
        const targetColor = isH ? new THREE.Color(LAYER_COLORS[i]) : new THREE.Color(0xFFFFFF)
        const targetOpacity = isH ? 1.0 : 0.5
        edgesMat.color.lerp(targetColor, dt * 10)
        edgesMat.opacity = lerp(edgesMat.opacity, targetOpacity, dt * 10)
      })

      for (let g = 0; g < NG; g++) {
        const want = (hoveredLayer === g || hoveredLayer === g+1) ? 1.0 : 0.18
        gOp[g] = eL(gOp[g], want, 8, dt)
      }
      const maxOp = Math.max(gOp[0], gOp[1], gOp[2], gOp[3])
      if (!burstOn) pMat.opacity  = eL(pMat.opacity,  maxOp * 0.88, 6, dt)

      hgRot += dt * 0.35
      buildOri(hgRot)

      if (!burstOn) {
        const mvp = new THREE.Matrix4()
        mvp.multiplyMatrices(camera.projectionMatrix, new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, visGroup.matrixWorld))
        const e = mvp.elements
        const NDC_R = 0.22, FORCE = 0.72

        for (let i = 0; i < TDOTS; i++) {
          const g  = pipeGap[i]
          const ox = pipeOri[i*3], oy = pipeOri[i*3+1], oz = pipeOri[i*3+2]
          const cx = pipeCur[i*3], cy = pipeCur[i*3+1], cz = pipeCur[i*3+2]
          const isA = hoveredLayer === g || hoveredLayer === g + 1
          let rx = 0, ry = 0, rz = 0

          if (isA) {
            const vx = e[0]*ox + e[4]*oy + e[8]*oz  + e[12]
            const vy = e[1]*ox + e[5]*oy + e[9]*oz  + e[13]
            const vw = e[3]*ox + e[7]*oy + e[11]*oz + e[15]
            const nx = vx/vw, ny = vy/vw
            const sdx = nx - ndcMouse.x, sdy = ny - ndcMouse.y
            const sd  = Math.sqrt(sdx*sdx + sdy*sdy)
            if (sd < NDC_R && sd > 1e-4) {
              const f   = Math.pow(1 - sd/NDC_R, 1.5) * FORCE
              const wL  = Math.sqrt(ox*ox + oz*oz) || 1
              rx = (ox/wL)*f + (sdx/sd)*f*0.3
              rz = (oz/wL)*f - (sdy/sd)*f*0.3
            }
          }

          pipeCur[i*3]   = eL(cx, ox+rx, 10, dt)
          pipeCur[i*3+1] = eL(cy, oy+ry, 10, dt)
          pipeCur[i*3+2] = eL(cz, oz+rz, 10, dt)
        }
        pGeo.attributes.position.needsUpdate  = true
      }

      if (burstOn) {
         const now = performance.now()
         const t    = clamp((now - burstT0) / 250, 0, 1) // faster burst zoom
         const ease = 1 - Math.pow(1 - t, 3)
         pMat.opacity  = (1 - t) * 0.9
         for (let i = 0; i < TDOTS; i++) {
           pipeCur[i*3]   = lerp(pipeOri[i*3],   burstTgt[i*3],   ease)
           pipeCur[i*3+1] = lerp(pipeOri[i*3+1], burstTgt[i*3+1], ease)
           pipeCur[i*3+2] = lerp(pipeOri[i*3+2], burstTgt[i*3+2], ease)
         }
         pGeo.attributes.position.needsUpdate = true

         transitionData.t = eL(transitionData.t, 1, 20, dt) // faster zoom tracking
         visGroup.position.z = lerp(0, 8, transitionData.t) 
      }

      renderer.render(scene, camera)
    }

    renderer.setAnimationLoop(animate)

    return () => {
      renderer.setAnimationLoop(null)
      renderer.dispose()
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('click',     onClick)
      window.removeEventListener('resize',    onResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', display: 'block', pointerEvents: 'none' }}
    />
  )
}

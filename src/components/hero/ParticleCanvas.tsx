'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ParticleCanvas() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // ── Scene setup ──────────────────────────────────────────────
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      75,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 5

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    // ── Grid lines — cool deep blue/purple receding floor grid ──
    const gridHelper = new THREE.GridHelper(40, 28, 0x1A1B2E, 0x121324)
    gridHelper.position.y = -3
    gridHelper.rotation.x = Math.PI * 0.08
    scene.add(gridHelper)

    // ── Floating dot particles ───────────────────────────────────
    const particleCount = 120
    const positions = new Float32Array(particleCount * 3)
    const velocities: { x: number; y: number; z: number }[] = []
    const opacities = new Float32Array(particleCount)

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 20
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8
      opacities[i] = Math.random()
      velocities.push({
        x: (Math.random() - 0.5) * 0.002,
        y: Math.random() * 0.003 + 0.001,
        z: (Math.random() - 0.5) * 0.001,
      })
    }

    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    // Mix of cool blue/purple particles to contrast with terracotta
    const particleMat = new THREE.PointsMaterial({
      color: 0x8DAFCF,
      size: 0.04,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
    })

    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // ── Small orbiting rings (muted blue — technical feel) ───────
    const ringGroup = new THREE.Group()
    ringGroup.position.set(3.2, 0, 0)

    const ringDefs = [
      { radius: 1.8, tube: 0.006, opacity: 0.12, color: 0x6C9EBF },
      { radius: 1.3, tube: 0.008, opacity: 0.20, color: 0x6C9EBF },
      { radius: 0.85, tube: 0.01,  opacity: 0.32, color: 0x8DAFCF },
    ]

    ringDefs.forEach(({ radius, tube, opacity, color }, i) => {
      const geo = new THREE.TorusGeometry(radius, tube, 8, 80)
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
      })
      const ring = new THREE.Mesh(geo, mat)
      ring.rotation.x = (i * Math.PI) / 4
      ring.rotation.y = (i * Math.PI) / 6
      ringGroup.add(ring)
    })

    // Center glowing sphere
    const sphereGeo = new THREE.SphereGeometry(0.22, 32, 32)
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x6C9EBF,
      transparent: true,
      opacity: 0.12,
      wireframe: true,
    })
    const sphere = new THREE.Mesh(sphereGeo, sphereMat)
    ringGroup.add(sphere)

    // Bright center dot — soft purple contrast
    const dotGeo = new THREE.SphereGeometry(0.06, 16, 16)
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x9D4EDD })
    const dot = new THREE.Mesh(dotGeo, dotMat)
    ringGroup.add(dot)

    scene.add(ringGroup)

    // ── Stacked cube layers — cool silver/blue edges ─────────────
    const cubeGroup = new THREE.Group()
    cubeGroup.position.set(4.5, -2.8, 0)
    cubeGroup.rotation.set(0.3, -0.4, 0.15)

    for (let i = 0; i < 4; i++) {
      const w = 1.4 - i * 0.12
      const geo = new THREE.BoxGeometry(w, 0.12, w)
      const edges = new THREE.EdgesGeometry(geo)
      const mat = new THREE.LineBasicMaterial({
        color: 0x8892B0,
        transparent: true,
        opacity: 0.4 - i * 0.08,
      })
      const wireframe = new THREE.LineSegments(edges, mat)
      wireframe.position.y = i * 0.22
      cubeGroup.add(wireframe)
    }

    scene.add(cubeGroup)

    // ── Mouse parallax ───────────────────────────────────────────
    const mouse = { x: 0, y: 0 }
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth  - 0.5) * 2
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', handleMouseMove)

    // ── Resize ───────────────────────────────────────────────────
    const handleResize = () => {
      if (!mount) return
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', handleResize)

    // ── Animation loop ───────────────────────────────────────────
    let frameId: number
    const clock = new THREE.Clock()

    const animate = () => {
      frameId = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Particle drift
      const pos = particleGeo.attributes.position.array as Float32Array
      for (let i = 0; i < particleCount; i++) {
        pos[i * 3]     += velocities[i].x
        pos[i * 3 + 1] += velocities[i].y
        pos[i * 3 + 2] += velocities[i].z

        if (pos[i * 3 + 1] > 7) {
          pos[i * 3 + 1] = -7
          pos[i * 3]     = (Math.random() - 0.5) * 20
        }
      }
      particleGeo.attributes.position.needsUpdate = true
      particleMat.opacity = 0.4 + Math.sin(t * 0.5) * 0.08

      // Ring rotation
      ringGroup.children.forEach((child, i) => {
        child.rotation.x += 0.003 * (i % 2 === 0 ? 1 : -1)
        child.rotation.y += 0.002 * (i % 2 === 0 ? -1 : 1)
        child.rotation.z += 0.001
      })

      // Cube slow rotation
      cubeGroup.rotation.y += 0.003
      cubeGroup.rotation.x = 0.3 + Math.sin(t * 0.4) * 0.05

      // Mouse parallax — subtle camera drift
      camera.position.x += (mouse.x * 0.3 - camera.position.x) * 0.04
      camera.position.y += (-mouse.y * 0.2 - camera.position.y) * 0.04
      camera.lookAt(scene.position)

      // Grid subtle scroll feel
      gridHelper.position.z = ((t * 0.15) % 1.33)

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div
      ref={mountRef}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  )
}

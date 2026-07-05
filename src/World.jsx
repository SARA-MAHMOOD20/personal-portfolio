import * as THREE from 'three'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll, Stars, Html, Float } from '@react-three/drei'
import { isMobile, OFFS, WAY, LOOK, scrollBus } from './layout'
import { aiSkills, chainSkills } from './content'

const CYAN = '#22d3ee'
const VIOLET = '#a78bfa'

/* ---------------- camera rig: scroll-driven path + mouse parallax ---------------- */
function Rig() {
  const scroll = useScroll()
  const cur = useRef({
    pos: new THREE.Vector3(...WAY[0]),
    look: new THREE.Vector3(...LOOK[0]),
  })

  useEffect(() => {
    scrollBus.el = scroll.el
  }, [scroll])

  useFrame((state, dt) => {
    const o = scroll.offset
    let i = 0
    while (i < 4 && o >= OFFS[i + 1]) i++
    const segStart = OFFS[i]
    const segEnd = i < 4 ? OFFS[i + 1] : 1
    let t = segEnd > segStart ? (o - segStart) / (segEnd - segStart) : 0
    t = THREE.MathUtils.smoothstep(t, 0.35, 1) // hold at zone, then fly

    const ni = Math.min(i + 1, 4)
    const p = new THREE.Vector3(...WAY[i]).lerp(new THREE.Vector3(...WAY[ni]), t)
    const l = new THREE.Vector3(...LOOK[i]).lerp(new THREE.Vector3(...LOOK[ni]), t)

    // mouse parallax for depth
    p.x += state.pointer.x * 0.55
    p.y += state.pointer.y * 0.35

    const c = cur.current
    const d = 3.2
    c.pos.x = THREE.MathUtils.damp(c.pos.x, p.x, d, dt)
    c.pos.y = THREE.MathUtils.damp(c.pos.y, p.y, d, dt)
    c.pos.z = THREE.MathUtils.damp(c.pos.z, p.z, d, dt)
    c.look.x = THREE.MathUtils.damp(c.look.x, l.x, d, dt)
    c.look.y = THREE.MathUtils.damp(c.look.y, l.y, d, dt)
    c.look.z = THREE.MathUtils.damp(c.look.z, l.z, d, dt)

    state.camera.position.copy(c.pos)
    state.camera.lookAt(c.look)
  })
  return null
}

/* ---------------- hero: pulsing neural wireframe sphere ---------------- */
function NeuralSphere({ position }) {
  const group = useRef()
  const inner = useRef()
  const geo = useMemo(() => new THREE.IcosahedronGeometry(2.2, isMobile ? 1 : 2), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    group.current.rotation.y += dt * 0.12
    group.current.rotation.x = Math.sin(t * 0.2) * 0.08
    const pulse = 1 + Math.sin(t * 1.6) * 0.03
    group.current.scale.setScalar(pulse)
    inner.current.rotation.y -= dt * 0.2
  })

  return (
    <group ref={group} position={position}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={CYAN} transparent opacity={0.45} toneMapped={false} />
      </lineSegments>
      <points geometry={geo}>
        <pointsMaterial color="#7dd3fc" size={0.09} sizeAttenuation toneMapped={false} />
      </points>
      <mesh ref={inner}>
        <icosahedronGeometry args={[1.15, 1]} />
        <meshBasicMaterial color={VIOLET} wireframe transparent opacity={0.28} toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------------- about zone: floating icosahedron + orbiting moon ---------------- */
function AboutOrb({ position }) {
  const orbit = useRef()
  useFrame((state, dt) => {
    orbit.current.rotation.y += dt * 0.9
  })
  return (
    <Float speed={2} rotationIntensity={0.6} floatIntensity={1.1}>
      <group position={position}>
        <mesh>
          <icosahedronGeometry args={[1.05, 0]} />
          <meshBasicMaterial color={VIOLET} wireframe transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <group ref={orbit}>
          <mesh position={[1.9, 0.2, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshBasicMaterial color={CYAN} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </Float>
  )
}

/* ---------------- skills: labeled node constellations ---------------- */
function Constellation({ position, skills, color, scale = 1 }) {
  const group = useRef()

  const nodes = useMemo(
    () =>
      skills.map((_, i) => {
        // fibonacci sphere, slightly flattened
        const phi = Math.acos(1 - (2 * (i + 0.5)) / skills.length)
        const th = Math.PI * (1 + Math.sqrt(5)) * i
        const r = 2.15
        return [
          r * Math.sin(phi) * Math.cos(th),
          r * Math.sin(phi) * Math.sin(th) * 0.72,
          r * Math.cos(phi) * 0.55,
        ]
      }),
    [skills]
  )

  const lineGeo = useMemo(() => {
    const pts = []
    nodes.forEach((n) => pts.push(0, 0, 0, ...n))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [nodes])

  useFrame((_, dt) => {
    group.current.rotation.y += dt * 0.07
  })

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshBasicMaterial color={color} wireframe toneMapped={false} />
      </mesh>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color={color} transparent opacity={0.22} toneMapped={false} />
      </lineSegments>
      {nodes.map((n, i) => (
        <group key={i} position={n}>
          <mesh>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          {!isMobile && (
            <Html center distanceFactor={11} zIndexRange={[20, 0]} className="nlabel">
              <span style={{ '--c': color }}>{skills[i]}</span>
            </Html>
          )}
        </group>
      ))}
    </group>
  )
}

/* ---------------- projects zone: self-assembling blockchain ---------------- */
function Chain({ position }) {
  const scroll = useScroll()
  const group = useRef()
  const lineMat = useRef()
  const N = 6

  const finals = useMemo(
    () => Array.from({ length: N }, (_, i) => [(i - (N - 1) / 2) * 1.9, 0, 0]),
    []
  )
  const scattered = useMemo(
    () =>
      finals.map((f) => [
        f[0] + (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 6 - 2,
      ]),
    [finals]
  )
  const boxEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.05, 1.05, 1.05)), [])
  const linkGeo = useMemo(() => {
    const pts = []
    for (let i = 0; i < N - 1; i++) pts.push(...finals[i], ...finals[i + 1])
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [finals])

  const refs = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const start = Math.max(0, OFFS[3] - 0.12)
    const a = scroll.range(start, 0.16) // 0→1 as you approach projects
    group.current.rotation.y = Math.sin(t * 0.15) * 0.22

    refs.current.forEach((m, i) => {
      if (!m) return
      const stag = THREE.MathUtils.clamp(a * 1.7 - i * 0.13, 0, 1)
      const e = 1 - Math.pow(1 - stag, 3)
      m.position.set(
        THREE.MathUtils.lerp(scattered[i][0], finals[i][0], e),
        THREE.MathUtils.lerp(scattered[i][1], finals[i][1], e),
        THREE.MathUtils.lerp(scattered[i][2], finals[i][2], e)
      )
      m.rotation.y = (1 - e) * 2.6 + t * 0.25
      m.rotation.x = (1 - e) * 2.0 + Math.PI / 5
    })
    if (lineMat.current) lineMat.current.opacity = a * 0.55
  })

  return (
    <group ref={group} position={position}>
      {Array.from({ length: N }, (_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)}>
          <boxGeometry args={[1.05, 1.05, 1.05]} />
          <meshStandardMaterial color="#0b1224" metalness={0.85} roughness={0.25} emissive="#0e7490" emissiveIntensity={0.35} />
          <lineSegments geometry={boxEdges}>
            <lineBasicMaterial color={CYAN} transparent opacity={0.9} toneMapped={false} />
          </lineSegments>
        </mesh>
      ))}
      <lineSegments geometry={linkGeo}>
        <lineBasicMaterial ref={lineMat} color={CYAN} transparent opacity={0} toneMapped={false} />
      </lineSegments>
    </group>
  )
}

/* ---------------- contact zone: calm rings ---------------- */
function ContactScene({ position }) {
  const r1 = useRef()
  const r2 = useRef()
  useFrame((state, dt) => {
    r1.current.rotation.z += dt * 0.15
    r2.current.rotation.z -= dt * 0.1
    r1.current.rotation.x = 1.25 + Math.sin(state.clock.elapsedTime * 0.3) * 0.06
  })
  return (
    <group position={position}>
      <mesh ref={r1} rotation={[1.25, 0, 0]}>
        <torusGeometry args={[2.7, 0.02, 12, 120]} />
        <meshBasicMaterial color={CYAN} transparent opacity={0.75} toneMapped={false} />
      </mesh>
      <mesh ref={r2} rotation={[1.05, 0.4, 0]}>
        <torusGeometry args={[3.4, 0.012, 12, 120]} />
        <meshBasicMaterial color={VIOLET} transparent opacity={0.5} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.35, 24, 24]} />
        <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
      </mesh>
    </group>
  )
}

/* ---------------- ambient dust drifting through the whole path ---------------- */
function Dust() {
  const ref = useRef()
  const count = isMobile ? 160 : 420
  const geo = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 34
      arr[i * 3 + 1] = 8 - Math.random() * 66
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [count])

  useFrame((state, dt) => {
    ref.current.rotation.y += dt * 0.015 + state.pointer.x * 0.0004
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#38bdf8" size={0.05} sizeAttenuation transparent opacity={0.5} depthWrite={false} />
    </points>
  )
}

/* ---------------- world ---------------- */
export default function World() {
  return (
    <>
      <Rig />
      <ambientLight intensity={0.5} />
      <pointLight position={[4, 3, 5]} intensity={40} color={CYAN} />
      <pointLight position={[-4, -35, 5]} intensity={50} color={CYAN} />
      <pointLight position={[3, -23, 4]} intensity={30} color={VIOLET} />

      <group position={[0, -24, -12]}>
        <Stars radius={85} depth={50} count={isMobile ? 1500 : 3500} factor={4} saturation={0} fade speed={0.5} />
      </group>
      <Dust />

      <NeuralSphere position={[2.4, 0, 0]} />
      <AboutOrb position={[3.4, -12, 0]} />
      <Constellation position={[isMobile ? -1.6 : -3.4, -24.2, 0]} skills={aiSkills} color={VIOLET} scale={isMobile ? 0.6 : 1} />
      <Constellation position={[isMobile ? 1.6 : 3.4, -24.2, 0]} skills={chainSkills} color={CYAN} scale={isMobile ? 0.6 : 1} />
      <Chain position={[0, -36, -4.5]} />
      <ContactScene position={[0, -48, -2]} />
    </>
  )
}

import * as THREE from 'three'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useScroll, Stars, Html } from '@react-three/drei'
import { isMobile, OFFS, WAY, LOOK, scrollBus, fxBus } from './layout'
import { aiSkills, chainSkills } from './content'
import { jupiterVert, jupiterFrag, atmoVert, atmoFrag, diskVert, diskFrag, makeGlowTexture } from './shaders'

const CYAN = '#22d3ee'
const VIOLET = '#a78bfa'

/* ================= camera rig ================= */
function Rig() {
  const scroll = useScroll()
  const cur = useRef({
    pos: new THREE.Vector3(...WAY[0]),
    look: new THREE.Vector3(...LOOK[0]),
    fov: 55,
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
    const uRaw = segEnd > segStart ? THREE.MathUtils.clamp((o - segStart) / (segEnd - segStart), 0, 1) : 0
    const t = THREE.MathUtils.smoothstep(uRaw, 0.35, 1)

    const ni = Math.min(i + 1, 4)
    const p = new THREE.Vector3(...WAY[i]).lerp(new THREE.Vector3(...WAY[ni]), t)
    const l = new THREE.Vector3(...LOOK[i]).lerp(new THREE.Vector3(...LOOK[ni]), t)

    let bell = 0
    if (i === 1) {
      bell = Math.sin(Math.PI * t)
      bell *= bell
    }
    fxBus.aberr = THREE.MathUtils.damp(fxBus.aberr, bell * 0.0045, 5, dt)
    const c = cur.current
    c.fov = THREE.MathUtils.damp(c.fov, 55 + bell * 15, 5, dt)
    state.camera.fov = c.fov
    state.camera.updateProjectionMatrix()

    p.x += state.pointer.x * 0.55
    p.y += state.pointer.y * 0.35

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

/* ================= zone 1: Jupiter ================= */
function Jupiter({ position }) {
  const planet = useRef()
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: jupiterVert,
        fragmentShader: jupiterFrag,
      }),
    []
  )
  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(1.0, 0.72, 0.45) } },
        vertexShader: atmoVert,
        fragmentShader: atmoFrag,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  )
  const glowTex = useMemo(() => makeGlowTexture('rgba(255,214,160,1)', 'rgba(255,180,120,0.22)'), [])

  useFrame((state, dt) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime
    planet.current.rotation.y += dt * 0.03
  })

  const segs = isMobile ? 32 : 56
  return (
    <group position={position} rotation={[0.12, 0, -0.08]}>
      <mesh ref={planet} material={mat}>
        <sphereGeometry args={[2.6, segs, segs]} />
      </mesh>
      <mesh material={atmoMat} scale={1.12}>
        <sphereGeometry args={[2.6, 32, 32]} />
      </mesh>
      <mesh rotation={[1.35, 0, 0.25]}>
        <torusGeometry args={[4.1, 0.015, 8, 90]} />
        <meshBasicMaterial color="#e8c9a0" transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <sprite scale={[10, 10, 1]}>
        <spriteMaterial map={glowTex} color="#ffb877" blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.18} />
      </sprite>
    </group>
  )
}

/* ================= zone 2: black hole ================= */
function BlackHole({ position }) {
  const diskMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uInner: { value: 1.5 }, uOuter: { value: 4.8 } },
        vertexShader: diskVert,
        fragmentShader: diskFrag,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    []
  )
  const glowTex = useMemo(() => makeGlowTexture('rgba(200,150,255,0.9)', 'rgba(150,90,255,0.2)'), [])

  const count = isMobile ? 160 : 420
  const sim = useMemo(() => {
    const r = new Float32Array(count)
    const ang = new Float32Array(count)
    const zj = new Float32Array(count)
    const sp = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      r[i] = 1.6 + Math.random() * 4.6
      ang[i] = Math.random() * Math.PI * 2
      zj[i] = (Math.random() - 0.5) * 0.5
      sp[i] = 0.25 + Math.random() * 0.6
    }
    return { r, ang, zj, sp }
  }, [count])
  const pgeo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    return g
  }, [count])

  useFrame((state, dt) => {
    diskMat.uniforms.uTime.value = state.clock.elapsedTime
    const { r, ang, zj, sp } = sim
    const pos = pgeo.attributes.position.array
    for (let i = 0; i < count; i++) {
      r[i] -= sp[i] * dt * (2.0 / r[i])
      ang[i] += dt * (2.6 / (r[i] * 0.6 + 0.2))
      if (r[i] < 1.35) {
        r[i] = 4.8 + Math.random() * 2.2
        ang[i] = Math.random() * Math.PI * 2
      }
      pos[i * 3] = Math.cos(ang[i]) * r[i]
      pos[i * 3 + 1] = Math.sin(ang[i]) * r[i]
      pos[i * 3 + 2] = zj[i] * (r[i] / 5)
    }
    pgeo.attributes.position.needsUpdate = true
  })

  return (
    <group position={position}>
      <group rotation={[1.25, 0.15, 0]}>
        <mesh material={diskMat}>
          <ringGeometry args={[1.3, 5.0, 96, 4]} />
        </mesh>
        <points geometry={pgeo}>
          <pointsMaterial color="#ffcf9e" size={0.06} sizeAttenuation transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </points>
        <mesh>
          <torusGeometry args={[1.42, 0.018, 10, 110]} />
          <meshBasicMaterial color="#fff3dc" toneMapped={false} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[1.3, 40, 40]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <sprite scale={[14, 14, 1]}>
        <spriteMaterial map={glowTex} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.22} />
      </sprite>
    </group>
  )
}

/* ================= zone 3: Andromeda ================= */
function Galaxy({ position }) {
  const pts = useRef()
  const { geo, mat } = useMemo(() => {
    const count = isMobile ? 7000 : 22000
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const inside = new THREE.Color('#ffd7a8')
    const mid = new THREE.Color('#c084fc')
    const outside = new THREE.Color('#6f9bff')
    const radius = 15
    const branches = 2
    const spin = 1.15
    const rnd = 0.38
    const rp = 2.9
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const r = Math.pow(Math.random(), 1.6) * radius
      const br = ((i % branches) / branches) * Math.PI * 2
      const sp = r * spin
      const s1 = Math.random() < 0.5 ? 1 : -1
      const s2 = Math.random() < 0.5 ? 1 : -1
      const s3 = Math.random() < 0.5 ? 1 : -1
      const rx = Math.pow(Math.random(), rp) * s1 * rnd * r
      const ry = Math.pow(Math.random(), rp) * s2 * rnd * r * 0.28
      const rz = Math.pow(Math.random(), rp) * s3 * rnd * r
      pos[i3] = Math.cos(br + sp) * r + rx
      pos[i3 + 1] = ry
      pos[i3 + 2] = Math.sin(br + sp) * r + rz
      const t = r / radius
      const c = inside.clone().lerp(outside, t)
      if (Math.random() < 0.14) c.lerp(mid, 0.65)
      col[i3] = c.r
      col[i3 + 1] = c.g
      col[i3 + 2] = c.b
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    const m = new THREE.PointsMaterial({
      size: isMobile ? 0.1 : 0.075,
      sizeAttenuation: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.95,
    })
    return { geo: g, mat: m }
  }, [])
  const coreTex = useMemo(() => makeGlowTexture('rgba(255,235,200,1)', 'rgba(255,200,140,0.3)'), [])

  useFrame((_, dt) => {
    pts.current.rotation.y += dt * 0.018
  })

  return (
    <group position={position} rotation={[-0.55, 0, 0.2]}>
      <points ref={pts} geometry={geo} material={mat} />
      <sprite scale={[8, 8, 1]}>
        <spriteMaterial map={coreTex} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.8} />
      </sprite>
    </group>
  )
}

/* ================= skill constellations ================= */
function Constellation({ position, skills, color, scale = 1 }) {
  const group = useRef()
  const nodes = useMemo(
    () =>
      skills.map((_, i) => {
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
    const pts2 = []
    nodes.forEach((n) => pts2.push(0, 0, 0, ...n))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts2, 3))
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
        <lineBasicMaterial color={color} transparent opacity={0.25} toneMapped={false} />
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

/* ================= zone 4: blockchain network ================= */
function Chain({ position }) {
  const scroll = useScroll()
  const group = useRef()
  const lineMat = useRef()
  const N = 7

  const finals = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => [
        (i - (N - 1) / 2) * 2.1,
        Math.sin(i * 1.3) * 1.1,
        ((i % 2) * 2 - 1) * 0.9,
      ]),
    []
  )
  const scattered = useMemo(
    () =>
      finals.map((f) => [
        f[0] + (Math.random() - 0.5) * 10,
        f[1] + (Math.random() - 0.5) * 9,
        f[2] + (Math.random() - 0.5) * 8 - 3,
      ]),
    [finals]
  )
  const edges = useMemo(() => {
    const e = []
    for (let i = 0; i < N - 1; i++) e.push([i, i + 1])
    e.push([0, 2], [3, 5], [2, 6])
    return e
  }, [])
  const boxEdges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.05, 1.05, 1.05)), [])
  const linkGeo = useMemo(() => {
    const pts = []
    edges.forEach(([a, b]) => pts.push(...finals[a], ...finals[b]))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    return g
  }, [edges, finals])

  const M = isMobile ? 5 : 10
  const pulses = useMemo(
    () =>
      Array.from({ length: M }, (_, i) => ({
        edge: i % edges.length,
        phase: Math.random(),
        speed: 0.25 + Math.random() * 0.45,
      })),
    [edges, M]
  )
  const blockRefs = useRef([])
  const pulseRefs = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const start = Math.max(0, OFFS[3] - 0.1)
    const a = scroll.range(start, 0.16)
    group.current.rotation.y = Math.sin(t * 0.12) * 0.18

    blockRefs.current.forEach((m, i) => {
      if (!m) return
      const stag = THREE.MathUtils.clamp(a * 1.7 - i * 0.11, 0, 1)
      const e = 1 - Math.pow(1 - stag, 3)
      m.position.set(
        THREE.MathUtils.lerp(scattered[i][0], finals[i][0], e),
        THREE.MathUtils.lerp(scattered[i][1], finals[i][1], e) + Math.sin(t * 0.8 + i) * 0.07 * e,
        THREE.MathUtils.lerp(scattered[i][2], finals[i][2], e)
      )
      m.rotation.y = (1 - e) * 2.6 + t * 0.22
      m.rotation.x = (1 - e) * 2.0 + Math.PI / 5
    })
    if (lineMat.current) lineMat.current.opacity = a * 0.55

    pulses.forEach((p, i) => {
      const s = pulseRefs.current[i]
      if (!s) return
      const [ea, eb] = edges[p.edge]
      const u = (t * p.speed + p.phase) % 1
      const A = blockRefs.current[ea]
      const B = blockRefs.current[eb]
      if (!A || !B) return
      s.position.lerpVectors(A.position, B.position, u)
      const vis = a > 0.85 ? 1 : 0
      s.scale.setScalar(vis * (0.7 + 0.3 * Math.sin(t * 6 + i)))
    })
  })

  return (
    <group ref={group} position={position}>
      {Array.from({ length: N }, (_, i) => (
        <mesh key={i} ref={(el) => (blockRefs.current[i] = el)}>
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
      {pulses.map((_, i) => (
        <mesh key={`p${i}`} ref={(el) => (pulseRefs.current[i] = el)} scale={0}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshBasicMaterial color="#7dd3fc" toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

/* ================= space dust ================= */
function Dust() {
  const ref = useRef()
  const count = isMobile ? 220 : 600
  const geo = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44
      arr[i * 3 + 1] = (Math.random() - 0.5) * 26
      arr[i * 3 + 2] = 12 - Math.random() * 160
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [count])

  useFrame((state, dt) => {
    ref.current.rotation.z += dt * 0.008 + state.pointer.x * 0.0003
  })

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#38bdf8" size={0.06} sizeAttenuation transparent opacity={0.45} depthWrite={false} />
    </points>
  )
}

/* ================= world ================= */
export default function World() {
  return (
    <>
      <Rig />
      <ambientLight intensity={0.45} />
      <pointLight position={[8, 4, 2]} intensity={60} color="#ffd9b0" />
      <pointLight position={[4, 3, -128]} intensity={70} color={CYAN} />
      <pointLight position={[-8, 4, -95]} intensity={45} color={VIOLET} />

      <group position={[0, 0, -30]}>
        <Stars radius={110} depth={60} count={isMobile ? 1200 : 3000} factor={4} saturation={0} fade speed={0.4} />
      </group>
      <group position={[0, 0, -110]}>
        <Stars radius={110} depth={60} count={isMobile ? 1200 : 3000} factor={4} saturation={0} fade speed={0.4} />
      </group>
      <Dust />

      <Jupiter position={[3.2, 0, -3]} />
      <BlackHole position={[0, -1, -42]} />
      <Galaxy position={[-6, 0, -100]} />
      <Constellation position={[isMobile ? -8.2 : -10.6, 1.2, -93]} skills={aiSkills} color={VIOLET} scale={isMobile ? 0.6 : 0.95} />
      <Constellation position={[isMobile ? -3.8 : -1.4, 1.2, -93]} skills={chainSkills} color={CYAN} scale={isMobile ? 0.6 : 0.95} />
      <Chain position={[4, -1, -136]} />
    </>
  )
}

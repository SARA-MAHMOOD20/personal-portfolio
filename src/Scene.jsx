import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ScrollControls, Scroll, Preload } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { isMobile, PAGES, fxBus } from './layout'
import World from './World'
import Overlay from './Overlay'

/* bloom always; chromatic aberration ramps up while falling into the black hole */
function FX() {
  const ca = useRef()
  useFrame(() => {
    if (ca.current) ca.current.offset.set(fxBus.aberr, fxBus.aberr * 0.55)
  })
  return (
    <EffectComposer>
      <Bloom intensity={0.95} luminanceThreshold={0.18} mipmapBlur radius={0.7} />
      <ChromaticAberration ref={ca} offset={[0, 0]} />
      <Vignette darkness={0.6} />
    </EffectComposer>
  )
}

export default function Scene() {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ fov: 55, position: [0, 0, 9], far: 400 }}
      gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#02030a']} />
      <fog attach="fog" args={['#02030a', 25, 90]} />

      <ScrollControls pages={PAGES} damping={0.28}>
        <World />
        <Scroll html style={{ width: '100%' }}>
          <Overlay />
        </Scroll>
      </ScrollControls>

      {!isMobile && <FX />}
      <Preload all />
    </Canvas>
  )
}

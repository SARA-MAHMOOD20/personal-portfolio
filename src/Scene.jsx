import { Canvas } from '@react-three/fiber'
import { ScrollControls, Scroll, Preload } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { isMobile, PAGES } from './layout'
import World from './World'
import Overlay from './Overlay'

export default function Scene() {
  return (
    <Canvas
      dpr={[1, isMobile ? 1.5 : 2]}
      camera={{ fov: 55, position: [0, 0, 9] }}
      gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#04050e']} />
      <fog attach="fog" args={['#04050e', 20, 70]} />

      <ScrollControls pages={PAGES} damping={0.28}>
        <World />
        <Scroll html style={{ width: '100%' }}>
          <Overlay />
        </Scroll>
      </ScrollControls>

      {!isMobile && (
        <EffectComposer>
          <Bloom intensity={0.9} luminanceThreshold={0.18} mipmapBlur radius={0.7} />
          <Vignette darkness={0.55} />
        </EffectComposer>
      )}
      <Preload all />
    </Canvas>
  )
}

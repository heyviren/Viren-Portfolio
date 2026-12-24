/* The 3D layer behind the hero photo: glass, gold and chrome shapes that float,
   follow the mouse and fly apart as the hero scrolls away.
   Every reflection comes from local light shapes, so nothing loads from the network. */
import { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, Lightformer, MeshDistortMaterial, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { heroProgress, pointer } from './progress.js'

const GOLD = '#c9a77c'
const damp = THREE.MathUtils.damp

/* where each shape sits, as [x, y, z] in desktop and phone layouts */
const layout = {
  wide: {
    group: [2.35, 0.15, 0],
    blob: [0, 1.05, -2.6],
    ring: [0, 1.0, -1.2],
    ring2: [0, 1.0, -1.6],
    glass: [1.7, 0.45, 0.6],
    gold: [-2.55, -0.55, 0.6],
    box: [-1.85, 2.0, -1.2],
    chrome: [-2.95, -2.05, 1.2],
    dot: [-3.05, 0.95, -0.6],
  },
  tall: {
    group: [0, 1.25, 0],
    blob: [0, 0.65, -2.6],
    ring: [0, 0.6, -1.2],
    ring2: [0, 0.6, -1.6],
    glass: [1.4, 0.5, 0.4],
    gold: [-1.5, 0.35, 0.5],
    box: [0.8, 1.55, -1.6],
    chrome: [1.55, -0.55, 0.4],
    dot: [-1.35, 1.35, -0.6],
  },
}

/* moves a shape outward and towards the camera as the hero scrolls away */
function Scatter({ base, spread = 1, spin = 1, children }) {
  const ref = useRef()
  useFrame((state, dt) => {
    const p = heroProgress.value
    const o = ref.current
    o.position.x = damp(o.position.x, base[0] * (1 + p * 1.4 * spread), 6, dt)
    o.position.y = damp(o.position.y, base[1] * (1 + p * 1.1 * spread) + p * 0.6, 6, dt)
    o.position.z = damp(o.position.z, base[2] + p * 3 * spread, 6, dt)
    o.rotation.y += dt * 0.25 * spin
    o.rotation.x = damp(o.rotation.x, p * 2.2 * spin, 4, dt)
  })
  return (
    <group ref={ref} position={base}>
      {children}
    </group>
  )
}

function Rings({ pos, pos2 }) {
  const a = useRef()
  const b = useRef()
  useFrame((state, dt) => {
    const p = heroProgress.value
    a.current.rotation.z += dt * 0.18
    b.current.rotation.z -= dt * 0.12
    a.current.rotation.x = damp(a.current.rotation.x, 1.22 - p * 0.9, 4, dt)
    const s = 1 + p * 0.9
    a.current.scale.setScalar(damp(a.current.scale.x, s, 4, dt))
    b.current.scale.setScalar(damp(b.current.scale.x, s * 1.05, 4, dt))
  })
  return (
    <>
      <mesh ref={a} position={pos} rotation={[1.22, 0.18, 0]}>
        <torusGeometry args={[1.45, 0.026, 24, 220]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.18} emissive={GOLD} emissiveIntensity={0.08} />
      </mesh>
      <mesh ref={b} position={pos2} rotation={[0.35, -0.5, 0]}>
        <torusGeometry args={[1.9, 0.012, 16, 220]} />
        <meshStandardMaterial color="#f4f1eb" metalness={0.6} roughness={0.3} transparent opacity={0.55} />
      </mesh>
    </>
  )
}

/* soft camera drift towards the pointer */
function Rig() {
  useFrame((state, dt) => {
    const camera = state.camera
    camera.position.x = damp(camera.position.x, pointer.x * 0.55, 2.5, dt)
    camera.position.y = damp(camera.position.y, pointer.y * 0.35, 2.5, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Shapes({ lite }) {
  const { viewport } = useThree()
  const L = viewport.aspect > 1.05 ? layout.wide : layout.tall
  const k = viewport.aspect > 1.05 ? Math.min(1, viewport.width / 9.5) : Math.min(0.85, viewport.width / 4.2)
  const group = useRef()
  useFrame((state, dt) => {
    group.current.rotation.y = damp(group.current.rotation.y, heroProgress.value * 0.9, 4, dt)
  })

  return (
    <group ref={group} position={[L.group[0] * (viewport.aspect > 1.05 ? viewport.width / 9.3 : 1), L.group[1], 0]} scale={k}>
      {/* glowing blob behind the head */}
      <Scatter base={L.blob} spread={0.2} spin={0.2}>
        <mesh scale={1.15}>
          <icosahedronGeometry args={[1, lite ? 12 : 32]} />
          <MeshDistortMaterial color="#2a2219" emissive={GOLD} emissiveIntensity={0.16} metalness={0.9} roughness={0.25} distort={0.38} speed={1.6} />
        </mesh>
      </Scatter>

      <Rings pos={L.ring} pos2={L.ring2} />

      {/* glass knot */}
      <Scatter base={L.glass} spread={1.1} spin={1.2}>
        <Float speed={1.6} rotationIntensity={0.8} floatIntensity={0.8}>
          <mesh scale={0.42}>
            <torusKnotGeometry args={[1, 0.34, lite ? 96 : 180, lite ? 16 : 28]} />
            {lite ? (
              <meshPhysicalMaterial color="#dfe8f5" metalness={0.15} roughness={0.08} clearcoat={1} transparent opacity={0.85} />
            ) : (
              <meshPhysicalMaterial color="#ffffff" transmission={1} thickness={1.2} roughness={0.06} ior={1.45} iridescence={0.8} iridescenceIOR={1.3} clearcoat={1} attenuationColor="#c9d8ff" attenuationDistance={2.5} />
            )}
          </mesh>
        </Float>
      </Scatter>

      {/* gold octahedron */}
      <Scatter base={L.gold} spread={1.2} spin={-1}>
        <Float speed={2} rotationIntensity={1.2} floatIntensity={1}>
          <mesh scale={0.46}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.22} flatShading />
          </mesh>
        </Float>
      </Scatter>

      {/* dark glossy block */}
      <Scatter base={L.box} spread={0.9} spin={0.6}>
        <Float speed={1.2} rotationIntensity={0.6} floatIntensity={0.6}>
          <RoundedBox args={[0.8, 0.8, 0.8]} radius={0.14} smoothness={4} rotation={[0.5, 0.6, 0]}>
            <meshPhysicalMaterial color="#10151d" metalness={0.4} roughness={0.15} clearcoat={1} clearcoatRoughness={0.1} />
          </RoundedBox>
        </Float>
      </Scatter>

      {/* chrome sphere */}
      <Scatter base={L.chrome} spread={1.3} spin={0.4}>
        <Float speed={2.4} floatIntensity={1.4}>
          <mesh scale={0.26}>
            <sphereGeometry args={[1, 48, 48]} />
            <meshStandardMaterial color="#e8ecf2" metalness={1} roughness={0.05} />
          </mesh>
        </Float>
      </Scatter>

      {/* small gold dot */}
      <Scatter base={L.dot} spread={1.5} spin={1}>
        <Float speed={3} floatIntensity={2}>
          <mesh scale={0.1}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={1.4} />
          </mesh>
        </Float>
      </Scatter>
    </group>
  )
}

export default function HeroScene() {
  const holder = useRef(null)
  const [visible, setVisible] = useState(true)
  const lite = typeof window !== 'undefined' && (window.matchMedia('(max-width: 899px)').matches || (navigator.hardwareConcurrency || 8) <= 4)

  // stop rendering when the hero is off screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(holder.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={holder} className="hero-3d-canvas">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        // measure layout size, not the transformed box: the hero scales while it scrolls
        resize={{ offsetSize: true, scroll: false }}
        dpr={lite ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0, 8], fov: 40 }}
        gl={{ antialias: !lite, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.setClearColor(0x000000, 0)
        }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} />
        <pointLight position={[-4, -2, 3]} intensity={18} color={GOLD} />
        <Environment resolution={lite ? 128 : 256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 4, -6]} scale={[12, 3, 1]} />
          <Lightformer form="rect" intensity={2} color={GOLD} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="ring" intensity={2.5} position={[5, 2, 3]} scale={3} />
          <Lightformer form="rect" intensity={0.8} color="#8fb4ff" position={[4, -3, -4]} scale={[6, 2, 1]} />
        </Environment>
        <Rig />
        <Shapes lite={lite} />
      </Canvas>
    </div>
  )
}

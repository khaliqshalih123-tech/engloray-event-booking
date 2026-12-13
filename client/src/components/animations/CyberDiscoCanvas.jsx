import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function FocusBeam({ origin, target = [0, 0.25, 0], color, speed, phase, radius = 0.95, opacity = 0.13 }) {
  const groupRef = useRef(null);
  const start = useMemo(() => new THREE.Vector3(...origin), [origin]);
  const baseTarget = useMemo(() => new THREE.Vector3(...target), [target]);

  const { length, mid, quaternion } = useMemo(() => {
    const dir = new THREE.Vector3().subVectors(baseTarget, start);
    const len = dir.length();
    const midpoint = new THREE.Vector3().addVectors(start, baseTarget).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      dir.clone().normalize()
    );
    return { length: len, mid: midpoint, quaternion: q };
  }, [start, baseTarget]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * speed + phase) * 0.14;
    groupRef.current.rotation.x = Math.cos(t * speed * 0.8 + phase) * 0.08;
  });

  return (
    <group ref={groupRef}>
      {/* Volumetric cone beam */}
      <mesh position={mid} quaternion={quaternion}>
        <cylinderGeometry args={[0.06, radius, length, 24, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Bright tight core focus beam */}
      <mesh position={mid} quaternion={quaternion}>
        <cylinderGeometry args={[0.03, radius * 0.42, length, 16, 1, true]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={opacity * 0.45}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Glowing fixture lens source */}
      <mesh position={origin}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

function DiscoBallCore() {
  const ballRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const barsRef = useRef(null);
  const lightBlueRef = useRef(null);
  const lightPurpleRef = useRef(null);

  const barCount = 32;
  const barData = useMemo(
    () =>
      Array.from({ length: barCount }, (_, i) => {
        const angle = (i / barCount) * Math.PI * 2;
        return {
          angle,
          radius: 1.95,
          x: Math.cos(angle) * 1.95,
          z: Math.sin(angle) * 1.95,
          phase: i * 0.42,
          speed: 3.2 + (i % 4) * 0.65,
          color: i % 2 === 0 ? '#00D4FF' : '#A855F7',
        };
      }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (ballRef.current) {
      ballRef.current.rotation.y += delta * 0.45;
      ballRef.current.rotation.x = Math.sin(t * 0.6) * 0.08;
      ballRef.current.position.y = 0.25 + Math.sin(t * 1.4) * 0.1;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.5;
      ring1Ref.current.rotation.x = 1.15 + Math.sin(t * 0.7) * 0.15;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.35;
      ring2Ref.current.rotation.y = Math.cos(t * 0.5) * 0.3;
    }

    // Orbiting dynamic strobe spotlights around the mirror ball
    if (lightBlueRef.current) {
      lightBlueRef.current.position.x = Math.cos(t * 1.2) * 3.8;
      lightBlueRef.current.position.z = Math.sin(t * 1.2) * 3.8;
      lightBlueRef.current.position.y = 1.8 + Math.sin(t * 2.1) * 0.8;
    }
    if (lightPurpleRef.current) {
      lightPurpleRef.current.position.x = Math.cos(t * 0.9 + Math.PI) * 3.8;
      lightPurpleRef.current.position.z = Math.sin(t * 0.9 + Math.PI) * 3.8;
      lightPurpleRef.current.position.y = -0.8 + Math.cos(t * 1.8) * 1.0;
    }

    // Circular pulsing audio equalizer bars
    if (barsRef.current) {
      barsRef.current.rotation.y -= delta * 0.22;
      barsRef.current.children.forEach((mesh, idx) => {
        const d = barData[idx];
        const beat = Math.abs(Math.sin(t * d.speed + d.phase));
        const h = 0.14 + Math.pow(beat, 1.8) * 0.85;
        mesh.scale.y = h;
        mesh.position.y = -1.15 + h * 0.35;
      });
    }
  });

  return (
    <group>
      {/* Dynamic Sweeping Disco Lights */}
      <pointLight ref={lightBlueRef} intensity={24} distance={12} color="#00D4FF" />
      <pointLight ref={lightPurpleRef} intensity={24} distance={12} color="#A855F7" />
      <pointLight position={[0, -2.5, 2]} intensity={10} color="#3B82F6" />
      {/* High-intensity key focus spotlights hitting the mirror facets */}
      <spotLight position={[-3.6, 3.0, 2.5]} angle={0.38} penumbra={0.55} intensity={45} color="#00D4FF" />
      <spotLight position={[3.6, 3.0, 2.2]} angle={0.38} penumbra={0.55} intensity={45} color="#A855F7" />
      <spotLight position={[0, 3.8, 3.2]} angle={0.32} penumbra={0.5} intensity={35} color="#FFFFFF" />

      {/* 4 Sweeping Volumetric Focus Light Beams */}
      <FocusBeam origin={[-3.4, 2.9, 1.2]} color="#00D4FF" speed={0.85} phase={0} radius={1.05} opacity={0.14} />
      <FocusBeam origin={[3.4, 2.9, 1.0]} color="#A855F7" speed={0.78} phase={1.6} radius={1.05} opacity={0.14} />
      <FocusBeam origin={[-2.2, 3.2, -1.6]} color="#3B82F6" speed={0.95} phase={3.1} radius={0.85} opacity={0.11} />
      <FocusBeam origin={[2.2, 3.2, -1.6]} color="#E0F2FE" speed={0.72} phase={4.4} radius={0.78} opacity={0.09} />

      {/* Reflected Glowing Floor Spotlight Pool */}
      <mesh position={[0, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.35, 48]} />
        <meshBasicMaterial
          color="#3B82F6"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Hanging wire glow */}
      <mesh position={[0, 2.35, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 2.2, 8]} />
        <meshStandardMaterial color="#00D4FF" emissive="#00D4FF" emissiveIntensity={1.6} />
      </mesh>

      {/* Faceted Mirror Disco Ball */}
      <group ref={ballRef} position={[0, 0.25, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.08, 3]} />
          <meshStandardMaterial
            color="#E2E8F0"
            metalness={1}
            roughness={0.08}
            flatShading
            envMapIntensity={2}
          />
        </mesh>
        {/* Subtle Inner Neon Wireframe Shell */}
        <mesh scale={1.015}>
          <icosahedronGeometry args={[1.08, 2]} />
          <meshBasicMaterial
            color="#00D4FF"
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* Orbiting Neon Rings */}
      <mesh ref={ring1Ref} position={[0, 0.25, 0]} rotation={[1.15, 0.2, 0]}>
        <torusGeometry args={[1.55, 0.028, 16, 100]} />
        <meshStandardMaterial
          color="#00D4FF"
          emissive="#00D4FF"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={ring2Ref} position={[0, 0.25, 0]} rotation={[1.45, -0.4, 0.5]}>
        <torusGeometry args={[1.82, 0.022, 16, 100]} />
        <meshStandardMaterial
          color="#A855F7"
          emissive="#A855F7"
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>

      {/* Circular 3D Audio Equalizer Ring */}
      <group ref={barsRef}>
        {barData.map((b, i) => (
          <mesh
            key={i}
            position={[b.x, -1.15, b.z]}
            rotation={[0, -b.angle, 0]}
          >
            <boxGeometry args={[0.1, 0.72, 0.14]} />
            <meshStandardMaterial
              color={b.color}
              emissive={b.color}
              emissiveIntensity={1.6}
              roughness={0.2}
              metalness={0.6}
            />
          </mesh>
        ))}
      </group>

      {/* Subtle Volumetric Light Cones */}
      <mesh position={[0, -0.9, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[2.5, 2.8, 32, 1, true]} />
        <meshBasicMaterial
          color="#6D28D9"
          transparent
          opacity={0.07}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Disco Mirror Sparkles */}
      <Sparkles
        count={90}
        scale={5.2}
        size={2.6}
        speed={0.55}
        color="#00D4FF"
        opacity={0.8}
      />
      <Sparkles
        count={55}
        scale={4.8}
        size={2.4}
        speed={0.4}
        color="#A855F7"
        opacity={0.75}
      />
    </group>
  );
}

export default function CyberDiscoCanvas() {
  return (
    <Canvas
      dpr={[1, 1.8]}
      camera={{ position: [0, 0.8, 5.4], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.35} color="#CBD5E1" />
      <DiscoBallCore />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.9}
        dampingFactor={0.08}
        maxPolarAngle={Math.PI * 0.65}
        minPolarAngle={Math.PI * 0.25}
      />
    </Canvas>
  );
}

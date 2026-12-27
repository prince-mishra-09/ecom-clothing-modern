import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { detectLowPowerDevice } from '../../hooks/useModelAvailability';
import { getGarmentArtworkTexture, ArtworkSpec } from '../../services/garmentArtwork';

export type HeroKind = 'hoodie' | 'shirt' | 'tee';

export interface HeroGarmentSlot {
  slug: string;
  name: string;
  kind: HeroKind;
  colorHex: string;
  price: number;
  image: string;
  artwork: ArtworkSpec;
}

interface Hero3DCanvasProps {
  trio: [HeroGarmentSlot, HeroGarmentSlot, HeroGarmentSlot];
  dragYaw: number;
  onError?: () => void;
}

const MODEL_PATHS: Record<HeroKind, string> = {
  hoodie: '/models/wybe-hoodie.glb',
  shirt: '/models/wybe-shirt.glb',
  tee: '/models/wybe-tee.glb',
};

/**
 * Renders a REAL distinct 3D garment (Hoodie / Shirt / T-Shirt) with:
 * - Proper orientation fix (shirt GLB is exported Z-up!)
 * - Automatic bounding-box normalization & centering
 * - Real procedural streetwear graphic/text printed cleanly on the chest!
 */
const DistinctGarmentMesh: React.FC<{
  slot: HeroGarmentSlot;
  position: [number, number, number];
  scale: number;
  baseRotationY: number;
  floatPhase: number;
  isCenter?: boolean;
  dragYaw: number;
}> = ({ slot, position, scale, baseRotationY, floatPhase, isCenter = false, dragYaw }) => {
  const gltf = useGLTF(MODEL_PATHS[slot.kind]);
  const groupRef = useRef<THREE.Group | null>(null);
  const matsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const targetColorRef = useRef(new THREE.Color(slot.colorHex));

  const artworkTex = useMemo(
    () => getGarmentArtworkTexture(`hero-${slot.slug}`, slot.artwork),
    [slot.slug, slot.artwork]
  );

  const { sceneClone, fitScale, offset, fixRotX, decalPos, decalSize } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const mats: THREE.MeshStandardMaterial[] = [];

    // All three GLBs already carry upright orientation in their root node transforms
    const rx = 0;

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material) {
        const list = Array.isArray(child.material) ? child.material : [child.material];
        const cloned = list.map((m) => {
          const mc = m.clone();
          if (mc instanceof THREE.MeshStandardMaterial) {
            mc.roughness = isCenter ? 0.78 : 0.84;
            mc.metalness = 0.03;
            // Remove foreign baked texture on wybe-shirt.glb so only clean WYBE color/stripes show
            if (slot.kind === 'shirt') {
              if (slot.artwork.motif === 'stripe') {
                const stripeMap = artworkTex.clone();
                stripeMap.wrapS = THREE.RepeatWrapping;
                stripeMap.wrapT = THREE.RepeatWrapping;
                stripeMap.repeat.set(3, 2);
                stripeMap.needsUpdate = true;
                mc.map = stripeMap;
                mc.color.set('#FFFFFF');
              } else {
                mc.map = null;
              }
            }
            mats.push(mc);
          }
          return mc;
        });
        child.material = Array.isArray(child.material) ? cloned : cloned[0];
      }
    });

    const tempGroup = new THREE.Group();
    tempGroup.rotation.x = rx;
    tempGroup.add(clone);
    tempGroup.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(tempGroup);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const norm = (1.76 / maxDim) * scale;

    matsRef.current = mats;

    // Compute normalized front depth so chest graphic NEVER sinks inside the garment mesh
    const halfDepth = (size.z * norm) / 2;
    const dp: [number, number, number] =
      slot.kind === 'hoodie'
        ? [0, 0.08 * scale, Math.max(0.34 * scale, halfDepth * 1.12)]
        : slot.kind === 'shirt'
        ? [0, 0.14 * scale, Math.max(0.41 * scale, halfDepth + 0.03 * scale)]
        : [0, 0.14 * scale, Math.max(0.43 * scale, halfDepth + 0.03 * scale)];
    const ds: [number, number] =
      slot.kind === 'hoodie'
        ? [0.64 * scale, 0.64 * scale]
        : slot.kind === 'shirt'
        ? [0.58 * scale, 0.58 * scale]
        : [0.58 * scale, 0.58 * scale];

    return {
      sceneClone: clone,
      fitScale: norm,
      offset: new THREE.Vector3(-center.x, -center.y, -center.z),
      fixRotX: rx,
      decalPos: dp,
      decalSize: ds,
    };
  }, [gltf.scene, slot.kind, slot.artwork.motif, artworkTex, scale, isCenter]);

  useEffect(() => {
    const c = new THREE.Color(slot.colorHex);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    if (hsl.l < 0.06) c.setHSL(hsl.h, hsl.s, 0.06);
    targetColorRef.current = c;
    for (const mat of matsRef.current) {
      mat.envMapIntensity = hsl.l < 0.15 ? 0.42 : 0.72;
    }
  }, [slot.colorHex]);

  useEffect(() => {
    return () => {
      sceneClone.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const list = Array.isArray(child.material) ? child.material : [child.material];
        list.forEach((m) => m?.dispose());
      });
    };
  }, [sceneClone]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    const t = state.clock.elapsedTime + floatPhase;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.9) * (isCenter ? 0.06 : 0.04);
      const targetRot =
        baseRotationY +
        Math.sin(t * 0.42) * (isCenter ? 0.16 : 0.09) +
        (isCenter ? dragYaw : dragYaw * 0.45);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRot,
        1 - Math.exp(-dt * 5.2)
      );
      groupRef.current.rotation.z = Math.sin(t * 0.65) * 0.012;
    }

    const alpha = 1 - Math.exp(-dt * 4.5);
    for (const mat of matsRef.current) {
      if (slot.kind === 'shirt' && slot.artwork.motif === 'stripe') continue;
      mat.color.lerp(targetColorRef.current, alpha);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <group scale={fitScale}>
        <group position={offset}>
          <primitive object={sceneClone} rotation={[fixRotX, 0, 0]} />
        </group>
      </group>

      {/* Crisp chest graphic / streetwear typography locked directly onto garment front */}
      {slot.artwork.motif !== 'stripe' && (
        <mesh position={decalPos}>
          <planeGeometry args={decalSize} />
          <meshStandardMaterial
            map={artworkTex}
            transparent
            roughness={0.8}
            metalness={0.02}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};

const ResponsiveHeroCamera: React.FC = () => {
  const { camera, size } = useThree();
  useEffect(() => {
    const isNarrow = size.width < 640;
    const isTablet = size.width >= 640 && size.width < 1024;
    camera.position.set(0, isNarrow ? 0.14 : 0.12, isNarrow ? 7.2 : isTablet ? 5.2 : 4.45);
    camera.updateProjectionMatrix();
  }, [camera, size.width]);
  return null;
};

class HeroErrorBoundary extends Component<{ children: React.ReactNode; onError?: () => void }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.err ? null : this.props.children;
  }
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ trio, dragYaw, onError }) => {
  const lowPower = useMemo(() => detectLowPowerDevice(), []);
  const [hoodie, shirt, tee] = trio;

  return (
    <HeroErrorBoundary onError={onError}>
      <Canvas
        shadows={!lowPower}
        dpr={lowPower ? [1, 1.4] : [1, 2]}
        camera={{ position: [0, 0.12, 4.45], fov: 36, near: 0.1, far: 30 }}
        gl={{
          antialias: !lowPower,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          powerPreference: lowPower ? 'default' : 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onError?.();
          });
        }}
        style={{ width: '100%', height: '100%' }}
      >
        <ResponsiveHeroCamera />

        {/* Dramatic Dark Streetwear Showroom Lighting */}
        <ambientLight intensity={0.48} color="#F5F2EB" />
        <directionalLight
          position={[4, 5.5, 4.5]}
          intensity={1.55}
          color="#FFFDF8"
          castShadow={!lowPower}
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-4.5, 2.2, 2]} intensity={0.65} color="#D8D0C2" />
        <pointLight position={[0, 1.8, -2.2]} intensity={4.0} distance={8} color="#C8F169" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#F5F2EB"
            scale={[10, 5, 1]}
            position={[0, 4.5, 3]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#C8F169"
            scale={[6, 4, 1]}
            position={[0, 2, -5]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#D8D0C2"
            scale={[6, 5, 1]}
            position={[-5, 1, 1]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>

        {/* CENTER FOREGROUND: REAL 3D HOODIE WITH COSMIC DESIGN */}
        <Suspense fallback={null}>
          <DistinctGarmentMesh
            slot={hoodie}
            position={[0, 0.14, 0.65]}
            scale={1.08}
            baseRotationY={-0.1}
            floatPhase={0}
            isCenter
            dragYaw={dragYaw}
          />
        </Suspense>

        {/* LEFT MIDGROUND: REAL 3D SHIRT */}
        <Suspense fallback={null}>
          <DistinctGarmentMesh
            slot={shirt}
            position={[-1.65, -0.06, -0.82]}
            scale={0.92}
            baseRotationY={0.44}
            floatPhase={2.1}
            dragYaw={dragYaw}
          />
        </Suspense>

        {/* RIGHT MIDGROUND: REAL 3D T-SHIRT WITH "WEAR YOUR VIBE." TEXT */}
        <Suspense fallback={null}>
          <DistinctGarmentMesh
            slot={tee}
            position={[1.65, -0.02, -0.85]}
            scale={0.92}
            baseRotationY={-0.46}
            floatPhase={4.2}
            dragYaw={dragYaw}
          />
        </Suspense>

        <ContactShadows
          position={[0, -1.08, 0]}
          opacity={0.55}
          scale={7.8}
          blur={2.8}
          far={2.8}
          color="#000000"
          frames={1}
        />
      </Canvas>
    </HeroErrorBoundary>
  );
};

export default Hero3DCanvas;

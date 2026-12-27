import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, useGLTF } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { detectLowPowerDevice } from '../../hooks/useModelAvailability';
import { ArtworkSpec, getGarmentArtworkTexture } from '../../services/garmentArtwork';
import type { GarmentModelKind } from '../../types/store';

export type CameraPreset = 'front' | 'side' | 'back' | 'detail';

export interface Product3DCanvasProps {
  modelUrl: string;
  modelKind: GarmentModelKind;
  productSlug: string;
  artworkSpec: ArtworkSpec;
  selectedColorHex?: string;
  baseColorHex?: string;
  artworkImage?: string;
  scaleMultiplier?: number;
  positionY?: number;
  rotationY?: number;
  tintableMaterials?: string[];
  autoRotate: boolean;
  preset: CameraPreset;
  presetNonce: number;
  scrollProgress?: number;
  onUserInteract?: () => void;
  onWebGLError?: () => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  front: { pos: [0, 0.06, 3.25], target: [0, -0.02, 0] },
  side: { pos: [2.95, 0.08, 1.05], target: [0, -0.02, 0] },
  back: { pos: [0, 0.08, -3.25], target: [0, -0.02, 0] },
  detail: { pos: [0.48, 0.28, 1.82], target: [0, 0.14, 0] },
};

const SKIP_TINT_REGEX = /(button|zip|zipper|metal|brass|gold|silver|rivet|buckle|hook|label|tag|logo|eyelet)/i;

/**
 * Tailored 3D wide-leg baggy sweatpants mesh built with smooth LatheGeometry
 * silhouettes (gathered elastic waistband, relaxed hip drape, soft leg taper,
 * tucked ankle cuffs, and dangling drawcords) in true 360° interactive Three.js.
 */
const Sweatpants3DMesh: React.FC<{
  selectedColorHex?: string;
  rotationY: number;
  scrollProgress?: number;
}> = ({ selectedColorHex = '#1A1A19', rotationY, scrollProgress }) => {
  const groupRef = useRef<THREE.Group | null>(null);
  const targetColorRef = useRef(new THREE.Color(selectedColorHex));

  const pantsMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: selectedColorHex,
        roughness: 0.9,
        metalness: 0.02,
        envMapIntensity: 0.42,
      }),
    []
  );
  const cuffMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: selectedColorHex,
        roughness: 0.95,
        metalness: 0.01,
        envMapIntensity: 0.35,
      }),
    []
  );
  const drawcordMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#D8D0C2', roughness: 0.92, metalness: 0 }),
    []
  );

  const legGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.105, -0.68),
      new THREE.Vector2(0.125, -0.63),
      new THREE.Vector2(0.165, -0.45),
      new THREE.Vector2(0.185, -0.18),
      new THREE.Vector2(0.195, 0.14),
      new THREE.Vector2(0.202, 0.42),
      new THREE.Vector2(0.185, 0.62),
    ];
    const g = new THREE.LatheGeometry(pts, 32);
    g.scale(1.0, 1.0, 0.78);
    g.computeVertexNormals();
    return g;
  }, []);

  const hipGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.32, 0.20),
      new THREE.Vector2(0.365, 0.36),
      new THREE.Vector2(0.365, 0.56),
      new THREE.Vector2(0.34, 0.70),
      new THREE.Vector2(0.325, 0.78),
      new THREE.Vector2(0.28, 0.80),
    ];
    const g = new THREE.LatheGeometry(pts, 36);
    g.scale(1.0, 1.0, 0.72);
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => {
    const c = new THREE.Color(selectedColorHex);
    const hsl = { h: 0, s: 0, l: 0 };
    c.getHSL(hsl);
    if (hsl.l < 0.06) c.setHSL(hsl.h, hsl.s, 0.06);
    targetColorRef.current = c;
    pantsMat.envMapIntensity = hsl.l < 0.15 ? 0.42 : 0.7;
    cuffMat.envMapIntensity = hsl.l < 0.15 ? 0.35 : 0.6;
  }, [selectedColorHex, pantsMat, cuffMat]);

  useEffect(() => {
    return () => {
      pantsMat.dispose();
      cuffMat.dispose();
      drawcordMat.dispose();
      legGeo.dispose();
      hipGeo.dispose();
    };
  }, [pantsMat, cuffMat, drawcordMat, legGeo, hipGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    if (groupRef.current) {
      const targetRot =
        typeof scrollProgress === 'number'
          ? rotationY + scrollProgress * Math.PI * 1.45
          : rotationY;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRot,
        1 - Math.exp(-dt * 6)
      );
    }
    const a = 1 - Math.exp(-dt * 6);
    pantsMat.color.lerp(targetColorRef.current, a);
    cuffMat.color.lerp(targetColorRef.current, a);
  });

  return (
    <group ref={groupRef} position={[0, -0.02, 0]} scale={0.95}>
      {/* Smooth gathered waist & relaxed upper hip */}
      <mesh geometry={hipGeo} material={pantsMat} castShadow receiveShadow />
      {/* Ribbed elastic waistband ring (horizontal!) */}
      <mesh
        position={[0, 0.78, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1, 0.72, 1]}
        material={cuffMat}
        castShadow
        receiveShadow
      >
        <torusGeometry args={[0.315, 0.052, 16, 40]} />
      </mesh>
      {/* Natural hanging cotton drawcords */}
      <mesh position={[-0.045, 0.62, 0.25]} rotation={[0.14, 0, 0.08]} material={drawcordMat}>
        <capsuleGeometry args={[0.011, 0.26, 6, 10]} />
      </mesh>
      <mesh position={[0.048, 0.6, 0.25]} rotation={[0.14, 0, -0.07]} material={drawcordMat}>
        <capsuleGeometry args={[0.011, 0.28, 6, 10]} />
      </mesh>
      {/* Left softly tapered baggy leg */}
      <mesh
        geometry={legGeo}
        position={[-0.175, -0.1, 0]}
        rotation={[0, 0, 0.025]}
        material={pantsMat}
        castShadow
        receiveShadow
      />
      {/* Right softly tapered baggy leg */}
      <mesh
        geometry={legGeo}
        position={[0.175, -0.1, 0]}
        rotation={[0, 0, -0.025]}
        material={pantsMat}
        castShadow
        receiveShadow
      />
      {/* Tucked ribbed ankle cuffs */}
      <mesh position={[-0.158, -0.79, 0]} scale={[1, 1, 0.78]} material={cuffMat} castShadow>
        <cylinderGeometry args={[0.122, 0.112, 0.085, 24]} />
      </mesh>
      <mesh position={[0.158, -0.79, 0]} scale={[1, 1, 0.78]} material={cuffMat} castShadow>
        <cylinderGeometry args={[0.122, 0.112, 0.085, 24]} />
      </mesh>
    </group>
  );
};

const GarmentModel: React.FC<{
  modelUrl: string;
  modelKind: GarmentModelKind;
  productSlug: string;
  artworkSpec: ArtworkSpec;
  selectedColorHex?: string;
  scaleMultiplier: number;
  positionY: number;
  rotationY: number;
  tintableMaterials?: string[];
  scrollProgress?: number;
}> = ({
  modelUrl,
  modelKind,
  productSlug,
  artworkSpec,
  selectedColorHex,
  scaleMultiplier,
  positionY,
  rotationY,
  tintableMaterials,
  scrollProgress,
}) => {
  const gltf = useGLTF(modelUrl);
  const groupRef = useRef<THREE.Group | null>(null);
  const targetColorRef = useRef<THREE.Color | null>(null);
  const tintMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  const artworkTex = useMemo(
    () => getGarmentArtworkTexture(`pdp-${productSlug}`, artworkSpec),
    [productSlug, artworkSpec]
  );

  const { clonedScene, normalizedScale, centerOffset, fixRotX, decalPos, decalSize } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const tintable: THREE.MeshStandardMaterial[] = [];
    const rx = 0;

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = true;
      child.receiveShadow = true;
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const clonedMats = mats.map((m) => {
          const matClone = m.clone();
          if (matClone instanceof THREE.MeshStandardMaterial) {
            const matName = matClone.name || child.name || '';
            const allowed =
              tintableMaterials && tintableMaterials.length > 0
                ? tintableMaterials.some((n) => matName.toLowerCase().includes(n.toLowerCase()))
                : !SKIP_TINT_REGEX.test(matName);

            if (allowed) {
              matClone.userData.__origColor = matClone.color.clone();
              matClone.roughness = Math.max(0.76, matClone.roughness);
              // Clear foreign baked texture on wybe-shirt.glb so WYBE colors & stripes render cleanly
              if (modelKind === 'shirt') {
                if (artworkSpec.motif === 'stripe') {
                  const stripeMap = artworkTex.clone();
                  stripeMap.wrapS = THREE.RepeatWrapping;
                  stripeMap.wrapT = THREE.RepeatWrapping;
                  stripeMap.repeat.set(3, 2);
                  stripeMap.needsUpdate = true;
                  matClone.map = stripeMap;
                  matClone.color.set('#FFFFFF');
                } else {
                  matClone.map = null;
                  tintable.push(matClone);
                }
              } else {
                tintable.push(matClone);
              }
            }
          }
          return matClone;
        });
        child.material = Array.isArray(child.material) ? clonedMats : clonedMats[0];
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
    const fitScale = (1.72 / maxDim) * scaleMultiplier;
    tintMaterialsRef.current = tintable;

    const halfDepth = (size.z * fitScale) / 2;
    const dp: [number, number, number] =
      modelKind === 'hoodie'
        ? [0, 0.08 * scaleMultiplier, Math.max(0.34 * scaleMultiplier, halfDepth * 1.12)]
        : modelKind === 'shirt'
        ? [0, 0.14 * scaleMultiplier, Math.max(0.41 * scaleMultiplier, halfDepth + 0.03 * scaleMultiplier)]
        : [0, 0.14 * scaleMultiplier, Math.max(0.43 * scaleMultiplier, halfDepth + 0.03 * scaleMultiplier)];
    const ds: [number, number] =
      modelKind === 'hoodie'
        ? [0.62 * scaleMultiplier, 0.62 * scaleMultiplier]
        : modelKind === 'shirt'
        ? [0.56 * scaleMultiplier, 0.56 * scaleMultiplier]
        : [0.58 * scaleMultiplier, 0.58 * scaleMultiplier];

    return {
      clonedScene: clone,
      normalizedScale: fitScale,
      centerOffset: new THREE.Vector3(-center.x, -center.y, -center.z),
      fixRotX: rx,
      decalPos: dp,
      decalSize: ds,
    };
  }, [gltf.scene, modelKind, artworkSpec.motif, artworkTex, scaleMultiplier, tintableMaterials]);

  useEffect(() => {
    if (!selectedColorHex) {
      targetColorRef.current = null;
      return;
    }
    const col = new THREE.Color(selectedColorHex);
    const hsl = { h: 0, s: 0, l: 0 };
    col.getHSL(hsl);
    if (hsl.l < 0.06) col.setHSL(hsl.h, hsl.s, 0.06);
    targetColorRef.current = col;
    for (const mat of tintMaterialsRef.current) {
      mat.envMapIntensity = hsl.l < 0.15 ? 0.42 : 0.72;
    }
  }, [selectedColorHex]);

  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => m?.dispose());
      });
    };
  }, [clonedScene]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(0.05, rawDelta);
    if (groupRef.current) {
      const targetRotY =
        typeof scrollProgress === 'number'
          ? rotationY + scrollProgress * Math.PI * 1.45
          : rotationY;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        1 - Math.exp(-delta * 6.5)
      );
    }

    const lerpAmt = 1 - Math.exp(-delta * 7);
    for (const mat of tintMaterialsRef.current) {
      const desired = targetColorRef.current || (mat.userData.__origColor as THREE.Color | undefined);
      if (desired) mat.color.lerp(desired, lerpAmt);
    }
  });

  return (
    <group ref={groupRef} position={[0, positionY, 0]}>
      <group scale={normalizedScale}>
        <group position={centerOffset}>
          <primitive object={clonedScene} rotation={[fixRotX, 0, 0]} />
        </group>
      </group>

      {/* Product-specific crisp front graphic / typography printed on the 3D chest */}
      {artworkSpec.motif !== 'stripe' && (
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

const CameraRig: React.FC<{
  preset: CameraPreset;
  presetNonce: number;
  scrollProgress?: number;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ preset, presetNonce, scrollProgress, controlsRef }) => {
  const { camera, size } = useThree();
  const isAnimatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.front.pos));
  const desiredTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.front.target));
  const responsiveZoomFactor = size.width < 460 ? 1.22 : size.width < 768 ? 1.08 : 1;

  useEffect(() => {
    const p = CAMERA_PRESETS[preset];
    desiredPosRef.current.set(
      p.pos[0] * responsiveZoomFactor,
      p.pos[1],
      p.pos[2] * responsiveZoomFactor
    );
    desiredTargetRef.current.set(...p.target);
    isAnimatingRef.current = true;
  }, [preset, presetNonce, responsiveZoomFactor]);

  useEffect(() => {
    if (typeof scrollProgress !== 'number') return;
    const z = THREE.MathUtils.lerp(3.2, 2.4, Math.sin(scrollProgress * Math.PI)) * responsiveZoomFactor;
    desiredPosRef.current.set(0, THREE.MathUtils.lerp(0.06, 0.22, scrollProgress), z);
    desiredTargetRef.current.set(0, THREE.MathUtils.lerp(-0.02, 0.12, scrollProgress), 0);
    isAnimatingRef.current = true;
  }, [scrollProgress, responsiveZoomFactor]);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cancel = () => {
      isAnimatingRef.current = false;
    };
    controls.addEventListener('start', cancel);
    return () => controls.removeEventListener('start', cancel);
  }, [controlsRef]);

  useFrame((_, rawDelta) => {
    if (!isAnimatingRef.current || !controlsRef.current) return;
    const alpha = 1 - Math.exp(-Math.min(0.05, rawDelta) * 5.8);
    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();
    if (camera.position.distanceTo(desiredPosRef.current) < 0.015) {
      isAnimatingRef.current = false;
    }
  });

  return null;
};

class CanvasErrorBoundary extends Component<{ children: React.ReactNode; onError: () => void }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export const Product3DCanvas: React.FC<Product3DCanvasProps> = ({
  modelUrl,
  modelKind,
  productSlug,
  artworkSpec,
  selectedColorHex,
  scaleMultiplier = 1,
  positionY = 0,
  rotationY = 0,
  tintableMaterials,
  autoRotate,
  preset,
  presetNonce,
  scrollProgress,
  onUserInteract,
  onWebGLError,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lowPower = useMemo(() => detectLowPowerDevice(), []);
  const isScrollMode = typeof scrollProgress === 'number';

  return (
    <CanvasErrorBoundary onError={() => onWebGLError?.()}>
      <Canvas
        shadows={!lowPower}
        dpr={lowPower ? [1, 1.5] : [1, 2]}
        camera={{ position: [0, 0.06, 3.25], fov: 36, near: 0.1, far: 40 }}
        gl={{
          antialias: !lowPower,
          alpha: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          powerPreference: lowPower ? 'default' : 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            onWebGLError?.();
          });
        }}
        style={{ width: '100%', height: '100%', touchAction: isScrollMode ? 'pan-y' : 'none' }}
      >
        <ambientLight intensity={0.48} color="#F5F2EB" />
        <directionalLight
          position={[3.5, 5, 4.2]}
          intensity={1.55}
          color="#FFFDF8"
          castShadow={!lowPower}
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-3.5, 2.5, 1.5]} intensity={0.68} color="#D8D0C2" />
        <pointLight position={[0, 1.5, -2.5]} intensity={3.4} distance={7} color="#C8F169" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#F5F2EB"
            scale={[10, 6, 1]}
            position={[0, 4, 4]}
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
            intensity={1.0}
            color="#D8D0C2"
            scale={[8, 6, 1]}
            position={[-5, 2, 1]}
            rotation={[0, Math.PI / 2, 0]}
          />
        </Environment>

        <Suspense fallback={null}>
          {modelKind === 'sweatpants' ? (
            <Sweatpants3DMesh
              selectedColorHex={selectedColorHex}
              rotationY={rotationY}
              scrollProgress={scrollProgress}
            />
          ) : (
            <GarmentModel
              modelUrl={modelUrl}
              modelKind={modelKind}
              productSlug={productSlug}
              artworkSpec={artworkSpec}
              selectedColorHex={selectedColorHex}
              scaleMultiplier={scaleMultiplier}
              positionY={positionY}
              rotationY={rotationY}
              tintableMaterials={tintableMaterials}
              scrollProgress={scrollProgress}
            />
          )}
          <ContactShadows
            position={[0, -0.96, 0]}
            opacity={0.55}
            scale={4.5}
            blur={2.5}
            far={2.6}
            color="#000000"
            frames={1}
          />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          enableDamping
          dampingFactor={0.07}
          enableZoom={!isScrollMode}
          enableRotate={!isScrollMode}
          minDistance={1.55}
          maxDistance={4.8}
          minPolarAngle={Math.PI * 0.14}
          maxPolarAngle={Math.PI * 0.65}
          autoRotate={autoRotate && !isScrollMode}
          autoRotateSpeed={1.2}
          onStart={() => onUserInteract?.()}
        />

        <CameraRig
          preset={preset}
          presetNonce={presetNonce}
          scrollProgress={scrollProgress}
          controlsRef={controlsRef}
        />
      </Canvas>
    </CanvasErrorBoundary>
  );
};

export default Product3DCanvas;

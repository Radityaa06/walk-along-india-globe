"use client";

import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { EARTH_RADIUS } from "@/lib/geo";
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
  EARTH_FRAGMENT_SHADER,
  EARTH_VERTEX_SHADER,
} from "@/components/globe/EarthShaders";
import {
  IndiaStatesLayer,
} from "@/components/globe/IndiaStatesLayer";
import type { Destination, IndiaGeoFeature } from "@/types/india";

interface EarthGlobeProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredRegionRef: React.MutableRefObject<string | null>;
  selectedRegionRef: React.MutableRefObject<string | null>;
  selectedDestinationRef: React.MutableRefObject<Destination | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onHoverChange?: (name: string | null) => void;
  onSelectRegion: (feature: IndiaGeoFeature) => void;
  onRegionsLoaded?: (features: IndiaGeoFeature[]) => void;
  onReady?: () => void;
}

const TEXTURE_PATHS = [
  "/textures/earth-day.jpg",
  "/textures/india-4k-relief.jpg",
  "/textures/earth-bump.png",
  "/textures/earth-water.png",
  "/textures/earth-night.jpg",
  "/textures/earth-clouds.png",
];

const EARTH_SPHERE_ARGS: [number, number, number] = [EARTH_RADIUS, 160, 120];
const CLOUD_SPHERE_ARGS: [number, number, number] = [EARTH_RADIUS * 1.006, 96, 72];
const ATMO_SPHERE_ARGS: [number, number, number] = [EARTH_RADIUS * 1.048, 96, 72];
const SUN_LIGHT_POS: [number, number, number] = [12, 9, -14];

const configuredTextures = new WeakSet<THREE.Texture>();

function configureLoadedTexturesOnce(loaded: THREE.Texture[], maxAniso: number) {
  const srgbIndices = new Set([0, 1, 4]);
  loaded.forEach((tex, idx) => {
    if (configuredTextures.has(tex)) return;
    configuredTextures.add(tex);
    tex.colorSpace = srgbIndices.has(idx) ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = maxAniso;
    tex.needsUpdate = true;
  });
}

function createStarfieldBuffers() {
  const count = 2600;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const u = nextRand();
    const v = nextRand();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = 65 + nextRand() * 55;

    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const temp = nextRand();
    const brightness = 0.35 + nextRand() * 0.65;
    if (temp < 0.2) {
      colors[i * 3] = 0.78 * brightness;
      colors[i * 3 + 1] = 0.87 * brightness;
      colors[i * 3 + 2] = 1.0 * brightness;
    } else if (temp > 0.85) {
      colors[i * 3] = 1.0 * brightness;
      colors[i * 3 + 1] = 0.91 * brightness;
      colors[i * 3 + 2] = 0.74 * brightness;
    } else {
      colors[i * 3] = 0.94 * brightness;
      colors[i * 3 + 1] = 0.96 * brightness;
      colors[i * 3 + 2] = 1.0 * brightness;
    }
  }

  return { positions, colors };
}

const SpaceStars = React.memo(function SpaceStars() {
  const { positions, colors } = useMemo(() => createStarfieldBuffers(), []);

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.82}
        depthWrite={false}
      />
    </points>
  );
});

export const EarthGlobe = React.memo(function EarthGlobe({
  scrollProgressRef,
  hoveredRegionRef,
  selectedRegionRef,
  selectedDestinationRef,
  overlayCanvasRef,
  onHoverChange,
  onSelectRegion,
  onRegionsLoaded,
  onReady,
}: EarthGlobeProps) {
  const { gl } = useThree();
  const cloudsRef = useRef<THREE.Mesh>(null);
  const cloudMatRef = useRef<THREE.MeshPhongMaterial>(null);
  const earthMatRef = useRef<THREE.ShaderMaterial>(null);
  const atmoMatRef = useRef<THREE.ShaderMaterial>(null);

  const maxAniso = useMemo(() => Math.min(8, gl.capabilities.getMaxAnisotropy()), [gl]);

  const handleTexturesLoad = useMemo(
    () => (loaded: THREE.Texture | THREE.Texture[]) => {
      if (Array.isArray(loaded)) {
        configureLoadedTexturesOnce(loaded, maxAniso);
      }
    },
    [maxAniso]
  );

  const [dayMap, indiaDetailMap, bumpMap, waterMap, nightMap, cloudsMap] = useTexture(
    TEXTURE_PATHS,
    handleTexturesLoad
  );

  useEffect(() => {
    onReady?.();
  }, [onReady]);

  const earthUniforms = useMemo(
    () => ({
      uDayMap: { value: dayMap },
      uIndiaDetailMap: { value: indiaDetailMap },
      uBumpMap: { value: bumpMap },
      uWaterMap: { value: waterMap },
      uNightMap: { value: nightMap },
      uSunDir: { value: new THREE.Vector3(0.58, 0.44, -0.68).normalize() },
      uDetailBlend: { value: 0.0 },
    }),
    [dayMap, indiaDetailMap, bumpMap, waterMap, nightMap]
  );

  const atmosphereUniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(0.58, 0.44, -0.68).normalize() },
      uGlowIntensity: { value: 1.0 },
    }),
    []
  );

  useFrame((_, delta) => {
    const p = scrollProgressRef.current;

    if (earthMatRef.current) {
      earthMatRef.current.uniforms.uDetailBlend.value = THREE.MathUtils.smoothstep(p, 0.16, 0.56);
    }

    if (atmoMatRef.current) {
      atmoMatRef.current.uniforms.uGlowIntensity.value = THREE.MathUtils.lerp(1.05, 0.72, p);
    }

    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += Math.min(delta, 0.05) * 0.0045;
    }
    if (cloudMatRef.current) {
      cloudMatRef.current.opacity = THREE.MathUtils.lerp(
        0.22,
        0.035,
        THREE.MathUtils.smoothstep(p, 0.25, 0.75)
      );
    }
  });

  return (
    <group>
      <SpaceStars />

      <directionalLight position={SUN_LIGHT_POS} intensity={1.85} color="#fff7eb" />
      <ambientLight intensity={0.08} color="#8ab4f8" />

      <mesh>
        <sphereGeometry args={EARTH_SPHERE_ARGS} />
        <shaderMaterial
          ref={earthMatRef}
          vertexShader={EARTH_VERTEX_SHADER}
          fragmentShader={EARTH_FRAGMENT_SHADER}
          uniforms={earthUniforms}
        />
      </mesh>

      <mesh ref={cloudsRef}>
        <sphereGeometry args={CLOUD_SPHERE_ARGS} />
        <meshPhongMaterial
          ref={cloudMatRef}
          map={cloudsMap}
          transparent
          opacity={0.22}
          depthWrite={false}
          shininess={5}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={ATMO_SPHERE_ARGS} />
        <shaderMaterial
          ref={atmoMatRef}
          vertexShader={ATMOSPHERE_VERTEX_SHADER}
          fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
          uniforms={atmosphereUniforms}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </mesh>

      <IndiaStatesLayer
        scrollProgressRef={scrollProgressRef}
        hoveredRegionRef={hoveredRegionRef}
        selectedRegionRef={selectedRegionRef}
        selectedDestinationRef={selectedDestinationRef}
        overlayCanvasRef={overlayCanvasRef}
        onHoverChange={onHoverChange}
        onSelectRegion={onSelectRegion}
        onRegionsLoaded={onRegionsLoaded}
      />
    </group>
  );
});

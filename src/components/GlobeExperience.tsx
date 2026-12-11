"use client";

import React, {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { EarthGlobe } from "@/components/globe/EarthGlobe";
import { CameraRig, type CameraTelemetry, type FocusTarget } from "@/components/globe/CameraRig";
import { WalkAlongHUD, type TelemetryDomTargets } from "@/components/ui/WalkAlongHUD";
import { DestinationSearchDrawer } from "@/components/ui/DestinationSearchDrawer";
import { WebGLFallback } from "@/components/WebGLFallback";
import { INDIA_CENTER } from "@/lib/geo";
import { REGION_METADATA } from "@/data/destinations";
import type { Destination, IndiaGeoFeature } from "@/types/india";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("WebGL Globe error:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

const CAMERA_CONFIG = {
  fov: 38,
  near: 0.05,
  far: 250,
  position: [0, 0, 8.8] as [number, number, number],
};

// Opaque WebGL2 fast-path without MSAA resolve stalls on macOS Metal ANGLE
const GL_CONFIG = {
  antialias: false,
  powerPreference: "default" as const,
  alpha: false,
  preserveDrawingBuffer: false,
  stencil: false,
};

// Cap high-density displays to avoid excessive fill-rate cost in the shader-heavy globe.
const DPR_RANGE: [number, number] = [1, 1.5];
const BG_COLOR_ARGS: [string] = ["#020308"];
const CANVAS_WRAPPER_STYLE: React.CSSProperties = { transform: "translateZ(0)" };

interface GlobeCanvasProps {
  scrollTargetRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredRegionRef: React.MutableRefObject<string | null>;
  selectedRegionRef: React.MutableRefObject<string | null>;
  selectedDestinationRef: React.MutableRefObject<Destination | null>;
  focusTargetRef: React.MutableRefObject<FocusTarget | null>;
  resetSeqRef: React.MutableRefObject<number>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onHoverChange: (name: string | null) => void;
  onSelectRegion: (feature: IndiaGeoFeature) => void;
  onRegionsLoaded: (features: IndiaGeoFeature[]) => void;
  onTelemetryFrame: (telemetry: CameraTelemetry) => void;
  onUserInteracted: () => void;
  onReady: () => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

const GlobeCanvas = React.memo(function GlobeCanvas({
  scrollTargetRef,
  scrollProgressRef,
  hoveredRegionRef,
  selectedRegionRef,
  selectedDestinationRef,
  focusTargetRef,
  resetSeqRef,
  overlayCanvasRef,
  onHoverChange,
  onSelectRegion,
  onRegionsLoaded,
  onTelemetryFrame,
  onUserInteracted,
  onReady,
  onContextLost,
  onContextRestored,
}: GlobeCanvasProps) {
  return (
    <div style={CANVAS_WRAPPER_STYLE} className="fixed inset-0 z-0">
      <Canvas
        dpr={DPR_RANGE}
        camera={CAMERA_CONFIG}
        gl={GL_CONFIG}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.style.cursor = "auto";
          canvas.addEventListener("webglcontextlost", (event) => {
            // Prevent the browser from permanently discarding the context; show the
            // compatibility view until WebGL reports that it has recovered.
            event.preventDefault();
            onContextLost();
          });
          canvas.addEventListener("webglcontextrestored", () => {
            onContextRestored();
          });
        }}
        className="h-full w-full touch-none"
      >
        <color attach="background" args={BG_COLOR_ARGS} />
        <Suspense fallback={null}>
          <EarthGlobe
            scrollProgressRef={scrollProgressRef}
            hoveredRegionRef={hoveredRegionRef}
            selectedRegionRef={selectedRegionRef}
            selectedDestinationRef={selectedDestinationRef}
            overlayCanvasRef={overlayCanvasRef}
            onHoverChange={onHoverChange}
            onSelectRegion={onSelectRegion}
            onRegionsLoaded={onRegionsLoaded}
            onReady={onReady}
          />
          <CameraRig
            scrollTargetRef={scrollTargetRef}
            scrollProgressRef={scrollProgressRef}
            focusTargetRef={focusTargetRef}
            resetSeqRef={resetSeqRef}
            onTelemetryFrame={onTelemetryFrame}
            onUserInteracted={onUserInteracted}
          />
        </Suspense>
      </Canvas>
    </div>
  );
});

function SpaceLoader({ visible }: { visible: boolean }) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#020308] transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="h-12 w-12 animate-pulse rounded-full border border-[#e5c158]/35 bg-[radial-gradient(circle_at_35%_35%,rgba(90,165,255,0.45),rgba(5,10,24,0.95))] shadow-[0_0_40px_rgba(76,168,255,0.25)]" />
      <p className="mt-5 font-serif text-sm tracking-[0.32em] uppercase text-[#e5c158]/90">
        WALKABOUT
      </p>
      <p className="mt-1.5 text-[10px] tracking-[0.22em] uppercase text-zinc-500">
        Explore India. Your Way.
      </p>
    </div>
  );
}

const emptySubscribe = () => () => {};
const getClientWebGLSnapshot = () => detectWebGLSupport();
const getServerWebGLSnapshot = () => null;

function computePhaseIndex(progress: number): number {
  if (progress < 0.24) return 0;
  if (progress < 0.48) return 1;
  if (progress < 0.78) return 2;
  return 3;
}

export function GlobeExperience() {
  const webglReady = useSyncExternalStore(
    emptySubscribe,
    getClientWebGLSnapshot,
    getServerWebGLSnapshot
  );
  const [sceneMounted, setSceneMounted] = useState(false);
  const [loaderUnmounted, setLoaderUnmounted] = useState(false);
  const [webglContextLost, setWebglContextLost] = useState(false);

  useEffect(() => {
    if (!sceneMounted) return;
    const timer = setTimeout(() => setLoaderUnmounted(true), 750);
    return () => clearTimeout(timer);
  }, [sceneMounted]);

  // Refs passed to isolated GlobeCanvas
  const scrollTargetRef = useRef(0);
  const scrollProgressRef = useRef(0);
  const hoveredRegionRef = useRef<string | null>(null);
  const selectedRegionRef = useRef<string | null>(null);
  const selectedDestinationRef = useRef<Destination | null>(null);
  const focusTargetRef = useRef<FocusTarget | null>(null);
  const resetSeqRef = useRef(0);
  const focusSeqCounterRef = useRef(0);

  // Single 2D overlay canvas for all 36 proportional map labels + hover pill
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const telemetryDomRef = useRef<TelemetryDomTargets | null>(null);

  const handleRegisterTelemetryDom = useCallback((targets: TelemetryDomTargets | null) => {
    telemetryDomRef.current = targets;
  }, []);

  // Discrete React UI states
  const [hudState, setHudState] = useState({
    phaseIndex: 0,
    showReset: false,
    canSelectStates: false,
    isZoomedIntoMap: false,
    isFarOrbit: true,
  });

  const lastDiscreteRef = useRef({
    phaseIndex: 0,
    showReset: false,
    canSelectStates: false,
    isZoomedIntoMap: false,
    isFarOrbit: true,
    lastAltText: "",
    lastCoordsText: "",
  });

  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<Destination | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [regionsByName, setRegionsByName] = useState<Record<string, IndiaGeoFeature>>({});

  const handleHoverChange = useCallback((name: string | null) => {
    telemetryDomRef.current?.setPromptText(
      name ? `Click to explore ${name}` : "Select any Indian State or Union Territory"
    );
  }, []);

  const handleTelemetryFrame = useCallback((t: CameraTelemetry) => {
    const altText = `ALT ${t.altitudeKm.toLocaleString()} KM`;
    const mobileAltText = `${t.altitudeKm.toLocaleString()} KM`;
    const coordsText = `${t.lat.toFixed(2)}°N · ${t.lon.toFixed(2)}°E`;

    if (
      altText !== lastDiscreteRef.current.lastAltText ||
      coordsText !== lastDiscreteRef.current.lastCoordsText
    ) {
      lastDiscreteRef.current.lastAltText = altText;
      lastDiscreteRef.current.lastCoordsText = coordsText;
      telemetryDomRef.current?.updateTelemetryText(altText, mobileAltText, coordsText);
    }

    const nextPhase = computePhaseIndex(t.progress);
    const nextReset = t.progress > 0.28;
    const nextCanSelect = t.progress >= 0.38;
    const nextZoomedMap = t.progress >= 0.34;
    const nextFarOrbit = t.progress < 0.28;

    const prev = lastDiscreteRef.current;
    if (
      nextPhase !== prev.phaseIndex ||
      nextReset !== prev.showReset ||
      nextCanSelect !== prev.canSelectStates ||
      nextZoomedMap !== prev.isZoomedIntoMap ||
      nextFarOrbit !== prev.isFarOrbit
    ) {
      prev.phaseIndex = nextPhase;
      prev.showReset = nextReset;
      prev.canSelectStates = nextCanSelect;
      prev.isZoomedIntoMap = nextZoomedMap;
      prev.isFarOrbit = nextFarOrbit;
      setHudState({
        phaseIndex: nextPhase,
        showReset: nextReset,
        canSelectStates: nextCanSelect,
        isZoomedIntoMap: nextZoomedMap,
        isFarOrbit: nextFarOrbit,
      });
    }
  }, []);

  const handleRegionsLoaded = useCallback((features: IndiaGeoFeature[]) => {
    const map: Record<string, IndiaGeoFeature> = {};
    for (const f of features) {
      map[f.properties.name] = f;
    }
    setRegionsByName(map);
  }, []);

  const setFocus = useCallback((lat: number, lon: number, zoomMin?: number) => {
    focusSeqCounterRef.current += 1;
    focusTargetRef.current = {
      lat,
      lon,
      zoomMin,
      seq: focusSeqCounterRef.current,
    };
  }, []);

  const handleSelectRegion = useCallback(
    (feature: IndiaGeoFeature) => {
      const name = feature.properties.name;
      const [lon, lat] = feature.properties.centroid;
      selectedRegionRef.current = name;
      selectedDestinationRef.current = null;
      setSelectedRegion(name);
      setSelectedDestination(null);
      setIsSearchOpen(true);
      setHasInteracted(true);
      setFocus(lat, lon, 0.85);
    },
    [setFocus]
  );

  const handleSelectRegionByName = useCallback(
    (regionName: string | null) => {
      selectedDestinationRef.current = null;
      setSelectedDestination(null);
      setHasInteracted(true);

      if (!regionName) {
        selectedRegionRef.current = null;
        setSelectedRegion(null);
        setFocus(INDIA_CENTER.lat, INDIA_CENTER.lon, 0.65);
        return;
      }

      selectedRegionRef.current = regionName;
      setSelectedRegion(regionName);
      const feat = regionsByName[regionName];
      const meta = REGION_METADATA[regionName];
      if (feat) {
        const [lon, lat] = feat.properties.centroid;
        setFocus(lat, lon, 0.85);
      } else if (meta) {
        const [lon, lat] = meta.centroid;
        setFocus(lat, lon, 0.85);
      }
    },
    [regionsByName, setFocus]
  );

  const handlePickRegionFromSearch = useCallback(
    (regionName: string) => {
      handleSelectRegionByName(regionName);
      setIsSearchOpen(true);
    },
    [handleSelectRegionByName]
  );

  const handleSelectDestination = useCallback(
    (destination: Destination) => {
      selectedRegionRef.current = destination.regionName;
      selectedDestinationRef.current = destination;
      setSelectedRegion(destination.regionName);
      setSelectedDestination(destination);
      setIsSearchOpen(true);
      setHasInteracted(true);
      setFocus(destination.lat, destination.lon, 0.88);
    },
    [setFocus]
  );

  const handleResetView = useCallback(() => {
    selectedRegionRef.current = null;
    selectedDestinationRef.current = null;
    hoveredRegionRef.current = null;
    focusTargetRef.current = null;
    resetSeqRef.current += 1;

    setSelectedRegion(null);
    setSelectedDestination(null);
    setIsSearchOpen(false);
  }, []);

  const handleJumpToProgress = useCallback((target: number) => {
    setHasInteracted(true);
    scrollTargetRef.current = THREE.MathUtils.clamp(target, 0, 1);
    if (target < 0.35) {
      selectedRegionRef.current = null;
      selectedDestinationRef.current = null;
      focusTargetRef.current = null;
      setSelectedRegion(null);
      setSelectedDestination(null);
    }
  }, []);

  const handleUserInteracted = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneMounted(true);
  }, []);

  const handleWebGLContextLost = useCallback(() => {
    setWebglContextLost(true);
  }, []);

  const handleWebGLContextRestored = useCallback(() => {
    setWebglContextLost(false);
  }, []);

  if (webglReady === false) {
    return <WebGLFallback reason="unsupported" />;
  }

  return (
    <WebGLErrorBoundary fallback={<WebGLFallback reason="render-error" />}>
      <main className="relative h-screen w-screen overflow-hidden bg-[#020308] select-none">
        {webglContextLost && (
          <div className="fixed inset-0 z-[60]">
            <WebGLFallback reason="context-lost" />
          </div>
        )}
        {!loaderUnmounted && <SpaceLoader visible={!sceneMounted || webglReady === null} />}

        {webglReady && (
          <GlobeCanvas
            scrollTargetRef={scrollTargetRef}
            scrollProgressRef={scrollProgressRef}
            hoveredRegionRef={hoveredRegionRef}
            selectedRegionRef={selectedRegionRef}
            selectedDestinationRef={selectedDestinationRef}
            focusTargetRef={focusTargetRef}
            resetSeqRef={resetSeqRef}
            overlayCanvasRef={overlayCanvasRef}
            onHoverChange={handleHoverChange}
            onSelectRegion={handleSelectRegion}
            onRegionsLoaded={handleRegionsLoaded}
            onTelemetryFrame={handleTelemetryFrame}
            onUserInteracted={handleUserInteracted}
            onReady={handleSceneReady}
            onContextLost={handleWebGLContextLost}
            onContextRestored={handleWebGLContextRestored}
          />
        )}

        {/* Single 2D Overlay Canvas for all 36 proportional map labels + hover pill */}
        <canvas
          ref={overlayCanvasRef}
          className="pointer-events-none fixed inset-0 z-10 h-full w-full"
        />

        <WalkAlongHUD
          phaseIndex={hudState.phaseIndex}
          showReset={hudState.showReset || Boolean(selectedRegion)}
          showSpaceSearch={!hudState.isZoomedIntoMap && !isSearchOpen}
          showStatePrompt={hudState.canSelectStates && !selectedRegion && !isSearchOpen}
          showScrollHint={hudState.isFarOrbit && !hasInteracted && !isSearchOpen}
          selectedRegion={selectedRegion}
          onRegisterTelemetryDom={handleRegisterTelemetryDom}
          onOpenSearch={() => setIsSearchOpen(true)}
          onResetView={handleResetView}
          onJumpToProgress={handleJumpToProgress}
          onPickRegionFromSearch={handlePickRegionFromSearch}
          onPickDestinationFromSearch={handleSelectDestination}
        />

        <DestinationSearchDrawer
          isOpen={isSearchOpen}
          selectedRegion={selectedRegion}
          selectedDestination={selectedDestination}
          onClose={() => setIsSearchOpen(false)}
          onSelectRegionByName={handleSelectRegionByName}
          onSelectDestination={handleSelectDestination}
        />
      </main>
    </WebGLErrorBoundary>
  );
}

"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EARTH_RADIUS, INDIA_CENTER, latLonToVector3 } from "@/lib/geo";

export interface CameraTelemetry {
  progress: number;
  altitudeKm: number;
  lat: number;
  lon: number;
  introComplete: boolean;
}

export interface FocusTarget {
  lat: number;
  lon: number;
  zoomMin?: number;
  seq: number;
}

interface CameraRigProps {
  scrollTargetRef: React.MutableRefObject<number>;
  scrollProgressRef: React.MutableRefObject<number>;
  focusTargetRef: React.MutableRefObject<FocusTarget | null>;
  resetSeqRef: React.MutableRefObject<number>;
  onTelemetryFrame?: (telemetry: CameraTelemetry) => void;
  onUserInteracted?: () => void;
}

export const CameraRig = React.memo(function CameraRig({
  scrollTargetRef,
  scrollProgressRef,
  focusTargetRef,
  resetSeqRef,
  onTelemetryFrame,
  onUserInteracted,
}: CameraRigProps) {
  const { camera, size, gl } = useThree();

  const introElapsedRef = useRef(0);
  const introDoneRef = useRef(false);
  const userInterruptedIntroRef = useRef(false);

  // Spin once (full 360° orbit) and stop dead-center on India (21.7°N, 79.0°E)
  const currentLatRef = useRef(6.0);
  const currentLonRef = useRef(INDIA_CENTER.lon - 360);

  const handledFocusSeqRef = useRef(0);
  const handledResetSeqRef = useRef(0);

  const camPosVec = useRef(new THREE.Vector3());
  const lookAtVec = useRef(new THREE.Vector3());
  const centerVec = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    const dom = gl.domElement;

    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("aside") || target?.closest("[data-search-overlay]")) return;

      e.preventDefault();
      userInterruptedIntroRef.current = true;
      introDoneRef.current = true;
      onUserInteracted?.();

      const normDelta =
        e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * 300 : e.deltaY;
      const step = THREE.MathUtils.clamp(normDelta * 0.00075, -0.1, 0.1);
      scrollTargetRef.current = THREE.MathUtils.clamp(scrollTargetRef.current + step, 0, 1);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        userInterruptedIntroRef.current = true;
        introDoneRef.current = true;
        onUserInteracted?.();
        scrollTargetRef.current = THREE.MathUtils.clamp(scrollTargetRef.current + 0.08, 0, 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        userInterruptedIntroRef.current = true;
        introDoneRef.current = true;
        onUserInteracted?.();
        scrollTargetRef.current = THREE.MathUtils.clamp(scrollTargetRef.current - 0.08, 0, 1);
      }
    };

    let touchStartY: number | null = null;
    let pinchStartDist: number | null = null;

    const getTouchDist = (t1: Touch, t2: Touch) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const handleTouchStart = (e: TouchEvent) => {
      userInterruptedIntroRef.current = true;
      introDoneRef.current = true;
      onUserInteracted?.();

      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        pinchStartDist = null;
      } else if (e.touches.length === 2) {
        pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
        touchStartY = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist !== null) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const delta = (dist - pinchStartDist) * 0.0028;
        pinchStartDist = dist;
        scrollTargetRef.current = THREE.MathUtils.clamp(scrollTargetRef.current + delta, 0, 1);
      } else if (e.touches.length === 1 && touchStartY !== null) {
        e.preventDefault();
        const y = e.touches[0].clientY;
        const deltaY = touchStartY - y;
        touchStartY = y;
        scrollTargetRef.current = THREE.MathUtils.clamp(
          scrollTargetRef.current + deltaY * 0.0022,
          0,
          1
        );
      }
    };

    // Globe rotation is locked to India: no pointer drag rotation allowed
    window.addEventListener("wheel", handleWheel, { passive: false });
    dom.addEventListener("touchstart", handleTouchStart, { passive: true });
    dom.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      dom.removeEventListener("touchstart", handleTouchStart);
      dom.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gl, onUserInteracted, scrollTargetRef]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (resetSeqRef.current !== handledResetSeqRef.current) {
      handledResetSeqRef.current = resetSeqRef.current;
      scrollTargetRef.current = 0.08;
    }

    const focusTarget = focusTargetRef.current;
    if (focusTarget && focusTarget.seq !== handledFocusSeqRef.current) {
      handledFocusSeqRef.current = focusTarget.seq;
      userInterruptedIntroRef.current = true;
      introDoneRef.current = true;
      if (focusTarget.zoomMin !== undefined && scrollTargetRef.current < focusTarget.zoomMin) {
        scrollTargetRef.current = focusTarget.zoomMin;
      }
    }

    // 1. Spin Earth once (360°) and stop cleanly centered on India
    let introDistOffset = 0;
    if (!introDoneRef.current && !userInterruptedIntroRef.current) {
      introElapsedRef.current += delta;
      const duration = 3.5;
      const t = Math.min(introElapsedRef.current / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3.0);

      currentLonRef.current = THREE.MathUtils.lerp(
        INDIA_CENTER.lon - 360,
        INDIA_CENTER.lon,
        eased
      );
      currentLatRef.current = THREE.MathUtils.lerp(6.0, INDIA_CENTER.lat, eased);
      scrollTargetRef.current = THREE.MathUtils.lerp(0.0, 0.08, eased);
      introDistOffset = (1 - eased) * 0.9;

      if (t >= 1) {
        introDoneRef.current = true;
      }
    } else {
      // Strictly anchored to India (or selected Indian state/destination)
      const targetLat = focusTarget ? focusTarget.lat : INDIA_CENTER.lat;
      const targetLon = focusTarget ? focusTarget.lon : INDIA_CENTER.lon;

      const geoDamp = 1 - Math.exp(-6.0 * delta);
      currentLatRef.current = THREE.MathUtils.lerp(currentLatRef.current, targetLat, geoDamp);
      currentLonRef.current = THREE.MathUtils.lerp(currentLonRef.current, targetLon, geoDamp);
    }

    // 2. Smooth scroll damping
    const scrollDamp = 1 - Math.exp(-8.5 * delta);
    scrollProgressRef.current = THREE.MathUtils.lerp(
      scrollProgressRef.current,
      scrollTargetRef.current,
      scrollDamp
    );
    const p = scrollProgressRef.current;

    // 3. Exponential approach from full space globe -> India -> state close-up
    // p=0 -> ~7.6 | p=0.55 -> ~4.48 | p=0.80 -> ~3.62 | p=1.0 -> ~3.02
    const aspect = size.width / Math.max(size.height, 1);
    const responsiveScale = aspect < 0.95 ? Math.min(1.62, 0.95 / aspect) : 1.0;

    const baseDist =
      (EARTH_RADIUS + 5.6 * Math.pow(1 - p * 0.67, 1.55) + introDistOffset) * responsiveScale;

    // 4. Subtle southward pitch at close altitude to keep Earth's curved horizon visible
    const tiltFactor = THREE.MathUtils.smoothstep(p, 0.35, 1.0);
    const camLat = currentLatRef.current - 8.2 * tiltFactor;
    const camLon = currentLonRef.current;

    latLonToVector3(camLat, camLon, baseDist, camPosVec.current);
    camera.position.copy(camPosVec.current);

    const lookSurface = latLonToVector3(
      currentLatRef.current + 2.2 * tiltFactor,
      camLon,
      EARTH_RADIUS * 0.94,
      lookAtVec.current
    );
    const lookBlend = THREE.MathUtils.smoothstep(p, 0.25, 0.92) * 0.9;
    lookAtVec.current.lerpVectors(centerVec.current, lookSurface, lookBlend);

    camera.up.set(0, 1, 0);
    camera.lookAt(lookAtVec.current);

    // 5. Telemetry callback
    if (onTelemetryFrame) {
      const altitudeRatio = Math.max(
        0.14,
        (baseDist / responsiveScale - EARTH_RADIUS) / EARTH_RADIUS
      );
      onTelemetryFrame({
        progress: p,
        altitudeKm: Math.round(altitudeRatio * 6371),
        lat: currentLatRef.current,
        lon: currentLonRef.current,
        introComplete: introDoneRef.current,
      });
    }
  });

  return null;
});

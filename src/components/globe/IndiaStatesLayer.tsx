"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree, ThreeEvent } from "@react-three/fiber";
import {
  buildSphericalRegionGeometry,
  EARTH_RADIUS,
  latLonToVector3,
  type BuiltRegionGeometry,
} from "@/lib/geo";
import { DESTINATIONS } from "@/data/destinations";
import type { Destination, IndiaGeoCollection, IndiaGeoFeature } from "@/types/india";

interface IndiaStatesLayerProps {
  scrollProgressRef: React.MutableRefObject<number>;
  hoveredRegionRef: React.MutableRefObject<string | null>;
  selectedRegionRef: React.MutableRefObject<string | null>;
  selectedDestinationRef: React.MutableRefObject<Destination | null>;
  overlayCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onHoverChange?: (name: string | null) => void;
  onSelectRegion: (feature: IndiaGeoFeature) => void;
  onRegionsLoaded?: (features: IndiaGeoFeature[]) => void;
}

interface CompiledRegion {
  feature: IndiaGeoFeature;
  built: BuiltRegionGeometry;
  centroidPos: THREE.Vector3;
  leftEdgePos: THREE.Vector3;
  rightEdgePos: THREE.Vector3;
  centroidNormal: THREE.Vector3;
  centroidQuaternion: THREE.Quaternion;
  isCompact: boolean;
  displayLabel: string;
  baseFontSizePx: number;
  fillMaterial: THREE.MeshBasicMaterial;
  borderMaterial: THREE.MeshBasicMaterial;
  borderHaloMaterial: THREE.MeshBasicMaterial;
  dotMaterial: THREE.MeshBasicMaterial | null;
}

interface CompiledPlace {
  dest: Destination;
  pos: THREE.Vector3;
  normal: THREE.Vector3;
}

const GOLD_BORDER = new THREE.Color("#e8c35a");
const GOLD_HOVER = new THREE.Color("#ffe58f");
const GOLD_SELECTED = new THREE.Color("#fff0b3");
const UP_VEC = new THREE.Vector3(0, 0, 1);

const COMPACT_HIT_ARGS: [number, number] = [0.036, 18];
const COMPACT_DOT_ARGS: [number, number] = [0.008, 16];
const DEST_DOT_ARGS: [number, number] = [0.013, 24];
const DEST_RING_ARGS: [number, number, number] = [0.022, 0.03, 32];

const SHORT_MAP_LABELS: Record<string, string> = {
  "Dadra and Nagar Haveli and Daman and Diu": "Daman & Diu",
  "Andaman and Nicobar Islands": "Andaman & Nicobar",
  "Jammu and Kashmir": "J & K",
  "Arunachal Pradesh": "Arunachal",
  "Himachal Pradesh": "Himachal",
  "Madhya Pradesh": "Madhya Pradesh",
  "Uttar Pradesh": "Uttar Pradesh",
  "Andhra Pradesh": "Andhra Pradesh",
};

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export const IndiaStatesLayer = React.memo(function IndiaStatesLayer({
  scrollProgressRef,
  hoveredRegionRef,
  selectedRegionRef,
  selectedDestinationRef,
  overlayCanvasRef,
  onHoverChange,
  onSelectRegion,
  onRegionsLoaded,
}: IndiaStatesLayerProps) {
  const { camera, size, gl } = useThree();
  const [geoData, setGeoData] = useState<IndiaGeoCollection | null>(null);

  const statesRootRef = useRef<THREE.Group>(null);
  const regionGroupRefs = useRef<Record<string, THREE.Group | null>>({});
  const destMarkerGroupRef = useRef<THREE.Group>(null);
  const destRingMeshRef = useRef<THREE.Mesh>(null);
  const labelsInteractiveRef = useRef(false);
  const projectedVec = useRef(new THREE.Vector3());
  const leftProjVec = useRef(new THREE.Vector3());
  const rightProjVec = useRef(new THREE.Vector3());
  const camDirVec = useRef(new THREE.Vector3());
  const canvasSizeCacheRef = useRef({ w: 0, h: 0, dpr: 1 });

  useEffect(() => {
    let active = true;
    fetch("/data/india-regions.json")
      .then((res) => res.json())
      .then((data: IndiaGeoCollection) => {
        if (!active) return;
        setGeoData(data);
        onRegionsLoaded?.(data.features);
      })
      .catch((err) => {
        console.error("Failed to load India regions GeoJSON:", err);
      });
    return () => {
      active = false;
    };
  }, [onRegionsLoaded]);

  const compiledRegions: CompiledRegion[] = useMemo(() => {
    if (!geoData) return [];

    return geoData.features.map((feature) => {
      const built = buildSphericalRegionGeometry(
        feature,
        EARTH_RADIUS * 1.0072,
        EARTH_RADIUS * 1.0088
      );
      const [lon, lat] = feature.properties.centroid;
      const centroidPos = latLonToVector3(lat, lon, EARTH_RADIUS * 1.0095);
      const halfW = Math.max(0.15, built.largestPolyWidthDeg * 0.42);
      const leftEdgePos = latLonToVector3(lat, lon - halfW, EARTH_RADIUS * 1.0095);
      const rightEdgePos = latLonToVector3(lat, lon + halfW, EARTH_RADIUS * 1.0095);

      const centroidNormal = centroidPos.clone().normalize();
      const centroidQuaternion = new THREE.Quaternion().setFromUnitVectors(UP_VEC, centroidNormal);
      const isCompact = built.angularSpanDeg < 1.35;

      const sizeFactor = THREE.MathUtils.clamp(Math.sqrt(built.largestPolyArea) / 7.5, 0, 1);
      const baseFontSizePx = Number((7.5 + sizeFactor * 5.8).toFixed(1));
      const displayLabel = SHORT_MAP_LABELS[feature.properties.name] ?? feature.properties.name;

      const fillMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#f5d778"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.FrontSide,
      });

      const borderMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#f0cb63"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const borderHaloMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color("#050810"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });

      const dotMaterial = isCompact
        ? new THREE.MeshBasicMaterial({
            color: new THREE.Color("#ffe58f"),
            transparent: true,
            opacity: 0,
            depthWrite: false,
          })
        : null;

      return {
        feature,
        built,
        centroidPos,
        leftEdgePos,
        rightEdgePos,
        centroidNormal,
        centroidQuaternion,
        isCompact,
        displayLabel,
        baseFontSizePx,
        fillMaterial,
        borderMaterial,
        borderHaloMaterial,
        dotMaterial,
      };
    });
  }, [geoData]);

  const compiledPlaces: CompiledPlace[] = useMemo(() => {
    return DESTINATIONS.map((dest) => {
      const pos = latLonToVector3(dest.lat, dest.lon, EARTH_RADIUS * 1.0105);
      const normal = pos.clone().normalize();
      return { dest, pos, normal };
    });
  }, []);

  const regionsByName = useMemo(() => {
    const map = new Map<string, CompiledRegion>();
    compiledRegions.forEach((r) => map.set(r.feature.properties.name, r));
    return map;
  }, [compiledRegions]);

  useEffect(() => {
    return () => {
      compiledRegions.forEach((r) => {
        r.built.fillGeometry.dispose();
        r.built.borderGeometry.dispose();
        r.built.borderHaloGeometry.dispose();
        r.fillMaterial.dispose();
        r.borderMaterial.dispose();
        r.borderHaloMaterial.dispose();
        r.dotMaterial?.dispose();
      });
    };
  }, [compiledRegions]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const p = scrollProgressRef.current;

    const boundaryReveal = THREE.MathUtils.smoothstep(p, 0.3, 0.52);
    if (statesRootRef.current) {
      statesRootRef.current.visible = boundaryReveal > 0.005;
    }
    const canInteract = p >= 0.38;

    if (canInteract !== labelsInteractiveRef.current) {
      labelsInteractiveRef.current = canInteract;
      if (!canInteract && hoveredRegionRef.current) {
        hoveredRegionRef.current = null;
        gl.domElement.style.cursor = "auto";
        onHoverChange?.(null);
      }
    }

    const damp = 1 - Math.exp(-10 * delta);
    const hovered = canInteract ? hoveredRegionRef.current : null;
    const selected = selectedRegionRef.current;

    if (boundaryReveal > 0.005 || selected) {
      for (const region of compiledRegions) {
        const name = region.feature.properties.name;
        const isHovered = hovered === name;
        const isSelected = selected === name;

        const targetFillOpacity = isSelected
          ? 0.34 * Math.max(boundaryReveal, 0.7)
          : isHovered
          ? 0.28 * boundaryReveal
          : 0.0;
        region.fillMaterial.opacity = THREE.MathUtils.lerp(
          region.fillMaterial.opacity,
          targetFillOpacity,
          damp
        );
        region.fillMaterial.color.lerp(isSelected ? GOLD_SELECTED : GOLD_HOVER, damp);

        const baseBorder = 0.82 * boundaryReveal;
        const targetBorderOpacity = isSelected || isHovered ? 1.0 : baseBorder;
        region.borderMaterial.opacity = THREE.MathUtils.lerp(
          region.borderMaterial.opacity,
          targetBorderOpacity,
          damp
        );
        region.borderMaterial.color.lerp(
          isSelected ? GOLD_SELECTED : isHovered ? GOLD_HOVER : GOLD_BORDER,
          damp
        );

        const targetHaloOpacity = isSelected || isHovered ? 0.68 : 0.45 * boundaryReveal;
        region.borderHaloMaterial.opacity = THREE.MathUtils.lerp(
          region.borderHaloMaterial.opacity,
          targetHaloOpacity,
          damp
        );

        if (region.dotMaterial) {
          const targetDotOpacity = isSelected
            ? 1.0
            : isHovered
            ? 0.95 * boundaryReveal
            : 0.6 * boundaryReveal;
          region.dotMaterial.opacity = THREE.MathUtils.lerp(
            region.dotMaterial.opacity,
            targetDotOpacity,
            damp
          );
        }

        const regionGroup = regionGroupRefs.current[name];
        if (regionGroup) {
          const targetScale = isSelected ? 1.0045 : isHovered ? 1.0022 : 1.0;
          const nextScale = THREE.MathUtils.lerp(regionGroup.scale.x, targetScale, damp);
          regionGroup.scale.setScalar(nextScale);
        }
      }
    }

    // Update destination beacon
    const dest = selectedDestinationRef.current;
    if (destMarkerGroupRef.current) {
      if (dest) {
        destMarkerGroupRef.current.visible = true;
        const pos = latLonToVector3(
          dest.lat,
          dest.lon,
          EARTH_RADIUS * 1.0115,
          projectedVec.current
        );
        destMarkerGroupRef.current.position.copy(pos);
        const normal = pos.clone().normalize();
        destMarkerGroupRef.current.quaternion.setFromUnitVectors(UP_VEC, normal);
        if (destRingMeshRef.current) {
          const pulse = 1 + 0.35 * Math.sin(state.clock.elapsedTime * 3.2);
          destRingMeshRef.current.scale.setScalar(pulse);
        }
      } else {
        destMarkerGroupRef.current.visible = false;
      }
    }

    // 2D Overlay Canvas: boundary-adjusted state names (fade out on deep state zoom) + Famous/Becoming Famous places
    const overlayCanvas = overlayCanvasRef.current;
    if (overlayCanvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cache = canvasSizeCacheRef.current;
      if (cache.w !== size.width || cache.h !== size.height || cache.dpr !== dpr) {
        cache.w = size.width;
        cache.h = size.height;
        cache.dpr = dpr;
        overlayCanvas.width = Math.round(size.width * dpr);
        overlayCanvas.height = Math.round(size.height * dpr);
      }

      const ctx = overlayCanvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, size.width, size.height);

        camDirVec.current.copy(camera.position).normalize();

        // State names appear at India overview (0.48..0.78) and DISAPPEAR when zoomed into a state (>0.80 or selected state zoomed in)
        const zoomInFade = THREE.MathUtils.smoothstep(p, 0.48, 0.60);
        const zoomOutOnClose = 1 - THREE.MathUtils.smoothstep(p, 0.78, 0.87);
        const selectedHide = selected && p >= 0.74 ? 0 : 1;
        const mapLabelsOpacity = zoomInFade * zoomOutOnClose * selectedHide;

        if (mapLabelsOpacity > 0.02) {
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineJoin = "round";

          for (const region of compiledRegions) {
            const name = region.feature.properties.name;
            if (region.centroidNormal.dot(camDirVec.current) <= 0.14) continue;

            projectedVec.current.copy(region.centroidPos).project(camera);
            if (projectedVec.current.z >= 1) continue;

            const x = (projectedVec.current.x * 0.5 + 0.5) * size.width;
            const y = (-projectedVec.current.y * 0.5 + 0.5) * size.height;
            if (x < -80 || x > size.width + 80 || y < -30 || y > size.height + 30) continue;

            // Measure actual projected pixel width of this state's main polygon to fit name inside state borders
            leftProjVec.current.copy(region.leftEdgePos).project(camera);
            rightProjVec.current.copy(region.rightEdgePos).project(camera);
            const stateWidthPx = Math.abs(
              (rightProjVec.current.x - leftProjVec.current.x) * 0.5 * size.width
            );

            const labelText = region.displayLabel.toUpperCase();
            const maxAllowedFont = (stateWidthPx * 0.78) / Math.max(1, labelText.length * 0.62);
            const fittedFontPx = THREE.MathUtils.clamp(
              Math.min(region.baseFontSizePx, maxAllowedFont),
              6.5,
              13.5
            );

            // Skip ultra-tiny micro-UT labels if their polygon is under 18px wide unless hovered
            if (stateWidthPx < 16 && hovered !== name) continue;

            const isHighlighted = hovered === name || selected === name;
            ctx.font = `${isHighlighted ? 600 : 500} ${fittedFontPx.toFixed(1)}px "Plus Jakarta Sans", system-ui, sans-serif`;
            ctx.globalAlpha = mapLabelsOpacity * (isHighlighted ? 1.0 : 0.92);
            ctx.strokeStyle = "rgba(2, 4, 10, 0.94)";
            ctx.lineWidth = 3.0;
            ctx.strokeText(labelText, x, y);

            ctx.fillStyle = isHighlighted ? "#ffe58f" : "#faf6ea";
            ctx.fillText(labelText, x, y);
          }
        }

        // Show a carefully decluttered set of destination labels at deep zoom.
        // In the India-wide view, keep at most one label per region so the map stays readable.
        const placesOpacity = THREE.MathUtils.smoothstep(p, 0.76, 0.87);
        if (placesOpacity > 0.02) {
          type LabelBounds = { left: number; right: number; top: number; bottom: number };
          const placedBoxes: LabelBounds[] = [];
          const placedPins: Array<{ x: number; y: number }> = [];
          const seenRegions = new Set<string>();
          const prioritizeSelected = Boolean(selected);
          const maxVisibleLabels = prioritizeSelected ? 8 : 18;
          let visibleLabels = 0;

          const orderedPlaces = [...compiledPlaces].sort((a, b) => {
            const aSelected = a.dest.regionName === selected ? 0 : 1;
            const bSelected = b.dest.regionName === selected ? 0 : 1;
            if (aSelected !== bSelected) return aSelected - bSelected;

            const aFamous = a.dest.fameTier === "Famous" ? 0 : 1;
            const bFamous = b.dest.fameTier === "Famous" ? 0 : 1;
            if (aFamous !== bFamous) return aFamous - bFamous;

            return a.dest.regionName.localeCompare(b.dest.regionName);
          });

          for (const item of orderedPlaces) {
            const isSelectedStatePlace = selected === item.dest.regionName;
            if (prioritizeSelected && !isSelectedStatePlace) continue;
            if (!prioritizeSelected && seenRegions.has(item.dest.regionName)) continue;

            if (item.normal.dot(camDirVec.current) <= 0.16) continue;

            projectedVec.current.copy(item.pos).project(camera);
            if (projectedVec.current.z >= 1) continue;

            const x = (projectedVec.current.x * 0.5 + 0.5) * size.width;
            const y = (-projectedVec.current.y * 0.5 + 0.5) * size.height;
            if (x < 14 || x > size.width - 14 || y < 38 || y > size.height - 38) continue;

            const isFamous = item.dest.fameTier === "Famous";
            const accentColor = isFamous ? "#f5d061" : "#5eead4";
            const tagText = isFamous ? "FAMOUS" : "RISING";

            ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
            const nameW = ctx.measureText(item.dest.name).width;
            ctx.font = '600 7.5px "Plus Jakarta Sans", system-ui, sans-serif';
            const tagW = ctx.measureText(tagText).width;

            const boxW = Math.ceil(nameW + tagW + 30);
            const boxH = 20;
            if (boxW > size.width - 28) continue;

            // Keep the label close to its marker while staying inside the viewport.
            const preferRight = x < size.width * 0.66;
            let boxX = preferRight ? x + 12 : x - boxW - 12;
            if (boxX < 12 || boxX + boxW > size.width - 12) {
              boxX = THREE.MathUtils.clamp(x - boxW * 0.5, 12, size.width - boxW - 12);
            }
            const boxY = THREE.MathUtils.clamp(y - 29, 10, size.height - boxH - 10);

            const bounds: LabelBounds = {
              left: boxX - 6,
              right: boxX + boxW + 6,
              top: boxY - 6,
              bottom: boxY + boxH + 6,
            };

            const overlapsLabel = placedBoxes.some(
              (box) =>
                bounds.left < box.right + 8 &&
                bounds.right > box.left - 8 &&
                bounds.top < box.bottom + 6 &&
                bounds.bottom > box.top - 6
            );
            const labelCoversPin = placedPins.some(
              (pin) =>
                pin.x >= bounds.left &&
                pin.x <= bounds.right &&
                pin.y >= bounds.top &&
                pin.y <= bounds.bottom
            );
            const pinCoversLabel = placedBoxes.some(
              (box) =>
                x >= box.left - 4 &&
                x <= box.right + 4 &&
                y >= box.top - 4 &&
                y <= box.bottom + 4
            );
            if (overlapsLabel || labelCoversPin || pinCoversLabel) continue;

            placedBoxes.push(bounds);
            placedPins.push({ x, y });
            if (!prioritizeSelected) seenRegions.add(item.dest.regionName);
            visibleLabels += 1;

            ctx.globalAlpha = placesOpacity;

            // Destination pin
            ctx.beginPath();
            ctx.arc(x, y, isSelectedStatePlace ? 4.5 : 3.5, 0, Math.PI * 2);
            ctx.fillStyle = accentColor;
            ctx.fill();
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = "rgba(4, 7, 15, 0.95)";
            ctx.stroke();

            // Destination label with collision-aware placement
            ctx.fillStyle = "rgba(5, 8, 16, 0.9)";
            drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 10);
            ctx.fill();
            ctx.strokeStyle = isFamous
              ? "rgba(245, 208, 97, 0.55)"
              : "rgba(94, 234, 212, 0.55)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.font = '600 10px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.fillStyle = "#faf6ea";
            ctx.fillText(item.dest.name, boxX + 8, boxY + boxH * 0.5 + 0.5);

            ctx.font = '600 7.5px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.fillStyle = accentColor;
            ctx.fillText(tagText, boxX + 14 + nameW, boxY + boxH * 0.5 + 0.5);

            if (visibleLabels >= maxVisibleLabels) break;
          }
        }

        // Crisp pointer hover pill when pointing at a state
        const pillTargetName = canInteract ? hovered : null;
        const activeRegion = pillTargetName ? regionsByName.get(pillTargetName) : null;
        if (activeRegion && activeRegion.centroidNormal.dot(camDirVec.current) > 0.1) {
          projectedVec.current.copy(activeRegion.centroidPos).project(camera);
          if (projectedVec.current.z < 1) {
            const px = (projectedVec.current.x * 0.5 + 0.5) * size.width;
            const py = (-projectedVec.current.y * 0.5 + 0.5) * size.height - 28;

            const mainText = activeRegion.feature.properties.name.toUpperCase();
            const badgeText =
              activeRegion.feature.properties.type === "Union Territory" ? "UT" : "STATE";

            ctx.globalAlpha = 1;
            ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
            const mainWidth = ctx.measureText(mainText).width;
            ctx.font = '500 9px "Plus Jakarta Sans", system-ui, sans-serif';
            const badgeWidth = ctx.measureText(badgeText).width;

            const pillW = 24 + mainWidth + 10 + badgeWidth + 14;
            const pillH = 26;
            const left = px - pillW * 0.5;
            const top = py - pillH * 0.5;

            ctx.fillStyle = "rgba(6, 9, 18, 0.94)";
            drawRoundedRectPath(ctx, left, top, pillW, pillH, 13);
            ctx.fill();

            ctx.strokeStyle = "rgba(229, 193, 88, 0.75)";
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(left + 13, py, 3, 0, Math.PI * 2);
            ctx.fillStyle = "#f5d061";
            ctx.fill();

            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.fillStyle = "#faf6ea";
            ctx.fillText(mainText, left + 22, py + 0.5);

            ctx.font = '500 9px "Plus Jakarta Sans", system-ui, sans-serif';
            ctx.fillStyle = "#d4af37";
            ctx.fillText(badgeText, left + 22 + mainWidth + 10, py + 0.5);
          }
        }
      }
    }
  });

  const handlePointerOver = (e: ThreeEvent<PointerEvent>, name: string) => {
    if (!labelsInteractiveRef.current) return;
    e.stopPropagation();
    if (hoveredRegionRef.current !== name) {
      hoveredRegionRef.current = name;
      gl.domElement.style.cursor = "pointer";
      onHoverChange?.(name);
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>, name: string) => {
    e.stopPropagation();
    if (hoveredRegionRef.current === name) {
      hoveredRegionRef.current = null;
      gl.domElement.style.cursor = "auto";
      onHoverChange?.(null);
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>, feature: IndiaGeoFeature) => {
    if (!labelsInteractiveRef.current) return;
    e.stopPropagation();
    onSelectRegion(feature);
  };

  return (
    <group>
      <group ref={statesRootRef} visible={false}>
        {compiledRegions.map((region) => {
          const { name } = region.feature.properties;
          return (
            <group
              key={name}
              ref={(el) => {
                regionGroupRefs.current[name] = el;
              }}
            >
              <mesh
                geometry={region.built.fillGeometry}
                material={region.fillMaterial}
                renderOrder={0}
                onPointerOver={(e) => handlePointerOver(e, name)}
                onPointerMove={(e) => handlePointerOver(e, name)}
                onPointerOut={(e) => handlePointerOut(e, name)}
                onClick={(e) => handleClick(e, region.feature)}
              />

              <mesh
                geometry={region.built.borderHaloGeometry}
                material={region.borderHaloMaterial}
                renderOrder={1}
              />

              <mesh
                geometry={region.built.borderGeometry}
                material={region.borderMaterial}
                renderOrder={2}
              />

              {region.isCompact && region.dotMaterial && (
                <group position={region.centroidPos} quaternion={region.centroidQuaternion}>
                  <mesh
                    onPointerOver={(e) => handlePointerOver(e, name)}
                    onPointerMove={(e) => handlePointerOver(e, name)}
                    onPointerOut={(e) => handlePointerOut(e, name)}
                    onClick={(e) => handleClick(e, region.feature)}
                  >
                    <circleGeometry args={COMPACT_HIT_ARGS} />
                    <meshBasicMaterial transparent opacity={0} depthWrite={false} />
                  </mesh>
                  <mesh material={region.dotMaterial}>
                    <circleGeometry args={COMPACT_DOT_ARGS} />
                  </mesh>
                </group>
              )}
            </group>
          );
        })}
      </group>

      {/* Persistent Destination Marker */}
      <group ref={destMarkerGroupRef} visible={false}>
        <mesh>
          <circleGeometry args={DEST_DOT_ARGS} />
          <meshBasicMaterial color="#ffe58f" />
        </mesh>
        <mesh ref={destRingMeshRef}>
          <ringGeometry args={DEST_RING_ARGS} />
          <meshBasicMaterial color="#f5d061" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
});

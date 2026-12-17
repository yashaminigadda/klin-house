"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { BEERS } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";
import { choosePoseSet, isMobileViewport, RIG, VIEW } from "@/lib/rig";
import { paintBeerLabel, type PaintedLabelResult } from "@/lib/labelPainter";
import { generateCondensationMaps, type CondensationMaps } from "@/lib/condensation";
import { CAN_HEIGHT, CanMesh } from "./CanMesh";
import { HeroGarnish, IngredientStorm } from "./IngredientMeshes";
import { DiveBeerSheet } from "./DiveBeerSheet";
import { PourAssembly } from "./PourAssembly";

export interface CardBoxRect {
  x: number;
  y: number;
  s: number;
}

export const CARD_BOXES: CardBoxRect[] = Array.from({ length: 6 }, (_, i) => ({
  x: (i - 2.5) * 0.14,
  y: 0,
  s: 0.25,
}));

export const HERO_CAN_OFFSETS = BEERS.map((_, i) => ({
  off: i === 0 ? 0 : 1,
  side: i === 0 ? 1 : 1,
}));

function damp(a: number, b: number, rate: number, dt: number): number {
  return a + (b - a) * (1 - Math.exp(-rate * dt));
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function SceneContent() {
  const { viewport } = useThree();
  const activeIndex = useKilnStore((s) => s.activeIndex);
  const hoveredCard = useKilnStore((s) => s.hoveredCard);
  const openCard = useKilnStore((s) => s.openCard);
  const setReady = useKilnStore((s) => s.setReady);

  const canRefs = useRef<(THREE.Group | null)[]>([]);
  const canStates = useRef(
    BEERS.map(() => ({ x: 0, y: -1.5, s: 0.56, rx: 0, ry: 0, rz: 0 }))
  );

  const ambientRef = useRef<THREE.AmbientLight>(null);
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);
  const rimLRef = useRef<THREE.PointLight>(null);
  const rimRRef = useRef<THREE.PointLight>(null);

  const [labels, setLabels] = useState<(PaintedLabelResult | null)[]>(() =>
    BEERS.map(() => null)
  );
  const [condensation, setCondensation] = useState<CondensationMaps | null>(null);

  const mobile = isMobileViewport(VIEW.width, VIEW.height);

  // Paint one label per animation frame after fonts are ready
  useEffect(() => {
    let cancelled = false;
    let idx = 0;

    const startPainting = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
      const maps = generateCondensationMaps(mobile);
      if (!cancelled) setCondensation(maps);

      const paintNext = () => {
        if (cancelled) return;
        const result = paintBeerLabel(BEERS[idx], mobile);
        const currentIdx = idx;
        setLabels((prev) => {
          const next = [...prev];
          next[currentIdx] = result;
          return next;
        });
        idx++;
        if (idx < BEERS.length) {
          requestAnimationFrame(paintNext);
        } else {
          setReady(true);
        }
      };
      requestAnimationFrame(paintNext);
    };

    startPainting();
    return () => {
      cancelled = true;
    };
  }, [mobile, setReady]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const t = state.clock.elapsedTime;
    const worldW = viewport.width;
    const worldH = viewport.height;
    const poseSet = choosePoseSet(VIEW.width, VIEW.height);

    // Lighting modulation for Read the Can (spot)
    const s = RIG.progress.spot;
    if (ambientRef.current) ambientRef.current.intensity = 0.5 * (1 - 0.85 * s);
    if (keyRef.current) keyRef.current.intensity = 1.6 * (1 - 0.9 * s);
    if (fillRef.current) fillRef.current.intensity = 0.95 * (1 - 0.9 * s);
    if (rimLRef.current) rimLRef.current.intensity = 5.5 * s;
    if (rimRRef.current) rimRRef.current.intensity = 3.5 * s;

    const activeBeer = BEERS[activeIndex];
    if (labels[activeIndex]) {
      // Keep lit row within label back panel
      const { descTop, descBottom } = labels[activeIndex]!;
      const r = Math.min(1, RIG.progress.read / 0.9);
      RIG.litRow = THREE.MathUtils.lerp(descTop, descBottom, r);
    }

    for (let i = 0; i < BEERS.length; i++) {
      const group = canRefs.current[i];
      if (!group) continue;

      const offState = HERO_CAN_OFFSETS[i];
      const off = offState.off;
      const side = offState.side;

      // 1. Hero pose
      const heroPose = {
        x: poseSet.hero.x + side * off * 0.28,
        y:
          poseSet.hero.y -
          off * 1.15 +
          Math.sin(0.9 * t + i) * 0.01 +
          (1 - easeOutCubic(RIG.progress.intro)) * 0.85,
        s: poseSet.hero.s,
        rx: poseSet.hero.rx + off * 0.35,
        ry: poseSet.hero.ry + Math.sin(0.6 * t + i) * 0.28 + side * off * 1.3 * Math.PI,
        rz: poseSet.hero.rz + side * off * 0.85,
      };

      // 2. Story pose (only active can flies through story; others stay blown past)
      const storyPose =
        i === activeIndex
          ? { ...RIG.pose }
          : { ...heroPose, y: heroPose.y - 1.6, s: 0.2 };

      // 3. Range card box pose
      const box = CARD_BOXES[i];
      const rangeLand =
        i === activeIndex
          ? easeOutCubic(RIG.progress.range)
          : easeOutCubic(clamp01(RIG.progress.range * 1.6 - 0.3 - 0.07 * i));

      const rangeScrollOffset = (VIEW.y - RIG.rangeTop) / Math.max(1, VIEW.height);
      const isHovered = hoveredCard === i;
      const isOpen = openCard === i;
      const rangePose = {
        x: box.x,
        y: box.y + rangeScrollOffset + (isHovered ? 0.022 : 0),
        s: box.s * (isHovered ? 1.07 : 1),
        rx: 0.05,
        ry: isOpen ? Math.PI * 2 + Math.sin(t * 2) * 0.2 : isHovered ? Math.sin(t * 2.5) * 0.22 : 0,
        rz: 0,
      };

      const st = clamp01(RIG.progress.story);
      const target = {
        x: THREE.MathUtils.lerp(heroPose.x, storyPose.x, st),
        y: THREE.MathUtils.lerp(heroPose.y, storyPose.y, st),
        s: THREE.MathUtils.lerp(heroPose.s, storyPose.s, st),
        rx: THREE.MathUtils.lerp(heroPose.rx, storyPose.rx, st),
        ry: THREE.MathUtils.lerp(heroPose.ry, storyPose.ry, st),
        rz: THREE.MathUtils.lerp(heroPose.rz, storyPose.rz, st),
      };

      target.x = THREE.MathUtils.lerp(target.x, rangePose.x, rangeLand);
      target.y = THREE.MathUtils.lerp(target.y, rangePose.y, rangeLand);
      target.s = THREE.MathUtils.lerp(target.s, rangePose.s, rangeLand);
      target.rx = THREE.MathUtils.lerp(target.rx, rangePose.rx, rangeLand);
      target.ry = THREE.MathUtils.lerp(target.ry, rangePose.ry, rangeLand);
      target.rz = THREE.MathUtils.lerp(target.rz, rangePose.rz, rangeLand);

      // Lean from scroll velocity
      const lean =
        THREE.MathUtils.clamp(RIG.vel * 0.00032, -0.55, 0.55) *
        (1 - RIG.progress.lock) *
        (1 - 0.8 * RIG.progress.spot) *
        (1 - rangeLand);
      target.ry += lean;
      target.rx += lean * 0.22;
      target.rz -= lean * 0.14;

      // Mouse parallax
      const pWeight =
        (1 - 0.7 * RIG.progress.story) * (1 - RIG.progress.range) * (1 - RIG.progress.lock);
      target.x += RIG.pointerX * 0.03 * pWeight;
      target.y += RIG.pointerY * 0.02 * pWeight;
      target.ry += RIG.pointerX * 0.22 * pWeight;
      target.rx -= RIG.pointerY * 0.08 * pWeight;

      const heroVis = clamp01((1 - off) * 25);
      const vis = Math.max(heroVis * (1 - RIG.progress.story), i === activeIndex ? 1 : rangeLand);

      if (vis < 0.03) {
        group.visible = false;
        canStates.current[i] = { ...target };
      } else {
        group.visible = true;
        const cur = canStates.current[i];
        cur.x = damp(cur.x, target.x, 7, dt);
        cur.y = damp(cur.y, target.y, 7, dt);
        cur.s = damp(cur.s, target.s, 7, dt);
        cur.rx = damp(cur.rx, target.rx, 7, dt);
        cur.ry = damp(cur.ry, target.ry, 7, dt);
        cur.rz = damp(cur.rz, target.rz, 7, dt);

        group.position.set(cur.x * worldW, cur.y * worldH, 0);
        group.rotation.set(cur.rx, cur.ry, cur.rz);
        const worldScale = (cur.s * worldH) / CAN_HEIGHT;
        group.scale.setScalar(worldScale);
      }
    }

    void activeBeer;
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.5} />
      <directionalLight ref={keyRef} position={[4, 6, 6]} intensity={1.6} color="#fff7ec" />
      <directionalLight ref={fillRef} position={[-6, 2, 3]} intensity={0.95} color="#d9ecff" />
      <pointLight ref={rimLRef} position={[-3.2, 1.2, -1.8]} intensity={0} color="#ff6a22" />
      <pointLight ref={rimRRef} position={[3.2, -0.6, -1.8]} intensity={0} color="#ff8f3a" />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[0, 5, 2]}
          scale={[6, 2, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[-5, 0, 2]}
          scale={[1.5, 8, 1]}
          rotation={[0, Math.PI / 2, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          position={[5, 0, 2]}
          scale={[1.5, 8, 1]}
          rotation={[0, -Math.PI / 2, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          position={[0, 0, 5]}
          scale={3}
          color="#fff3de"
        />
      </Environment>

      {/* Six cans */}
      {BEERS.map((beer, i) => (
        <CanMesh
          key={beer.id}
          beer={beer}
          index={i}
          labelTexture={labels[i]?.texture ?? null}
          condensationMaps={condensation}
          groupRef={(el) => {
            canRefs.current[i] = el;
          }}
        />
      ))}

      {/* Hero garnish with cartoon character face */}
      <HeroGarnish beer={BEERS[activeIndex]} active={true} />

      {/* Section 01: Dive in beer sheets & bubbles */}
      <DiveBeerSheet beer={BEERS[activeIndex]} isMobile={mobile} />

      {/* Section 03: Ingredient Storm */}
      <IngredientStorm beer={BEERS[activeIndex]} isMobile={mobile} />

      {/* Section 05: The Perfect Pour */}
      <PourAssembly beer={BEERS[activeIndex]} />
    </>
  );
}

export function KilnCanvas() {
  const entered = useKilnStore((s) => s.entered);
  const [dpr, setDpr] = useState(1.5);
  const flipCount = useRef(0);
  const [lockedDpr, setLockedDpr] = useState(false);

  const mobile = typeof window !== "undefined" ? isMobileViewport() : false;
  const maxDpr = typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 2;
  const floorDpr = mobile ? 1.25 : 1;

  useEffect(() => {
    setDpr(mobile ? Math.min(1.6, maxDpr) : maxDpr);
  }, [mobile, maxDpr]);

  return (
    <div className="webgl-layer" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0.35, 10], fov: 30, near: 0.1, far: 50 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
}

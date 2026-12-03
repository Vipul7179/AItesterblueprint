"use client";

import React, {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { AvatarAnimationName } from "./avatarEvents";

export const COZY_EXPLORER_MODEL_URL = "/models/cozy-explorer.glb";

// Exact clip names verified from grab3d-cozy-explorer (1).glb:
// "idle" (2.000s), "walk" (1.000s), "run" (0.667s), "wave" (1.600s), "jump" (1.100s)
const CLIP_NAME_MAP: Record<AvatarAnimationName, string> = {
  Idle: "idle",
  Walk: "walk",
  Run: "run",
  Wave: "wave",
  Jump: "jump",
};

const ONE_SHOT_ANIMATIONS = new Set<AvatarAnimationName>(["Wave", "Jump"]);

export interface CozyExplorerAvatarProps {
  animation?: AvatarAnimationName;
  size?: number;
  cameraPosition?: [number, number, number];
  paused?: boolean;
  interactive?: boolean;
  className?: string;
  onAnimationComplete?: (completed: AvatarAnimationName) => void;
  onInteract?: () => void;
  onFallback?: () => void;
}

interface ExplorerSceneProps {
  animation: AvatarAnimationName;
  animateAllowed: boolean;
  onAnimationComplete?: (completed: AvatarAnimationName) => void;
}

function ExplorerModel({
  animation,
  animateAllowed,
  onAnimationComplete,
}: ExplorerSceneProps) {
  const gltf = useGLTF(COZY_EXPLORER_MODEL_URL);
  const groupRef = useRef<THREE.Group>(null);
  const currentClipRef = useRef<string | null>(null);
  const onCompleteRef = useRef(onAnimationComplete);
  onCompleteRef.current = onAnimationComplete;

  // SkeletonUtils.clone preserves bone bindings across multiple independent Canvas instances
  const clonedScene = useMemo(() => {
    const cloned = cloneSkinnedScene(gltf.scene);
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return cloned;
  }, [gltf.scene]);

  const { actions, mixer } = useAnimations(gltf.animations, groupRef);

  useEffect(() => {
    const resolvedName =
      CLIP_NAME_MAP[animation] ??
      Object.keys(actions).find(
        (key) => key.toLowerCase() === animation.toLowerCase()
      ) ??
      "idle";

    const nextAction = actions[resolvedName] ?? actions.idle;
    if (!nextAction) return;

    const prevName = currentClipRef.current;
    const prevAction = prevName ? actions[prevName] : null;

    if (prevAction && prevAction !== nextAction) {
      prevAction.fadeOut(0.28);
    }

    const isOneShot = ONE_SHOT_ANIMATIONS.has(animation);
    nextAction.reset();
    nextAction.setLoop(
      isOneShot ? THREE.LoopOnce : THREE.LoopRepeat,
      isOneShot ? 1 : Infinity
    );
    nextAction.clampWhenFinished = isOneShot;
    nextAction.paused = !animateAllowed;
    nextAction.fadeIn(0.28).play();

    currentClipRef.current = resolvedName;

    if (!animateAllowed) {
      mixer.update(0);
      return;
    }

    if (!isOneShot) return;

    const handleFinished = (event: { action: THREE.AnimationAction }) => {
      if (event.action === nextAction) {
        onCompleteRef.current?.(animation);
      }
    };

    mixer.addEventListener("finished", handleFinished);
    return () => {
      mixer.removeEventListener("finished", handleFinished);
    };
  }, [actions, animation, animateAllowed, mixer]);

  // Subtle breathing turn when idle and animated
  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group || !animateAllowed) return;
    const t = clock.getElapsedTime();
    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      Math.sin(t * 0.7) * 0.08 - 0.14,
      0.06
    );
  });

  // Model bounding box: height 1.0821, feet at y = 0; shift down by -0.54 to center vertically
  return (
    <group ref={groupRef} position={[0, -0.54, 0]} rotation={[0, -0.14, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface ErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class AvatarErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export default function CozyExplorerAvatar({
  animation = "Idle",
  size = 96,
  cameraPosition = [0.22, 0.24, 2.28],
  paused = false,
  interactive = false,
  className = "",
  onAnimationComplete,
  onInteract,
  onFallback,
}: CozyExplorerAvatarProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [overrideAnimation, setOverrideAnimation] =
    useState<AvatarAnimationName | null>(null);

  const effectiveAnimation = overrideAnimation ?? animation;
  const animateAllowed = !paused;

  const handleComplete = useCallback(
    (completed: AvatarAnimationName) => {
      if (overrideAnimation && completed === overrideAnimation) {
        setOverrideAnimation(null);
      }
      onAnimationComplete?.(completed);
    },
    [onAnimationComplete, overrideAnimation]
  );

  const handleInteraction = useCallback(() => {
    if (!interactive || paused) return;
    setOverrideAnimation("Wave");
    onInteract?.();
  }, [interactive, onInteract, paused]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onFallback?.();
    };
    el.addEventListener("webglcontextlost", handleContextLost, true);
    return () => {
      el.removeEventListener("webglcontextlost", handleContextLost, true);
    };
  }, [onFallback]);

  return (
    <div
      ref={wrapperRef}
      style={{ width: size, height: size }}
      onClick={interactive ? handleInteraction : undefined}
      className={`relative select-none overflow-hidden ${
        interactive ? "pointer-events-auto cursor-pointer" : "pointer-events-none"
      } ${className}`}
      aria-hidden={interactive ? undefined : true}
    >
      <AvatarErrorBoundary onError={() => onFallback?.()}>
        <Suspense fallback={null}>
          <Canvas
            shadows="percentage"
            dpr={[1, 1.5]}
            frameloop={animateAllowed ? "always" : "demand"}
            camera={{
              position: cameraPosition,
              fov: 34,
              near: 0.1,
              far: 20,
            }}
            gl={{
              alpha: true,
              antialias: true,
              powerPreference: "low-power",
            }}
            style={{
              width: "100%",
              height: "100%",
              pointerEvents: "none",
              background: "transparent",
            }}
            onCreated={({ gl, camera }) => {
              camera.lookAt(0, 0.02, 0);
              gl.outputColorSpace = THREE.SRGBColorSpace;
            }}
          >
            <ambientLight intensity={1.2} color="#fff9f2" />
            <directionalLight
              position={[2.4, 3.8, 3.0]}
              intensity={1.65}
              color="#ffffff"
              castShadow
              shadow-mapSize-width={512}
              shadow-mapSize-height={512}
              shadow-bias={-0.0005}
            />
            <directionalLight
              position={[-2.2, 1.5, -1.8]}
              intensity={0.55}
              color="#d1fae5"
            />
            <ExplorerModel
              animation={effectiveAnimation}
              animateAllowed={animateAllowed}
              onAnimationComplete={handleComplete}
            />
            <ContactShadows
              position={[0, -0.55, 0]}
              opacity={0.28}
              scale={1.8}
              blur={2.0}
              far={1.4}
              resolution={128}
              frames={animateAllowed ? Infinity : 1}
              color="#242220"
            />
          </Canvas>
        </Suspense>
      </AvatarErrorBoundary>
    </div>
  );
}

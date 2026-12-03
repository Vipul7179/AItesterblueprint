"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import type { AvatarAnimationName } from "@/components/3d_avatars/avatarEvents";

const CozyExplorerAvatar = dynamic(
  () => import("@/components/3d_avatars/CozyExplorerAvatar"),
  { ssr: false }
);

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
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

export type MascotExpression =
  | "idle"
  | "walking"
  | "greeting"
  | "explaining"
  | "thinking"
  | "pointing"
  | "success"
  | "happy"
  | "encouragement"
  | "sleeping";

/**
 * Reusable Career Buddy Rabbit Mascot.
 * Structured with expression + prop inputs so a Rive StateMachine (.riv)
 * can be swapped in later without changing any consumer props.
 */
function mapExpressionToAnimation(
  expression: MascotExpression
): AvatarAnimationName {
  switch (expression) {
    case "greeting":
      return "Wave";
    case "walking":
      return "Walk";
    case "success":
    case "happy":
      return "Jump";
    case "encouragement":
    case "explaining":
    case "thinking":
    case "pointing":
    case "sleeping":
    case "idle":
    default:
      return "Idle";
  }
}

export interface RabbitMascotProps {
  expression?: MascotExpression;
  animation?: AvatarAnimationName;
  size?: number;
  cameraPosition?: [number, number, number];
  paused?: boolean;
  interactive?: boolean;
  withShield?: boolean;
  className?: string;
  onAnimationComplete?: (completed: AvatarAnimationName) => void;
  onInteract?: () => void;
}

export function RabbitMascot({
  expression = "idle",
  animation,
  size = 96,
  cameraPosition,
  paused = false,
  interactive = false,
  withShield = false,
  className = "",
  onAnimationComplete,
  onInteract,
}: RabbitMascotProps) {
  const prefersReduced = useReducedMotion();
  const animateAllowed = !paused && !prefersReduced;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [settledToIdle, setSettledToIdle] = useState(false);

  const targetAnimation = animation ?? mapExpressionToAnimation(expression);

  useEffect(() => {
    setSettledToIdle(false);
  }, [animation, expression]);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "150px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  const handleFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handleComplete = useCallback(
    (completed: AvatarAnimationName) => {
      if (!animation && (completed === "Wave" || completed === "Jump")) {
        setSettledToIdle(true);
      }
      onAnimationComplete?.(completed);
    },
    [animation, onAnimationComplete]
  );

  const activeAnimation: AvatarAnimationName =
    settledToIdle && !animation ? "Idle" : targetAnimation;

  const show3D = Boolean(inView && webglReady && !webglFailed);

  return (
    <div
      ref={containerRef}
      style={{ width: size, height: size }}
      className={`${
        interactive ? "pointer-events-auto" : "pointer-events-none"
      } relative inline-flex shrink-0 items-center justify-center ${className}`}
      aria-hidden={interactive ? undefined : true}
    >
      {show3D ? (
        <>
          <CozyExplorerAvatar
            animation={activeAnimation}
            size={size}
            cameraPosition={cameraPosition}
            paused={!animateAllowed}
            interactive={interactive}
            onAnimationComplete={handleComplete}
            onInteract={onInteract}
            onFallback={handleFallback}
          />
          {withShield && (
            <span
              className="pointer-events-none absolute bottom-1 right-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/80 bg-[#4F6D58] text-white shadow-sm"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
          )}
        </>
      ) : (
        <RabbitMascotFallbackSvg
          expression={expression}
          size={size}
          paused={paused}
          withShield={withShield}
        />
      )}
    </div>
  );
}

function RabbitMascotFallbackSvg({
  expression = "idle",
  size = 96,
  paused = false,
  withShield = false,
  className = "",
}: RabbitMascotProps) {
  const prefersReduced = useReducedMotion();
  const animateAllowed = !paused && !prefersReduced;

  const isSleeping = expression === "sleeping";
  const isWalking = expression === "walking";
  const isGreeting = expression === "greeting";
  const isExplaining = expression === "explaining";
  const isThinking = expression === "thinking";
  const isPointing = expression === "pointing";
  const isHappy = expression === "success" || expression === "happy";
  const isEncouragement = expression === "encouragement";

  const headTilt = isThinking ? -7 : isGreeting ? 4 : isEncouragement ? 3 : 0;
  const pupilOffsetX = isThinking ? 1.5 : isPointing ? -2 : 0;
  const pupilOffsetY = isThinking ? -2.4 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* 3D Warm Brown & Cream Fur Gradients */}
        <radialGradient id="rabbitFurMain" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#C48F68" />
          <stop offset="58%" stopColor="#9A6642" />
          <stop offset="100%" stopColor="#6D4226" />
        </radialGradient>

        <radialGradient id="rabbitFurHead" cx="40%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#CFA07B" />
          <stop offset="60%" stopColor="#A36E49" />
          <stop offset="100%" stopColor="#724629" />
        </radialGradient>

        <radialGradient id="rabbitCream" cx="45%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFFBF4" />
          <stop offset="70%" stopColor="#F5E9D6" />
          <stop offset="100%" stopColor="#DFCCB2" />
        </radialGradient>

        <linearGradient id="rabbitInnerEar" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F4D4C6" />
          <stop offset="100%" stopColor="#E4B5A3" />
        </linearGradient>

        <linearGradient id="rabbitSageScarf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6C9277" />
          <stop offset="55%" stopColor="#4F6D58" />
          <stop offset="100%" stopColor="#3B5443" />
        </linearGradient>

        <linearGradient id="rabbitShieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7EA589" />
          <stop offset="100%" stopColor="#46634F" />
        </linearGradient>

        <filter id="rabbitShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3.5"
            floodColor="#242220"
            floodOpacity="0.16"
          />
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <motion.ellipse
        cx="80"
        cy="146"
        rx="34"
        ry="6"
        fill="#242220"
        opacity="0.11"
        animate={
          animateAllowed && isHappy
            ? { rx: [34, 28, 34], opacity: [0.11, 0.07, 0.11] }
            : undefined
        }
        transition={
          animateAllowed && isHappy
            ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
            : undefined
        }
      />

      {/* Full-body animated group */}
      <motion.g
        filter="url(#rabbitShadow)"
        animate={
          animateAllowed
            ? isHappy
              ? { y: [0, -7, 0] }
              : isWalking
              ? { y: [0, -3, 0], rotate: [-1.5, 1.5, -1.5] }
              : isEncouragement
              ? { y: [0, -2, 0] }
              : isSleeping
              ? { y: [0, 1.2, 0] }
              : { y: [0, -1.8, 0] }
            : undefined
        }
        transition={
          animateAllowed
            ? {
                duration: isHappy ? 1.4 : isWalking ? 0.9 : isSleeping ? 3.2 : 2.6,
                repeat: Infinity,
                ease: "easeInOut",
              }
            : undefined
        }
        style={{ transformOrigin: "80px 140px" }}
      >
        {/* Sage-green Mini Backpack (peeking behind torso) */}
        <rect
          x="50"
          y="85"
          width="60"
          height="36"
          rx="14"
          fill="url(#rabbitSageScarf)"
        />
        <path
          d="M52 94 H108"
          stroke="#364D3D"
          strokeWidth="1.5"
          strokeOpacity="0.45"
        />

        {/* Fluffy Cream Tail */}
        <circle cx="52" cy="122" r="9" fill="url(#rabbitCream)" />

        {/* Feet */}
        <motion.ellipse
          cx="65"
          cy="137"
          rx="11"
          ry="6"
          fill="url(#rabbitCream)"
          animate={
            animateAllowed && isWalking ? { y: [0, -3, 0] } : undefined
          }
          transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.ellipse
          cx="95"
          cy="137"
          rx="11"
          ry="6"
          fill="url(#rabbitCream)"
          animate={
            animateAllowed && isWalking ? { y: [-3, 0, -3] } : undefined
          }
          transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Torso */}
        <ellipse cx="80" cy="112" rx="26" ry="26" fill="url(#rabbitFurMain)" />
        {/* Cream Belly Patch */}
        <ellipse cx="80" cy="115" rx="16" ry="19" fill="url(#rabbitCream)" />

        {/* Sage-green Scarf around neck */}
        <path
          d="M56 89 C64 96, 96 96, 104 89 C106 94, 102 100, 95 101 C85 103, 75 103, 65 101 C58 100, 54 94, 56 89 Z"
          fill="url(#rabbitSageScarf)"
        />
        {/* Scarf tail */}
        <path
          d="M90 97 L98 114 C99 116, 95 118, 92 116 L84 100 Z"
          fill="url(#rabbitSageScarf)"
        />

        {/* Left Paw */}
        <motion.g
          animate={
            animateAllowed && isGreeting
              ? { rotate: [-14, 16, -14] }
              : animateAllowed && isHappy
              ? { rotate: [0, -18, 0] }
              : animateAllowed && isEncouragement
              ? { rotate: [0, -10, 0] }
              : undefined
          }
          transition={{
            duration: isGreeting ? 0.75 : 1.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformOrigin: "58px 104px" }}
        >
          {isGreeting ? (
            <>
              <path
                d="M58 103 C46 95, 40 83, 44 74"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="44" cy="73" r="5.5" fill="url(#rabbitCream)" />
            </>
          ) : isHappy ? (
            <>
              <path
                d="M58 103 C47 92, 44 80, 48 72"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="48" cy="71" r="5.5" fill="url(#rabbitCream)" />
            </>
          ) : (
            <>
              <path
                d="M58 103 C50 110, 49 119, 55 123"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="56" cy="123" r="5" fill="url(#rabbitCream)" />
            </>
          )}
        </motion.g>

        {/* Right Paw (pointing / thinking chin / shield / resting) */}
        <motion.g
          animate={
            animateAllowed && isHappy
              ? { rotate: [0, 18, 0] }
              : animateAllowed && isPointing
              ? { x: [0, 3, 0] }
              : undefined
          }
          transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "102px 104px" }}
        >
          {isThinking ? (
            <>
              <path
                d="M102 103 C110 96, 108 86, 97 84"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="96" cy="84" r="5.2" fill="url(#rabbitCream)" />
            </>
          ) : isPointing || isExplaining ? (
            <>
              <path
                d="M102 103 C114 98, 122 93, 127 89"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="128" cy="88" r="5.2" fill="url(#rabbitCream)" />
            </>
          ) : isHappy ? (
            <>
              <path
                d="M102 103 C113 92, 116 80, 112 72"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="112" cy="71" r="5.5" fill="url(#rabbitCream)" />
            </>
          ) : (
            <>
              <path
                d="M102 103 C110 110, 111 119, 105 123"
                stroke="url(#rabbitFurMain)"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <circle cx="104" cy="123" r="5" fill="url(#rabbitCream)" />
            </>
          )}
        </motion.g>

        {/* Optional Sage Shield for Security / Error views */}
        {withShield && (
          <g transform="translate(106, 96)">
            <path
              d="M14 2 L26 6 V16 C26 24, 14 30, 14 30 C14 30, 2 24, 2 16 V6 Z"
              fill="url(#rabbitShieldGrad)"
              stroke="#FAF7F2"
              strokeWidth="1.8"
            />
            <path
              d="M9 16 L12.5 19.5 L19.5 12"
              stroke="#FAF7F2"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {/* Head + Articulated Ears Group */}
        <motion.g
          animate={
            animateAllowed
              ? { rotate: headTilt }
              : undefined
          }
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{ transformOrigin: "80px 76px" }}
        >
          {/* Left Long Flexible Ear */}
          <motion.g
            animate={
              animateAllowed
                ? isSleeping
                  ? { rotate: -14 }
                  : isThinking
                  ? { rotate: [-6, -2, -6] }
                  : isHappy
                  ? { rotate: [-8, 4, -8] }
                  : { rotate: [-3, 2, -3] }
                : undefined
            }
            transition={{
              duration: isHappy ? 0.9 : 3.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ transformOrigin: "65px 46px" }}
          >
            <ellipse
              cx="62"
              cy="26"
              rx="9.5"
              ry="22"
              transform="rotate(-10 62 26)"
              fill="url(#rabbitFurHead)"
            />
            <ellipse
              cx="62.5"
              cy="27"
              rx="5"
              ry="15"
              transform="rotate(-10 62.5 27)"
              fill="url(#rabbitInnerEar)"
            />
          </motion.g>

          {/* Right Long Flexible Ear */}
          <motion.g
            animate={
              animateAllowed
                ? isSleeping
                  ? { rotate: 14 }
                  : isThinking
                  ? { rotate: [10, 16, 10] }
                  : isHappy
                  ? { rotate: [8, -4, 8] }
                  : { rotate: [3, -2, 3] }
                : undefined
            }
            transition={{
              duration: isHappy ? 0.9 : 3.6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ transformOrigin: "95px 46px" }}
          >
            <ellipse
              cx="98"
              cy="26"
              rx="9.5"
              ry="22"
              transform="rotate(10 98 26)"
              fill="url(#rabbitFurHead)"
            />
            <ellipse
              cx="97.5"
              cy="27"
              rx="5"
              ry="15"
              transform="rotate(10 97.5 27)"
              fill="url(#rabbitInnerEar)"
            />
          </motion.g>

          {/* Rabbit Head */}
          <ellipse cx="80" cy="67" rx="29" ry="25" fill="url(#rabbitFurHead)" />

          {/* Soft Cream Cheeks / Muzzle */}
          <ellipse cx="80" cy="77" rx="18" ry="12.5" fill="url(#rabbitCream)" />
          {/* Rosy Warm Cheeks */}
          <ellipse cx="59" cy="74" rx="4.5" ry="2.8" fill="#E39784" opacity="0.45" />
          <ellipse cx="101" cy="74" rx="4.5" ry="2.8" fill="#E39784" opacity="0.45" />

          {/* Cute Pink-Brown Nose */}
          <ellipse cx="80" cy="73.5" rx="3.4" ry="2.3" fill="#C97363" />

          {/* Eyes (Animated Blinking or Sleeping) */}
          {isSleeping ? (
            <>
              <path
                d="M62 64 Q67 68 72 64"
                stroke="#242220"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M88 64 Q93 68 98 64"
                stroke="#242220"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          ) : (
            <motion.g
              animate={
                animateAllowed
                  ? { scaleY: [1, 1, 0.08, 1, 1] }
                  : undefined
              }
              transition={{
                duration: 4.2,
                times: [0, 0.92, 0.95, 0.98, 1],
                repeat: Infinity,
                ease: "easeInOut",
              }}
              style={{ transformOrigin: "80px 63px" }}
            >
              {/* Left Eye */}
              <circle cx="67" cy="63" r="5.6" fill="#242220" />
              <circle
                cx={68.5 + pupilOffsetX}
                cy={61.2 + pupilOffsetY}
                r="2.1"
                fill="#FFFFFF"
              />
              <circle cx={65.4 + pupilOffsetX * 0.5} cy={64.6} r="0.9" fill="#FFFFFF" opacity="0.8" />

              {/* Right Eye */}
              <circle cx="93" cy="63" r="5.6" fill="#242220" />
              <circle
                cx={94.5 + pupilOffsetX}
                cy={61.2 + pupilOffsetY}
                r="2.1"
                fill="#FFFFFF"
              />
              <circle cx={91.4 + pupilOffsetX * 0.5} cy={64.6} r="0.9" fill="#FFFFFF" opacity="0.8" />
            </motion.g>
          )}

          {/* Expressive Mouth */}
          {isHappy ? (
            <path
              d="M73 78.5 Q80 86 87 78.5"
              stroke="#242220"
              strokeWidth="2"
              strokeLinecap="round"
              fill="#E5988B"
              fillOpacity="0.4"
            />
          ) : isThinking ? (
            <path
              d="M76 80 Q80 78.5 84 80"
              stroke="#242220"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          ) : isSleeping ? (
            <circle cx="80" cy="80" r="1.8" fill="#59544C" />
          ) : (
            <>
              <path
                d="M74 78.5 Q77 81.5 80 78.5 Q83 81.5 86 78.5"
                stroke="#242220"
                strokeWidth="1.8"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}
        </motion.g>
      </motion.g>

      {/* Subtle Sleeping Zzz */}
      {isSleeping && (
        <motion.text
          x="114"
          y="46"
          fontSize="11"
          fontWeight="700"
          fill="#4F6D58"
          animate={animateAllowed ? { opacity: [0.35, 0.9, 0.35], y: [46, 40, 46] } : undefined}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        >
          z
        </motion.text>
      )}
    </svg>
  );
}

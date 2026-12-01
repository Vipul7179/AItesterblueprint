"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export type AntExpression =
  | "idle"
  | "greeting"
  | "explaining"
  | "thinking"
  | "pointing"
  | "success"
  | "encouragement"
  | "sleeping";

interface AntMascotProps {
  expression?: AntExpression;
  size?: number;
  paused?: boolean;
  className?: string;
}

export function AntMascot({
  expression = "idle",
  size = 84,
  paused = false,
  className = "",
}: AntMascotProps) {
  const prefersReduced = useReducedMotion();
  const animateAllowed = !paused && !prefersReduced;

  const isSleeping = expression === "sleeping";
  const isGreeting = expression === "greeting";
  const isExplaining = expression === "explaining";
  const isThinking = expression === "thinking";
  const isPointing = expression === "pointing";
  const isSuccess = expression === "success";
  const isEncouragement = expression === "encouragement";

  // Pencil transform based on expression
  const pencilRotate = isPointing
    ? -18
    : isExplaining
    ? 8
    : isSuccess
    ? -10
    : 0;

  // Eye pupil offset for thinking/pointing
  const pupilOffsetX = isThinking ? 1.8 : isPointing ? -2 : 0;
  const pupilOffsetY = isThinking ? -2.2 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Stylized 3D warm reddish-brown ant shell gradients */}
        <radialGradient id="antHeadGrad" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#B86B4B" />
          <stop offset="58%" stopColor="#8C4A32" />
          <stop offset="100%" stopColor="#5E2D1B" />
        </radialGradient>
        <radialGradient id="antBodyGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#A95F42" />
          <stop offset="65%" stopColor="#7A3E28" />
          <stop offset="100%" stopColor="#4F2415" />
        </radialGradient>
        <linearGradient id="pencilWoodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F2C864" />
          <stop offset="55%" stopColor="#DFA83C" />
          <stop offset="100%" stopColor="#BD8624" />
        </linearGradient>
        <filter id="softShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#242220" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="68" cy="126" rx="34" ry="6" fill="#242220" opacity="0.1" />

      {/* Back legs (3 on far side, natural ant anatomy) */}
      <g stroke="#4F2415" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M56 92 L41 102 L34 119" />
        <path d="M62 96 L52 109 L48 123" />
        <path d="M77 95 L91 108 L96 122" />
      </g>

      {/* Segmented Abdomen */}
      <g filter="url(#softShadow)">
        <ellipse cx="44" cy="95" rx="19" ry="15" transform="rotate(-14 44 95)" fill="url(#antBodyGrad)" />
        <path
          d="M32 90 Q42 86 52 93"
          stroke="#C97F5F"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>

      {/* Thorax */}
      <ellipse cx="69" cy="86" rx="12" ry="10.5" fill="url(#antBodyGrad)" filter="url(#softShadow)" />

      {/* Front walking legs (3 on near side = 6 legs total) */}
      <g stroke="#5E2D1B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M65 92 L58 109 L56 124" />
        <path d="M74 91 L82 108 L86 124" />
      </g>

      {/* Oversized Wooden Pencil Accessory */}
      <motion.g
        animate={
          animateAllowed
            ? isExplaining
              ? { rotate: [pencilRotate - 6, pencilRotate + 6, pencilRotate - 6] }
              : isPointing
              ? { x: [-2, 3, -2], rotate: [pencilRotate, pencilRotate] }
              : { rotate: pencilRotate }
            : { rotate: pencilRotate }
        }
        transition={{
          duration: isExplaining ? 1.4 : 1.1,
          repeat: isExplaining || isPointing ? Infinity : 0,
          ease: "easeInOut",
        }}
        style={{ originX: "86px", originY: "82px" }}
        filter="url(#softShadow)"
      >
        <g transform="translate(86, 42) rotate(28)">
          {/* Eraser */}
          <rect x="-5" y="-12" width="11" height="9" rx="3" fill="#D98A82" />
          {/* Metal Ferrule */}
          <rect x="-5.5" y="-4" width="12" height="6" rx="1" fill="#C9C4BA" />
          <line x1="-5" y1="-1" x2="6" y2="-1" stroke="#9D978D" strokeWidth="0.9" />
          {/* Wooden Barrel */}
          <rect x="-5" y="2" width="11" height="54" rx="1" fill="url(#pencilWoodGrad)" />
          <line x1="-1.5" y1="2" x2="-1.5" y2="56" stroke="#F8DC94" strokeWidth="1.2" opacity="0.7" />
          {/* Cedar Tip */}
          <polygon points="-5,56 6,56 0.5,69" fill="#E6C59E" />
          {/* Graphite Lead */}
          <polygon points="-1.2,64.5 2.2,64.5 0.5,69" fill="#2A2724" />
        </g>
      </motion.g>

      {/* Ant Arms (holding pencil / waving) */}
      <motion.path
        d={
          isGreeting
            ? "M63 82 Q48 68 42 54"
            : isEncouragement
            ? "M63 82 Q47 72 45 58"
            : "M64 83 Q56 85 52 78"
        }
        stroke="#68321F"
        strokeWidth="3.8"
        strokeLinecap="round"
        animate={
          animateAllowed && (isGreeting || isEncouragement)
            ? { rotate: [0, -10, 8, 0] }
            : { rotate: 0 }
        }
        transition={{ duration: 1.2, repeat: isGreeting ? Infinity : 0 }}
        style={{ originX: "63px", originY: "82px" }}
      />
      {/* Right arm holding pencil */}
      <path
        d="M77 83 Q87 82 91 74"
        stroke="#68321F"
        strokeWidth="3.8"
        strokeLinecap="round"
      />

      {/* Head Group (with subtle bob on success/idle) */}
      <motion.g
        animate={
          animateAllowed
            ? isSuccess
              ? { y: [0, -3, 0] }
              : { y: 0 }
            : { y: 0 }
        }
        transition={{ duration: 0.9, repeat: isSuccess ? 2 : 0 }}
      >
        {/* Left & Right Antennae */}
        <motion.path
          d="M57 34 Q49 16 37 18"
          stroke="#5E2D1B"
          strokeWidth="2.8"
          strokeLinecap="round"
          animate={
            animateAllowed && !isSleeping
              ? { rotate: isThinking ? [-5, 6, -5] : [-2, 2, -2] }
              : { rotate: 0 }
          }
          transition={{ duration: isThinking ? 1.4 : 3.2, repeat: Infinity }}
          style={{ originX: "57px", originY: "34px" }}
        />
        <circle cx="37" cy="18" r="2.6" fill="#8C4A32" />

        <motion.path
          d="M74 33 Q82 14 94 17"
          stroke="#5E2D1B"
          strokeWidth="2.8"
          strokeLinecap="round"
          animate={
            animateAllowed && !isSleeping
              ? { rotate: isThinking ? [5, -6, 5] : [2, -2, 2] }
              : { rotate: 0 }
          }
          transition={{ duration: isThinking ? 1.4 : 3.2, repeat: Infinity }}
          style={{ originX: "74px", originY: "33px" }}
        />
        <circle cx="94" cy="17" r="2.6" fill="#8C4A32" />

        {/* Head Sphere */}
        <ellipse
          cx="66"
          cy="54"
          rx="23"
          ry="21"
          fill="url(#antHeadGrad)"
          filter="url(#softShadow)"
        />
        {/* Subtle forehead highlight */}
        <ellipse
          cx="58"
          cy="43"
          rx="9"
          ry="4.5"
          transform="rotate(-22 58 43)"
          fill="#D48D6E"
          opacity="0.32"
        />

        {/* Eyebrows */}
        <path
          d={
            isThinking
              ? "M50 39 Q55 35 60 38"
              : isSuccess || isGreeting
              ? "M50 40 Q55 36 60 39"
              : "M50 41 Q55 39 60 41"
          }
          stroke="#3E1B0E"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d={
            isThinking
              ? "M70 37 Q75 34 80 38"
              : isSuccess || isGreeting
              ? "M70 39 Q75 36 80 40"
              : "M70 41 Q75 39 80 41"
          }
          stroke="#3E1B0E"
          strokeWidth="2.1"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {isSleeping ? (
          <g stroke="#2F160C" strokeWidth="2.3" strokeLinecap="round">
            <path d="M51 52 Q56 56 61 52" />
            <path d="M70 52 Q75 56 80 52" />
          </g>
        ) : isSuccess ? (
          <g stroke="#2F160C" strokeWidth="2.4" strokeLinecap="round">
            <path d="M51 53 Q56 47 61 53" />
            <path d="M70 53 Q75 47 80 53" />
          </g>
        ) : (
          <motion.g
            animate={
              animateAllowed
                ? { scaleY: [1, 1, 0.1, 1, 1] }
                : { scaleY: 1 }
            }
            transition={{
              duration: 4.5,
              times: [0, 0.47, 0.5, 0.53, 1],
              repeat: Infinity,
            }}
            style={{ originY: "51px" }}
          >
            {/* Left Eye */}
            <ellipse cx="56" cy="51" rx="5.8" ry="6.6" fill="#FFFDF9" />
            <circle
              cx={56 + pupilOffsetX}
              cy={51.5 + pupilOffsetY}
              r="3.2"
              fill="#242220"
            />
            <circle
              cx={54.8 + pupilOffsetX}
              cy={49.8 + pupilOffsetY}
              r="1.15"
              fill="#FFFFFF"
            />

            {/* Right Eye */}
            <ellipse cx="75" cy="51" rx="5.8" ry="6.6" fill="#FFFDF9" />
            <circle
              cx={75 + pupilOffsetX}
              cy={51.5 + pupilOffsetY}
              r="3.2"
              fill="#242220"
            />
            <circle
              cx={73.8 + pupilOffsetX}
              cy={49.8 + pupilOffsetY}
              r="1.15"
              fill="#FFFFFF"
            />
          </motion.g>
        )}

        {/* Friendly Cheeks */}
        <ellipse cx="49" cy="59" rx="3.4" ry="2" fill="#D97E6A" opacity="0.4" />
        <ellipse cx="82" cy="59" rx="3.4" ry="2" fill="#D97E6A" opacity="0.4" />

        {/* Mouth */}
        {isSleeping ? (
          <circle cx="65.5" cy="64" r="1.8" fill="#3E1B0E" />
        ) : isThinking ? (
          <path
            d="M62 64 Q66 63 69 64"
            stroke="#3E1B0E"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ) : isSuccess || isGreeting || isEncouragement ? (
          <path
            d="M59 61.5 Q65.5 68 72 61.5"
            stroke="#3E1B0E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M60 62 Q65.5 66 71 62"
            stroke="#3E1B0E"
            strokeWidth="2"
            strokeLinecap="round"
          />
        )}
      </motion.g>

      {/* Sleeping Z indicator */}
      {isSleeping && (
        <text
          x="92"
          y="34"
          fontSize="11"
          fontWeight="600"
          fill="#847C70"
          fontFamily="sans-serif"
        >
          z
        </text>
      )}
    </svg>
  );
}

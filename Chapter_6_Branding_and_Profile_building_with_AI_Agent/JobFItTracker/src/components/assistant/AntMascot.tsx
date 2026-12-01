"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export type AntExpression =
  | "idle"
  | "walking"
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
  withShield?: boolean;
  className?: string;
}

export function AntMascot({
  expression = "idle",
  size = 96,
  paused = false,
  withShield = false,
  className = "",
}: AntMascotProps) {
  const prefersReduced = useReducedMotion();
  const animateAllowed = !paused && !prefersReduced;

  const isSleeping = expression === "sleeping";
  const isWalking = expression === "walking";
  const isGreeting = expression === "greeting";
  const isExplaining = expression === "explaining";
  const isThinking = expression === "thinking";
  const isPointing = expression === "pointing";
  const isSuccess = expression === "success";
  const isEncouragement = expression === "encouragement";

  const pencilRotate = isPointing
    ? -18
    : isExplaining
    ? 8
    : isSuccess
    ? -10
    : 0;

  const pupilOffsetX = isThinking ? 1.8 : isPointing ? -2 : 0;
  const pupilOffsetY = isThinking ? -2.2 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 150 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        {/* Soft clay-style 3D gradients */}
        <radialGradient id="clayHeadGrad" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#D37B52" />
          <stop offset="55%" stopColor="#9C4E2E" />
          <stop offset="100%" stopColor="#632D17" />
        </radialGradient>
        <radialGradient id="clayBodyGrad" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#BD6844" />
          <stop offset="65%" stopColor="#854126" />
          <stop offset="100%" stopColor="#522312" />
        </radialGradient>
        <linearGradient id="sagePackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6E9479" />
          <stop offset="100%" stopColor="#45634E" />
        </linearGradient>
        <linearGradient id="pencilClayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5CE6D" />
          <stop offset="55%" stopColor="#E3AC3E" />
          <stop offset="100%" stopColor="#BE8622" />
        </linearGradient>
        <filter id="clayShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="3.5"
            floodColor="#242220"
            floodOpacity="0.18"
          />
        </filter>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="74" cy="136" rx="38" ry="6.5" fill="#242220" opacity="0.11" />

      {/* Sage Green Backpack */}
      <rect
        x="34"
        y="74"
        width="18"
        height="22"
        rx="7"
        transform="rotate(-14 34 74)"
        fill="url(#sagePackGrad)"
        filter="url(#clayShadow)"
      />
      <path
        d="M36 81 Q43 79 49 84"
        stroke="#A4C2AD"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Far-side legs (3 of 6 legs) */}
      <g stroke="#522312" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M58 98 L44 108 L38 126" />
        <path d="M64 102 L55 116 L51 130" />
        <path d="M81 101 L95 113 L100 128" />
      </g>

      {/* Segmented Abdomen */}
      <g filter="url(#clayShadow)">
        <ellipse
          cx="46"
          cy="102"
          rx="19"
          ry="15"
          transform="rotate(-14 46 102)"
          fill="url(#clayBodyGrad)"
        />
        <path
          d="M34 97 Q44 93 54 100"
          stroke="#DB9070"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.45"
        />
      </g>

      {/* Thorax */}
      <ellipse
        cx="72"
        cy="93"
        rx="12.5"
        ry="11"
        fill="url(#clayBodyGrad)"
        filter="url(#clayShadow)"
      />

      {/* Near-side walking legs + Sage Green Sneakers */}
      <motion.g
        animate={
          animateAllowed && isWalking
            ? { y: [0, -3, 0] }
            : { y: 0 }
        }
        transition={{ duration: 0.45, repeat: isWalking ? Infinity : 0 }}
      >
        <path
          d="M67 99 L60 116 L58 128"
          stroke="#632D17"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        {/* Left Sneaker */}
        <rect x="49" y="125" width="16" height="8.5" rx="4" fill="url(#sagePackGrad)" />
        <rect x="49" y="131" width="16" height="2.8" rx="1.4" fill="#FAF7F2" />
      </motion.g>

      <motion.g
        animate={
          animateAllowed && isWalking
            ? { y: [-3, 0, -3] }
            : { y: 0 }
        }
        transition={{ duration: 0.45, repeat: isWalking ? Infinity : 0 }}
      >
        <path
          d="M78 98 L86 116 L89 128"
          stroke="#632D17"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        {/* Right Sneaker */}
        <rect x="82" y="125" width="16" height="8.5" rx="4" fill="url(#sagePackGrad)" />
        <rect x="82" y="131" width="16" height="2.8" rx="1.4" fill="#FAF7F2" />
      </motion.g>

      {/* Signature Oversized Wooden Pencil OR Sage Shield */}
      {withShield ? (
        <g transform="translate(88, 76)" filter="url(#clayShadow)">
          <path
            d="M18 0 L34 6 V21 C34 32 26 40 18 44 C10 40 2 32 2 21 V6 L18 0 Z"
            fill="url(#sagePackGrad)"
            stroke="#FAF7F2"
            strokeWidth="2"
          />
          <path
            d="M11 22 L16 27 L26 16"
            stroke="#FAF7F2"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ) : (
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
          style={{ originX: "92px", originY: "88px" }}
          filter="url(#clayShadow)"
        >
          <g transform="translate(92, 46) rotate(26)">
            <rect x="-5.5" y="-13" width="12" height="9.5" rx="3.2" fill="#DE8E86" />
            <rect x="-6" y="-4" width="13" height="6.5" rx="1.2" fill="#CFCAC0" />
            <rect x="-5.5" y="2.5" width="12" height="56" rx="1.2" fill="url(#pencilClayGrad)" />
            <line
              x1="-1.5"
              y1="2.5"
              x2="-1.5"
              y2="58.5"
              stroke="#FAE19E"
              strokeWidth="1.4"
              opacity="0.7"
            />
            <polygon points="-5.5,58.5 6.5,58.5 0.5,72" fill="#E8C79F" />
            <polygon points="-1.2,67.5 2.2,67.5 0.5,72" fill="#242220" />
          </g>
        </motion.g>
      )}

      {/* Left Arm (waving / thumbs-up / resting) */}
      <motion.path
        d={
          isGreeting || isEncouragement
            ? "M65 89 Q49 74 42 58"
            : "M66 90 Q57 92 53 85"
        }
        stroke="#6E331C"
        strokeWidth="4"
        strokeLinecap="round"
        animate={
          animateAllowed && (isGreeting || isEncouragement)
            ? { rotate: [0, -11, 8, 0] }
            : { rotate: 0 }
        }
        transition={{ duration: 1.2, repeat: isGreeting ? Infinity : 0 }}
        style={{ originX: "65px", originY: "89px" }}
      />
      {/* Right Arm holding pencil or shield */}
      <path
        d="M81 90 Q91 89 96 80"
        stroke="#6E331C"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Head Group with gentle breathing */}
      <motion.g
        animate={
          animateAllowed
            ? isSuccess
              ? { y: [0, -3.5, 0] }
              : !isSleeping
              ? { y: [0, -1.2, 0] }
              : { y: 0 }
            : { y: 0 }
        }
        transition={{
          duration: isSuccess ? 0.85 : 3.4,
          repeat: isSuccess ? 2 : isSleeping ? 0 : Infinity,
          ease: "easeInOut",
        }}
      >
        {/* Antennae */}
        <motion.path
          d="M60 36 Q51 16 38 19"
          stroke="#632D17"
          strokeWidth="3"
          strokeLinecap="round"
          animate={
            animateAllowed && !isSleeping
              ? { rotate: isThinking ? [-6, 6, -6] : [-2, 2, -2] }
              : { rotate: 0 }
          }
          transition={{ duration: isThinking ? 1.4 : 3.2, repeat: Infinity }}
          style={{ originX: "60px", originY: "36px" }}
        />
        <circle cx="38" cy="19" r="3" fill="#9C4E2E" />

        <motion.path
          d="M78 35 Q87 15 100 18"
          stroke="#632D17"
          strokeWidth="3"
          strokeLinecap="round"
          animate={
            animateAllowed && !isSleeping
              ? { rotate: isThinking ? [6, -6, 6] : [2, -2, 2] }
              : { rotate: 0 }
          }
          transition={{ duration: isThinking ? 1.4 : 3.2, repeat: Infinity }}
          style={{ originX: "78px", originY: "35px" }}
        />
        <circle cx="100" cy="18" r="3" fill="#9C4E2E" />

        {/* Clay Head Sphere */}
        <ellipse
          cx="70"
          cy="58"
          rx="25"
          ry="22.5"
          fill="url(#clayHeadGrad)"
          filter="url(#clayShadow)"
        />
        <ellipse
          cx="61"
          cy="46"
          rx="10"
          ry="5"
          transform="rotate(-22 61 46)"
          fill="#E59B78"
          opacity="0.34"
        />

        {/* Eyebrows */}
        <path
          d={
            isThinking
              ? "M52 42 Q58 37.5 64 41"
              : isSuccess || isGreeting
              ? "M52 43 Q58 38.5 64 42"
              : "M52 44 Q58 41.5 64 44"
          }
          stroke="#3E1B0E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d={
            isThinking
              ? "M75 40 Q81 36.5 87 41"
              : isSuccess || isGreeting
              ? "M75 42 Q81 38.5 87 43"
              : "M75 44 Q81 41.5 87 44"
          }
          stroke="#3E1B0E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Large Expressive Eyes */}
        {isSleeping ? (
          <g stroke="#2F160C" strokeWidth="2.5" strokeLinecap="round">
            <path d="M53 56 Q59 60 65 56" />
            <path d="M74 56 Q80 60 86 56" />
          </g>
        ) : isSuccess ? (
          <g stroke="#2F160C" strokeWidth="2.6" strokeLinecap="round">
            <path d="M53 57 Q59 50 65 57" />
            <path d="M74 57 Q80 50 86 57" />
          </g>
        ) : (
          <motion.g
            animate={
              animateAllowed
                ? { scaleY: [1, 1, 0.08, 1, 1] }
                : { scaleY: 1 }
            }
            transition={{
              duration: 4.4,
              times: [0, 0.47, 0.5, 0.53, 1],
              repeat: Infinity,
            }}
            style={{ originY: "55px" }}
          >
            <ellipse cx="59" cy="55" rx="6.6" ry="7.4" fill="#FFFDF9" />
            <circle
              cx={59 + pupilOffsetX}
              cy={55.5 + pupilOffsetY}
              r="3.7"
              fill="#242220"
            />
            <circle
              cx={57.6 + pupilOffsetX}
              cy={53.6 + pupilOffsetY}
              r="1.35"
              fill="#FFFFFF"
            />

            <ellipse cx="80" cy="55" rx="6.6" ry="7.4" fill="#FFFDF9" />
            <circle
              cx={80 + pupilOffsetX}
              cy={55.5 + pupilOffsetY}
              r="3.7"
              fill="#242220"
            />
            <circle
              cx={78.6 + pupilOffsetX}
              cy={53.6 + pupilOffsetY}
              r="1.35"
              fill="#FFFFFF"
            />
          </motion.g>
        )}

        {/* Warm cheeks */}
        <ellipse cx="51" cy="64" rx="3.8" ry="2.2" fill="#E3816A" opacity="0.4" />
        <ellipse cx="88" cy="64" rx="3.8" ry="2.2" fill="#E3816A" opacity="0.4" />

        {/* Friendly Smile */}
        {isSleeping ? (
          <circle cx="69.5" cy="69" r="2" fill="#3E1B0E" />
        ) : isThinking ? (
          <path
            d="M65 69 Q69.5 67.5 73 69"
            stroke="#3E1B0E"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        ) : isSuccess || isGreeting || isEncouragement ? (
          <path
            d="M62 66 Q69.5 73.5 77 66"
            stroke="#3E1B0E"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M63 66.5 Q69.5 71 76 66.5"
            stroke="#3E1B0E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
      </motion.g>

      {isSleeping && (
        <text
          x="98"
          y="36"
          fontSize="12"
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

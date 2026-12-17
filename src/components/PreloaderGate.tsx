"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useKilnStore } from "@/store/useKilnStore";
import { BEERS } from "@/data/beers";
import { RIG } from "@/lib/rig";

export function PreloaderGate() {
  const ready = useKilnStore((s) => s.ready);
  const activeIndex = useKilnStore((s) => s.activeIndex);
  const setEntered = useKilnStore((s) => s.setEntered);
  const setLogoDone = useKilnStore((s) => s.setLogoDone);

  const gateRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const yashWrapRef = useRef<HTMLDivElement>(null);
  const yashLineRef = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  const beer = BEERS[activeIndex];

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setLogoDone(true);
      setEntered(true);
      RIG.progress.intro = 1;
      setGone(true);
      return;
    }

    const counterObj = { val: 0 };
    const tween = gsap.to(counterObj, {
      val: 86,
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => {
        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(counterObj.val)}%`;
        }
      },
    });

    if (yashWrapRef.current) {
      gsap.fromTo(
        yashWrapRef.current,
        { y: 22, opacity: 0, clipPath: "inset(0% 0% 100% 0%)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.0,
          delay: 0.15,
          ease: "power4.out",
        }
      );
    }

    if (yashLineRef.current) {
      gsap.fromTo(
        yashLineRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.9, delay: 0.45, ease: "expo.out" }
      );
    }

    return () => {
      tween.kill();
    };
  }, [setEntered, setLogoDone]);

  useEffect(() => {
    if (!ready || gone) return;

    const counterObj = { val: 86 };
    if (statusRef.current) statusRef.current.textContent = "Cracking one open";

    const tl = gsap.timeline();
    tl.to(counterObj, {
      val: 100,
      duration: 0.35,
      ease: "power2.out",
      onUpdate: () => {
        if (pctRef.current) {
          pctRef.current.textContent = `${Math.round(counterObj.val)}%`;
        }
      },
      onComplete: () => {
        if (statusRef.current) statusRef.current.textContent = "Cheers!";
      },
    })
      .to(
        gateRef.current,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 0.9,
          ease: "expo.inOut",
          delay: 0.25,
          onStart: () => {
            setLogoDone(true);
            setEntered(true);
            gsap.to(RIG.progress, {
              intro: 1,
              duration: 1.8,
              ease: "power3.out",
            });
          },
          onComplete: () => {
            setGone(true);
          },
        },
        "+=0.1"
      );

    return () => {
      tl.kill();
    };
  }, [ready, gone, setEntered, setLogoDone]);

  if (gone) return null;

  return (
    <div
      ref={gateRef}
      className="preloader-gate"
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
    >
      {/* Animated SVG Cartoon Can Logo */}
      <svg
        width="132"
        height="180"
        viewBox="0 0 132 180"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Kilnhouse logo"
      >
        <defs>
          <clipPath id="canBodyClip">
            <rect x="26" y="34" width="80" height="122" rx="14" />
          </clipPath>
        </defs>
        {/* Paper base */}
        <rect x="26" y="34" width="80" height="122" rx="14" fill="#fffdf8" />
        {/* Liquid + brand fill */}
        <g clipPath="url(#canBodyClip)">
          <rect x="26" y="34" width="80" height="122" fill={beer.colours.accent} />
          <path
            d="M26 105 Q46 97 66 105 T106 105 L106 156 L26 156 Z"
            fill="#f5cf6b"
            opacity="0.9"
          />
          <rect x="34" y="42" width="10" height="106" rx="5" fill="#ffffff" opacity="0.32" />
        </g>
        {/* Can outline, lid, and bottom band */}
        <rect
          x="26"
          y="34"
          width="80"
          height="122"
          rx="14"
          stroke="#16120e"
          strokeWidth="4"
        />
        <rect x="32" y="24" width="68" height="12" rx="5" fill="#d9dde2" stroke="#16120e" strokeWidth="3.5" />
        <rect x="56" y="16" width="20" height="9" rx="4" fill="#d9dde2" stroke="#16120e" strokeWidth="3" />
        <rect x="28" y="138" width="76" height="16" fill="#16120e" />
        {/* Sticker wordmark */}
        <text
          x="66"
          y="92"
          textAnchor="middle"
          fontFamily="var(--font-fredoka), sans-serif"
          fontWeight="700"
          fontSize="24"
          stroke="#f2ece1"
          strokeWidth="6"
          paintOrder="stroke"
          fill={beer.colours.accent}
        >
          Kiln
        </text>
        <text
          x="66"
          y="114"
          textAnchor="middle"
          fontFamily="var(--font-fredoka), sans-serif"
          fontWeight="700"
          fontSize="21"
          stroke="#f2ece1"
          strokeWidth="6"
          paintOrder="stroke"
          fill="#f5cf6b"
        >
          house
        </text>
      </svg>

      <div
        style={{
          fontFamily: "var(--font-fredoka), sans-serif",
          fontSize: "44px",
          fontWeight: 700,
          lineHeight: 1,
          color: "#16120e",
        }}
      >
        <span ref={pctRef}>0%</span>
      </div>
      <span
        ref={statusRef}
        style={{
          fontSize: "13px",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          opacity: 0.7,
          fontWeight: 600,
        }}
      >
        Chilling the cans
      </span>

      {/* Premium animated Built by Yash credit */}
      <div
        ref={yashWrapRef}
        style={{
          marginTop: "14px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: "10px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-inter-tight), sans-serif",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "rgba(22, 18, 14, 0.65)",
            }}
          >
            Built by
          </span>
          <span
            className="serif-italic"
            style={{
              fontSize: "34px",
              fontWeight: 700,
              lineHeight: 1,
              color: beer.colours.accent,
              letterSpacing: "-0.01em",
            }}
          >
            Yash
          </span>
        </div>
        <div
          ref={yashLineRef}
          style={{
            width: "120px",
            height: "2px",
            borderRadius: "999px",
            background: `linear-gradient(90deg, transparent, ${beer.colours.accent}, transparent)`,
            transformOrigin: "center",
          }}
        />
      </div>
    </div>
  );
}

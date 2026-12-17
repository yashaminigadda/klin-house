"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { BEERS } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";
import { formatPriceINR, RIG } from "@/lib/rig";
import { HERO_CAN_OFFSETS } from "@/components/three/KilnCanvas";

export function HeroSection() {
  const activeIndex = useKilnStore((s) => s.activeIndex);
  const dir = useKilnStore((s) => s.dir);
  const setActive = useKilnStore((s) => s.setActive);
  const next = useKilnStore((s) => s.next);
  const addToCart = useKilnStore((s) => s.addToCart);

  const entered = useKilnStore((s) => s.entered);
  const prevIdxRef = useRef(0);
  const swipeStartX = useRef<number | null>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const yashBadgeRef = useRef<HTMLDivElement>(null);

  const beer = BEERS[activeIndex];

  useEffect(() => {
    if (!entered || !yashBadgeRef.current) return;
    gsap.fromTo(
      yashBadgeRef.current,
      { y: -16, opacity: 0, scale: 0.92 },
      { y: 0, opacity: 1, scale: 1, duration: 0.9, delay: 0.35, ease: "back.out(1.6)" }
    );
  }, [entered]);

  // Animate outgoing/incoming cans + hero copy on activeIndex change
  useEffect(() => {
    const prevIdx = prevIdxRef.current;
    if (prevIdx === activeIndex) return;
    prevIdxRef.current = activeIndex;

    const oldCan = HERO_CAN_OFFSETS[prevIdx];
    const newCan = HERO_CAN_OFFSETS[activeIndex];

    oldCan.side = -dir;
    gsap.killTweensOf(oldCan);
    gsap.to(oldCan, {
      off: 1,
      duration: 0.7,
      ease: "power3.in",
    });

    newCan.side = dir;
    if (newCan.off > 0.75) {
      newCan.off = 1;
    }
    gsap.killTweensOf(newCan);
    gsap.to(newCan, {
      off: 0,
      duration: 1.15,
      delay: 0.25,
      ease: "power4.out",
    });

    if (copyRef.current) {
      gsap.fromTo(
        copyRef.current,
        { x: 28 * dir, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.65, delay: 0.2, ease: "power3.out" }
      );
    }

    if (nameRef.current) {
      gsap.fromTo(
        nameRef.current,
        { x: 70 * dir, scaleX: 1.18, opacity: 0 },
        { x: 0, scaleX: 1, opacity: 1, duration: 0.8, delay: 0.12, ease: "power3.out" }
      );
    }
  }, [activeIndex, dir]);

  // Keyboard navigation when hero is visible
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (RIG.progress.story > 0.15) return;
      if (e.key === "ArrowRight") next(1);
      else if (e.key === "ArrowLeft") next(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [next]);

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null || RIG.progress.story > 0.15) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartX.current;
    const diff = endX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(diff) > 50) {
      next(diff < 0 ? 1 : -1);
    }
  };

  const numStr = String(activeIndex + 1).padStart(2, "0");

  return (
    <section
      id="hero"
      data-stage="hero"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{
        position: "relative",
        width: "100%",
        height: "100svh",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "88px clamp(16px, 4vw, 48px) clamp(20px, 3.5vh, 36px)",
      }}
    >
      {/* Colour-washed backdrop behind the can */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background: `radial-gradient(circle at 50% 48%, color-mix(in srgb, ${beer.colours.accent} 22%, #fff8ef) 0%, color-mix(in srgb, ${beer.colours.accent} 10%, #f2ece1) 55%, color-mix(in srgb, ${beer.colours.accent} 28%, #f2ece1) 100%)`,
          transition: "background 0.65s ease",
        }}
      />

      {/* Paint swipes & giant brushed beer name behind the 3D can */}
      <div
        ref={nameRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          ref={yashBadgeRef}
          style={{
            position: "relative",
            transform: "rotate(-7deg)",
            textAlign: "center",
            width: "min(86vw, 1180px)",
          }}
        >
          {/* Rough paint swipe behind name */}
          <svg
            viewBox="0 0 900 180"
            style={{
              position: "absolute",
              left: "50%",
              top: "52%",
              transform: "translate(-50%, -50%)",
              width: "100%",
              height: "auto",
              opacity: 0.28,
            }}
          >
            <path
              d="M30,95 Q240,40 460,92 T870,74"
              stroke={beer.colours.accent}
              strokeWidth="44"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M80,126 Q310,98 520,122 T820,108"
              stroke={beer.colours.accent}
              strokeWidth="22"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <span
            style={{
              position: "relative",
              fontFamily: "var(--font-sedgwick), cursive",
              fontSize: "clamp(72px, 16vw, 220px)",
              lineHeight: 0.88,
              color: "#16120e",
              letterSpacing: "-0.02em",
              userSelect: "none",
            }}
          >
            {beer.name}
          </span>
        </div>
      </div>

      {/* Top signature & mobile pager */}
      <div
        style={{
          position: "relative",
          zIndex: 35,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <div
          ref={yashBadgeRef}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 14px",
            borderRadius: "999px",
            background: "rgba(242, 236, 225, 0.72)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(22, 18, 14, 0.12)",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            color: "#16120e",
          }}
        >
          <span
            style={{
              width: "7px",
              height: "7px",
              borderRadius: "999px",
              background: beer.colours.accent,
            }}
          />
          <span>Built by</span>
          <span
            className="serif-italic"
            style={{
              textTransform: "none",
              fontSize: "14px",
              fontWeight: 700,
              letterSpacing: "0.01em",
              color: beer.colours.accent,
            }}
          >
            Yash
          </span>
        </div>

        <div
          className="mobile-only"
          style={{
            fontSize: "12px",
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: beer.colours.accent,
          }}
        >
          {numStr} / 0{BEERS.length}
        </div>
      </div>

      {/* Mid-height Left/Right arrow buttons */}
      <div
        style={{
          position: "relative",
          zIndex: 35,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <button
          onClick={() => next(-1)}
          aria-label="Previous beer"
          style={{
            pointerEvents: "auto",
            width: "52px",
            height: "52px",
            borderRadius: "999px",
            border: "1px solid rgba(22,18,14,0.16)",
            background: "rgba(242,236,225,0.72)",
            backdropFilter: "blur(12px)",
            color: beer.colours.accent,
            fontSize: "20px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          ←
        </button>

        <button
          onClick={() => next(1)}
          aria-label="Next beer"
          style={{
            pointerEvents: "auto",
            width: "52px",
            height: "52px",
            borderRadius: "999px",
            border: "1px solid rgba(22,18,14,0.16)",
            background: "rgba(242,236,225,0.72)",
            backdropFilter: "blur(12px)",
            color: beer.colours.accent,
            fontSize: "20px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
          }}
        >
          →
        </button>
      </div>

      {/* Bottom Controls Row */}
      <div
        ref={copyRef}
        style={{
          position: "relative",
          zIndex: 35,
          display: "grid",
          gridTemplateColumns: "1fr auto 1fr",
          alignItems: "end",
          gap: "16px",
        }}
      >
        {/* Bottom-left: number chip, style, blurb, specs */}
        <div style={{ maxWidth: "340px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
            <span
              style={{
                padding: "3px 9px",
                borderRadius: "999px",
                background: beer.colours.accent,
                color: "#fff",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              {numStr}
            </span>
            <span
              className="serif-italic"
              style={{ fontSize: "18px", fontWeight: 600, color: beer.colours.accent }}
            >
              {beer.style}
            </span>
          </div>
          <p
            className="desktop-only"
            style={{
              margin: "0 0 6px",
              fontSize: "14px",
              lineHeight: 1.4,
              color: "#16120e",
              opacity: 0.85,
            }}
          >
            {beer.blurb}
          </p>
          <div
            style={{
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              color: beer.colours.accent,
            }}
          >
            {beer.abv} ABV · {beer.ibu} IBU · {beer.volume}
          </div>
        </div>

        {/* Bottom-centre: Pager dots */}
        <div
          className="desktop-only"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            {BEERS.map((b, i) => {
              const isAct = i === activeIndex;
              return (
                <button
                  key={b.id}
                  onClick={() => setActive(i)}
                  aria-label={`Select ${b.name}`}
                  style={{
                    width: isAct ? "26px" : "8px",
                    height: "8px",
                    borderRadius: "999px",
                    border: 0,
                    padding: 0,
                    cursor: "pointer",
                    background: isAct ? beer.colours.accent : "rgba(22,18,14,0.25)",
                    transition: "width 0.35s var(--ease-out-strong), background 0.3s ease",
                  }}
                />
              );
            })}
          </div>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              color: beer.colours.accent,
            }}
          >
            {numStr} / 0{BEERS.length}
          </span>
        </div>

        {/* Bottom-right: Price + Add to Cart */}
        <div
          ref={yashBadgeRef}
          style={{
            justifySelf: "end",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-anybody), sans-serif",
              fontSize: "clamp(20px, 2.2vw, 26px)",
              fontWeight: 800,
              color: beer.colours.accent,
            }}
          >
            {formatPriceINR(beer.price)}
          </span>
          <button
            onClick={() => addToCart(beer.id, 1)}
            style={{
              border: 0,
              background: beer.colours.accent,
              color: "#fff",
              padding: "12px 20px",
              borderRadius: "999px",
              fontWeight: 700,
              fontSize: "13px",
              letterSpacing: "0.04em",
              cursor: "pointer",
              boxShadow: "0 10px 24px rgba(0,0,0,0.14)",
              whiteSpace: "nowrap",
            }}
          >
            ADD TO CART +
          </button>
        </div>
      </div>
    </section>
  );
}

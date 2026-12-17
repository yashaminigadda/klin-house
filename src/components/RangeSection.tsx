"use client";

import React, { useEffect, useRef } from "react";
import { BEERS } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";
import { formatPriceINR, RIG } from "@/lib/rig";
import { CARD_BOXES } from "@/components/three/KilnCanvas";

export function RangeSection() {
  const hoveredCard = useKilnStore((s) => s.hoveredCard);
  const openCard = useKilnStore((s) => s.openCard);
  const setHoveredCard = useKilnStore((s) => s.setHoveredCard);
  const tapCard = useKilnStore((s) => s.tapCard);
  const closeCard = useKilnStore((s) => s.closeCard);
  const addToCart = useKilnStore((s) => s.addToCart);

  const sectionRef = useRef<HTMLElement>(null);
  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const measureBoxes = () => {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const sec = sectionRef.current;
      if (!sec) return;
      const secTop = sec.getBoundingClientRect().top + window.scrollY;
      RIG.rangeTop = secTop;
      RIG.rangeEnd = secTop + sec.offsetHeight;

      boxRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2 + window.scrollY - secTop;
        CARD_BOXES[idx] = {
          x: (cx - vw / 2) / vw,
          y: (vh / 2 - cy) / vh,
          s: Math.max(0.18, r.height / vh),
        };
      });
    };

    const ro = new ResizeObserver(measureBoxes);
    if (sectionRef.current) ro.observe(sectionRef.current);
    window.addEventListener("resize", measureBoxes);
    setTimeout(measureBoxes, 120);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measureBoxes);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeCard]);

  return (
    <section
      id="range"
      ref={sectionRef}
      data-stage="range"
      style={{
        position: "relative",
        minHeight: "110svh",
        padding: "110px clamp(16px, 4vw, 48px) 80px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: "32px",
      }}
    >
      <div>
        <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "8px" }}>
          (06) THE RANGE
        </div>
        <h2
          className="giant-type"
          style={{
            fontSize: "clamp(42px, 8vw, 108px)",
            margin: "0 0 10px",
            lineHeight: 0.9,
          }}
        >
          THE{" "}
          <span className="serif-italic" style={{ textTransform: "lowercase", fontWeight: 400 }}>
            line-up
          </span>
        </h2>
        <p style={{ margin: 0, fontSize: "16px", opacity: 0.78 }}>
          Six cans. One brewery. Zero filler.
        </p>
      </div>

      {/* Six 2:3 product cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: "16px",
        }}
      >
        {BEERS.map((beer, idx) => {
          const isOpen = openCard === idx;
          const isHovered = hoveredCard === idx;
          const dimmed = openCard !== null && !isOpen;

          return (
            <div
              key={beer.id}
              role="button"
              tabIndex={0}
              onMouseEnter={() => setHoveredCard(idx)}
              onMouseLeave={() => setHoveredCard(null)}
              onClick={() => tapCard(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  tapCard(idx);
                }
              }}
              style={{
                position: "relative",
                aspectRatio: "2 / 3",
                borderRadius: "20px",
                padding: "16px",
                cursor: "pointer",
                color: beer.colours.labelInk,
                background: `radial-gradient(circle at 50% 42%, color-mix(in srgb, ${beer.colours.can} 82%, #ffffff) 0%, ${beer.colours.can} 75%)`,
                border: "2px dashed rgba(255,255,255,0.38)",
                outline: "4px solid " + beer.colours.can,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: isOpen
                  ? "scale(1.04)"
                  : isHovered
                    ? "translateY(-8px)"
                    : "translateY(0)",
                opacity: dimmed ? 0.45 : 1,
                transition:
                  "transform 0.45s var(--ease-out-strong), opacity 0.3s ease",
                boxShadow: isHovered || isOpen ? "0 20px 40px rgba(0,0,0,0.18)" : "none",
              }}
            >
              {/* Top: Name & style */}
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-big-shoulders), sans-serif",
                    fontWeight: 900,
                    fontSize: "26px",
                    lineHeight: 0.95,
                    letterSpacing: "0.02em",
                  }}
                >
                  {beer.name.toUpperCase()}
                </div>
                <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "2px" }}>
                  {beer.style}
                </div>
              </div>

              {/* Middle: Reserved 3D can box OR flipped details */}
              <div
                ref={(el) => {
                  boxRefs.current[idx] = el;
                }}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                {isOpen ? (
                  <div
                    style={{
                      background: "rgba(22,18,14,0.88)",
                      color: "#f2ece1",
                      borderRadius: "14px",
                      padding: "12px",
                      fontSize: "12px",
                      lineHeight: 1.4,
                      width: "100%",
                    }}
                  >
                    <div style={{ fontWeight: 700, marginBottom: "6px" }}>
                      {beer.abv} ABV · {beer.ibu} IBU · {beer.serveTemp}°C
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", justifyContent: "center" }}>
                      {beer.features.map((f) => (
                        <span
                          key={f}
                          style={{
                            padding: "2px 6px",
                            borderRadius: "999px",
                            background: "rgba(255,255,255,0.12)",
                            fontSize: "10px",
                          }}
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Bottom: Price & + button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontWeight: 800, fontSize: "16px" }}>
                  {formatPriceINR(beer.price)}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    addToCart(beer.id, 1);
                  }}
                  aria-label={`Add ${beer.name} to cart`}
                  style={{
                    width: "34px",
                    height: "34px",
                    borderRadius: "999px",
                    border: 0,
                    background: "#16120e",
                    color: "#f2ece1",
                    fontSize: "18px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  +
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

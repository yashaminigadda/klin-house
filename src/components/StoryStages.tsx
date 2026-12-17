"use client";

import React, { useEffect, useRef, useState } from "react";
import { BEERS } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";
import { RIG } from "@/lib/rig";
import { Stage } from "@/components/Stage";

function buildSplatPath(seed: number, r = 90): string {
  const pts: string[] = [];
  const count = 48;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spike =
      Math.sin(a * 5 + seed) * 10 +
      Math.cos(a * 9 - seed * 2) * 7 +
      Math.sin(a * 13 + seed * 3) * 4;
    const rad = r + spike;
    const x = 110 + Math.cos(a) * rad;
    const y = 110 + Math.sin(a) * rad;
    pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ") + " Z";
}

export function StoryStages() {
  const activeIndex = useKilnStore((s) => s.activeIndex);
  const beer = BEERS[activeIndex];

  const [readWordIdx, setReadWordIdx] = useState(0);
  const [windSpeed, setWindSpeed] = useState("24.4");
  const [chillTemp, setChillTemp] = useState(24);
  const [pourFill, setPourFill] = useState(0);
  const [pourHead, setPourHead] = useState("0.0");

  const readWords = beer.description.split(" ");
  const chillClipRef = useRef<HTMLDivElement>(null);
  const chillCopyRef = useRef<HTMLDivElement>(null);
  const readBackdropRef = useRef<HTMLDivElement>(null);
  const taproomRef = useRef<HTMLDivElement>(null);
  const pourCopyRef = useRef<HTMLDivElement>(null);
  const marqueeTopRef = useRef<HTMLDivElement>(null);
  const marqueeBotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let lastTick = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);

      // Update DOM refs directly for smooth scroll-driven visuals
      if (readBackdropRef.current) {
        readBackdropRef.current.style.opacity = String(RIG.progress.spot);
      }

      if (chillClipRef.current) {
        const pct = RIG.progress.frost * 75;
        chillClipRef.current.style.clipPath = `circle(${pct.toFixed(1)}% at 50% 50%)`;
      }

      if (chillCopyRef.current) {
        chillCopyRef.current.style.opacity = String(Math.min(1, RIG.progress.frost * 1.4));
      }

      if (taproomRef.current) {
        taproomRef.current.style.opacity = String(RIG.progress.glass);
      }

      if (pourCopyRef.current) {
        pourCopyRef.current.style.opacity = String(RIG.progress.glass);
      }

      if (marqueeTopRef.current && marqueeBotRef.current) {
        const shift = RIG.progress.bubbles * 140;
        marqueeTopRef.current.style.transform = `translateX(-${shift}px)`;
        marqueeBotRef.current.style.transform = `translateX(${shift - 120}px)`;
      }

      // Throttle React state readouts (~15 fps)
      if (now - lastTick > 66) {
        lastTick = now;
        const r = Math.min(1, RIG.progress.read / 0.9);
        const d = Math.max(0, Math.min(1, (r - 0.1) / 0.76)) * readWords.length;
        setReadWordIdx(Math.floor(d));

        const w = (1 + Math.min(2.6, Math.abs(RIG.vel) / 650)) * 24.4;
        setWindSpeed(w.toFixed(1));

        const temp = Math.round(24 - (24 - beer.serveTemp) * RIG.progress.frost);
        setChillTemp(temp);

        const fillPct = Math.round(
          Math.max(0, Math.min(1, (RIG.progress.pour - 0.12) / 0.68)) * 100
        );
        setPourFill(fillPct);
        const headCm = Math.max(0, Math.min(1, (RIG.progress.pour - 0.32) / 0.64)) * 1.8;
        setPourHead(headCm.toFixed(1));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [beer.serveTemp, readWords.length]);

  // Active brewer's note based on read progress
  const activeMarkIdx = Math.min(
    beer.marks.length - 1,
    Math.floor((readWordIdx / Math.max(1, readWords.length)) * beer.marks.length)
  );

  const pourStep = RIG.progress.pour < 0.35 ? 0 : RIG.progress.pour < 0.7 ? 1 : 2;

  return (
    <>
      {/* SECTION 01: DIVE IN */}
      <Stage
        id="dive"
        heightVh={300}
        back={
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            <div
              className="giant-type"
              style={{
                fontSize: "clamp(96px, 24vw, 310px)",
                color: beer.colours.accent,
                opacity: 0.92,
              }}
            >
              DIVE
            </div>
            <div
              className="serif-italic"
              style={{
                fontSize: "clamp(48px, 11vw, 136px)",
                color: "#16120e",
                marginTop: "-0.12em",
              }}
            >
              in.
            </div>
          </div>
        }
        front={
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "96px clamp(20px, 5vw, 64px) 36px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.08em" }}>
              (01) DIVE IN
            </div>

            <div style={{ maxWidth: "420px" }}>
              <div
                style={{
                  fontSize: "12px",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  fontWeight: 700,
                  marginBottom: "8px",
                  opacity: 0.75,
                }}
              >
                unfiltered · unpasteurised · alive —
              </div>
              <h2
                className="giant-type"
                style={{
                  fontSize: "clamp(32px, 4.4vw, 56px)",
                  margin: "0 0 14px",
                  lineHeight: 0.94,
                }}
              >
                Tank to fridge
                <br />
                in days, not months
              </h2>
              <p style={{ margin: 0, fontSize: "15px", lineHeight: 1.5, opacity: 0.86 }}>
                {beer.name} skips the heat tunnel and the centrifuge. Every can holds live hop oils
                and bright, cold-conditioned character straight from our Bengaluru brewhouse.
              </p>
            </div>

            <div
              style={{
                alignSelf: "center",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                opacity: 0.6,
              }}
            >
              keep going, it&apos;s rising ↓
            </div>
          </div>
        }
      />

      {/* SECTION 02: READ THE CAN */}
      <Stage
        id="read"
        heightVh={320}
        back={
          <div
            ref={readBackdropRef}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              background:
                "radial-gradient(circle at 72% 50%, rgba(255,112,36,0.22) 0%, #0d0a08 62%)",
            }}
          />
        }
        front={
          <div
            style={{
              height: "100%",
              color: "#f2ece1",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "96px clamp(20px, 5vw, 64px) 36px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "13px", fontWeight: 700, color: beer.colours.accent }}>
                (02) READ THE CAN
              </span>
              <span style={{ fontSize: "13px", opacity: 0.65 }}>↻ turn it around</span>
            </div>

            <div style={{ maxWidth: "560px" }}>
              <div
                style={{
                  fontFamily: "var(--font-fraunces), Georgia, serif",
                  fontSize: "clamp(22px, 3vw, 38px)",
                  lineHeight: 1.32,
                  marginBottom: "22px",
                }}
              >
                {readWords.map((word, idx) => {
                  const lit = idx < readWordIdx;
                  const cur = idx === readWordIdx;
                  return (
                    <span
                      key={idx}
                      style={{
                        color: cur ? "#ff7c3a" : lit ? "#f2ece1" : "rgba(242,236,225,0.24)",
                        transition: "color 0.12s linear",
                        marginRight: "0.28em",
                        display: "inline-block",
                      }}
                    >
                      {word}
                    </span>
                  );
                })}
              </div>

              {/* Odometer & Brewer's note */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  padding: "14px 18px",
                  borderRadius: "16px",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                }}
              >
                <div style={{ fontSize: "12px", fontWeight: 700, color: "#ff8c42" }}>
                  {Math.min(readWordIdx, readWords.length)} / {readWords.length} WORDS READ
                </div>
                <div style={{ fontSize: "14px", lineHeight: 1.45, opacity: 0.9 }}>
                  <strong style={{ color: beer.colours.accent }}>Brewer&apos;s note:</strong>{" "}
                  {beer.marks[activeMarkIdx]?.note}
                </div>
              </div>
            </div>

            <div style={{ fontSize: "12px", opacity: 0.55 }}>
              Spotlight tracks the back label line by line
            </div>
          </div>
        }
      />

      {/* SECTION 03: FLAVOUR */}
      <Stage
        id="tasting"
        heightVh={240}
        back={
          <div
            style={{
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="giant-type"
              style={{
                fontSize: "clamp(72px, 19vw, 250px)",
                color: "rgba(22,18,14,0.1)",
              }}
            >
              FLAVOUR
            </div>
          </div>
        }
        front={
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "96px clamp(20px, 5vw, 64px) 36px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "16px",
              }}
            >
              <span style={{ fontSize: "13px", fontWeight: 700 }}>(03) FLAVOUR</span>
              <div
                className="desktop-only"
                style={{ maxWidth: "280px", textAlign: "right", fontSize: "14px", lineHeight: 1.45 }}
              >
                <strong>Tastes like</strong>{" "}
                {beer.tastingNotes.map((n) => n.title.toLowerCase()).join(", ")} — pour at{" "}
                <strong>{beer.serveTemp}°C →</strong>
              </div>
            </div>

            {/* Three Ink Splats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                gap: "18px",
                alignItems: "center",
              }}
            >
              {beer.tastingNotes.map((note, idx) => (
                <div
                  key={note.title}
                  style={{
                    position: "relative",
                    padding: "24px 20px",
                    minHeight: "170px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    color: "#fff8f0",
                  }}
                >
                  <svg
                    viewBox="0 0 220 220"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      zIndex: 0,
                    }}
                  >
                    <path d={buildSplatPath(idx * 2.1 + 1)} fill={note.splat} />
                  </svg>
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-big-shoulders), sans-serif",
                        fontWeight: 900,
                        fontSize: "24px",
                        letterSpacing: "0.03em",
                        marginBottom: "6px",
                      }}
                    >
                      {note.title}
                    </div>
                    <div style={{ fontSize: "13px", lineHeight: 1.4, opacity: 0.92 }}>
                      {note.text}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Wind speed gauge */}
            <div
              className="desktop-only"
              style={{
                alignSelf: "center",
                padding: "8px 18px",
                borderRadius: "999px",
                background: "#16120e",
                color: "#f2ece1",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.1em",
              }}
            >
              WIND SPEED · {windSpeed} {beer.leadUnit}
            </div>
          </div>
        }
      />

      {/* SECTION 04: SERVED ICE COLD */}
      <Stage
        id="chill"
        heightVh={230}
        back={
          <div
            ref={chillClipRef}
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(160deg, #dff2ff 0%, #a8d8f8 55%, #75bce8 100%)",
              clipPath: "circle(0% at 50% 50%)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "12px",
              overflow: "hidden",
            }}
          >
            <div
              ref={marqueeTopRef}
              className="giant-type"
              style={{
                whiteSpace: "nowrap",
                fontSize: "clamp(58px, 12vw, 150px)",
                color: beer.colours.accent,
                opacity: 0.88,
              }}
            >
              CRACK ✦ POUR ✦ REPEAT ✦ CRACK ✦ POUR ✦ REPEAT ✦
            </div>
            <div
              ref={marqueeBotRef}
              className="giant-type"
              style={{
                whiteSpace: "nowrap",
                fontSize: "clamp(58px, 12vw, 150px)",
                color: "transparent",
                WebkitTextStroke: "2px #102a43",
                opacity: 0.75,
              }}
            >
              ICE COLD ✦ {beer.shortWord} ✦ ICE COLD ✦ {beer.shortWord} ✦
            </div>
          </div>
        }
        front={
          <div
            ref={chillCopyRef}
            style={{
              height: "100%",
              opacity: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "96px clamp(20px, 5vw, 64px) 36px",
              color: "#0b2239",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <span style={{ fontSize: "13px", fontWeight: 700 }}>(04) SERVED ICE COLD</span>
              <div
                className="giant-type"
                style={{ fontSize: "clamp(48px, 8vw, 96px)", lineHeight: 0.9 }}
              >
                {chillTemp}°C
              </div>
            </div>

            <div style={{ alignSelf: "flex-end", maxWidth: "360px", textAlign: "right" }}>
              <h3
                className="giant-type"
                style={{ fontSize: "clamp(26px, 3.6vw, 44px)", margin: "0 0 10px" }}
              >
                Cold-conditioned.
                <br />
                Never rushed.
              </h3>
              <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.5 }}>
                Stored at 2°C from the canning line to your doorstep so every bead of condensation
                earns its chill.
              </p>
            </div>
          </div>
        }
      />

      {/* SECTION 05: THE PERFECT POUR */}
      <Stage
        id="pour"
        heightVh={320}
        back={
          <div
            ref={taproomRef}
            style={{
              position: "absolute",
              inset: 0,
              opacity: 0,
              background: `linear-gradient(180deg, color-mix(in srgb, ${beer.colours.accent} 20%, #241810) 0%, #1a110b 75%, #3d2414 75%, #2a180d 100%)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="giant-type"
              style={{
                fontSize: "clamp(96px, 24vw, 300px)",
                color: "transparent",
                WebkitTextStroke: "2px rgba(242,236,225,0.22)",
              }}
            >
              POUR
            </div>
          </div>
        }
        front={
          <div
            ref={pourCopyRef}
            style={{
              height: "100%",
              opacity: 0,
              color: "#f2ece1",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "96px clamp(20px, 5vw, 64px) 36px",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 700, color: beer.colours.accent }}>
              (05) THE PERFECT POUR
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                gap: "24px",
              }}
            >
              {/* Left: Pouring steps */}
              <div style={{ maxWidth: "360px" }}>
                <h3
                  className="giant-type"
                  style={{ fontSize: "clamp(28px, 3.8vw, 48px)", margin: "0 0 18px" }}
                >
                  Pour it like
                  <br />
                  you mean it
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {[
                    "1. Tilt the glass to 45°",
                    "2. Pour hard down the side",
                    "3. Straighten up for the head",
                  ].map((label, idx) => (
                    <div
                      key={label}
                      style={{
                        fontSize: "15px",
                        fontWeight: 600,
                        color: pourStep === idx ? beer.colours.accent : "rgba(242,236,225,0.45)",
                        transition: "color 0.25s ease",
                      }}
                    >
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Fill meter */}
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontFamily: "var(--font-anybody), sans-serif",
                    fontSize: "clamp(30px, 4vw, 48px)",
                    fontWeight: 900,
                    color: beer.colours.accent,
                  }}
                >
                  FILL {pourFill}%
                </div>
                <div style={{ fontSize: "13px", fontWeight: 700, opacity: 0.8 }}>
                  HEAD {pourHead} cm
                </div>
                <div
                  className="serif-italic"
                  style={{ fontSize: "15px", marginTop: "8px", opacity: 0.78 }}
                >
                  {beer.pourNote}
                </div>
              </div>
            </div>

            <div />
          </div>
        }
      />
    </>
  );
}

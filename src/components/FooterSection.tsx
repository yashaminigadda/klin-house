"use client";

import React, { useState } from "react";
import { BEERS } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";

export function FooterSection() {
  const showToast = useKilnStore((s) => s.showToast);
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);
  const [creditsOpen, setCreditsOpen] = useState(false);
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail("");
    showToast("You're on the Kilnhouse can list!");
  };

  const letters = "KILNHOUSE".split("");

  return (
    <footer
      id="footer"
      style={{
        position: "relative",
        zIndex: 35,
        background: "#16120e",
        color: "#f2ece1",
        paddingTop: "3px",
        overflow: "hidden",
      }}
    >
      {/* 3px rainbow stripe of the six beer colours */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          display: "grid",
          gridTemplateColumns: "repeat(6, 1fr)",
        }}
      >
        {BEERS.map((b) => (
          <div key={b.id} style={{ background: b.colours.accent }} />
        ))}
      </div>

      <div style={{ padding: "64px clamp(20px, 5vw, 64px) 32px" }}>
        <div style={{ marginBottom: "56px" }}>
          {/* Email list */}
          <div>
            <div style={{ fontSize: "13px", opacity: 0.65, marginBottom: "6px" }}>
              fresh drops, first
            </div>
            <h2
              className="giant-type"
              style={{ fontSize: "clamp(28px, 4vw, 46px)", margin: "0 0 18px" }}
            >
              Get on the{" "}
              <span className="serif-italic" style={{ color: "var(--accent)", textTransform: "lowercase" }}>
                can list
              </span>
            </h2>
            {joined ? (
              <div style={{ color: "var(--accent)", fontWeight: 700 }}>
                ✓ You&apos;re in. Watch your inbox on Friday.
              </div>
            ) : (
              <form
                onSubmit={handleJoin}
                style={{ display: "flex", gap: "8px", maxWidth: "400px" }}
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: "999px",
                    border: "1px solid rgba(242,236,225,0.25)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#f2ece1",
                    fontSize: "14px",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    border: 0,
                    background: "var(--accent)",
                    color: "#fff",
                    padding: "12px 20px",
                    borderRadius: "999px",
                    fontWeight: 700,
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  JOIN →
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Giant interactive KILNHOUSE wordmark */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            userSelect: "none",
            marginBottom: "28px",
          }}
        >
          {letters.map((ch, idx) => {
            const isNear = hoveredLetter !== null && Math.abs(hoveredLetter - idx) <= 1;
            const beerCol = BEERS[idx % BEERS.length].colours.accent;
            return (
              <span
                key={idx}
                onMouseEnter={() => setHoveredLetter(idx)}
                onMouseLeave={() => setHoveredLetter(null)}
                style={{
                  fontFamily: "var(--font-anybody), sans-serif",
                  fontWeight: 900,
                  fontSize: "clamp(42px, 12.8vw, 185px)",
                  lineHeight: 0.85,
                  color: hoveredLetter === idx ? beerCol : "#f2ece1",
                  transform: isNear ? "translateY(-8px)" : "translateY(0)",
                  fontVariationSettings: hoveredLetter === idx ? '"wdth" 135' : '"wdth" 100',
                  transition: "transform 0.3s ease, color 0.25s ease",
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>

        {/* Legal + Back to top */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            borderTop: "1px solid rgba(242,236,225,0.14)",
            paddingTop: "20px",
            fontSize: "12px",
            opacity: 0.78,
          }}
        >
          <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
            <span>© 2026 Kilnhouse Brewing Co. (Fictional Brand)</span>
            <span>Please drink responsibly.</span>
            <button
              onClick={() => setCreditsOpen((v) => !v)}
              style={{
                border: 0,
                background: "transparent",
                color: "var(--accent)",
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
              }}
            >
              {creditsOpen ? "Hide Credits ▲" : "3D & Playbook Credits ▼"}
            </button>
          </div>

          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            style={{
              border: "1px solid rgba(242,236,225,0.3)",
              background: "transparent",
              color: "#f2ece1",
              padding: "8px 16px",
              borderRadius: "999px",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              cursor: "pointer",
            }}
          >
            BACK TO THE TOP ✦
          </button>
        </div>

        {creditsOpen ? (
          <div
            style={{
              marginTop: "14px",
              padding: "14px",
              borderRadius: "12px",
              background: "rgba(255,255,255,0.05)",
              fontSize: "12px",
              lineHeight: 1.5,
              opacity: 0.85,
            }}
          >
            Built from the Kilnhouse Tin Can Playbook. Procedural 500 ml aluminium can, pint glass,
            condensation maps, and ingredient meshes rendered via React Three Fiber &amp; Three.js.
          </div>
        ) : null}
      </div>
    </footer>
  );
}

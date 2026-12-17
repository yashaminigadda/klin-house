"use client";

import React, { useState } from "react";
import { BEERS, type Beer } from "@/data/beers";
import { useKilnStore } from "@/store/useKilnStore";
import { formatPriceINR } from "@/lib/rig";

function packPrice(sum: number): number {
  return Math.ceil((sum * 0.88 + 1) / 10) * 10 - 1;
}

export function SixPackBuilder() {
  const addToCart = useKilnStore((s) => s.addToCart);
  const showToast = useKilnStore((s) => s.showToast);

  const [slots, setSlots] = useState<(Beer | null)[]>([null, null, null, null, null, null]);
  const [shaking, setShaking] = useState(false);
  const [packedDone, setPackedDone] = useState(false);

  const filledCount = slots.filter(Boolean).length;
  const rawTotal = slots.reduce((sum, b) => sum + (b ? b.price : 0), 0);
  const discountedTotal = filledCount > 0 ? packPrice(rawTotal) : 0;

  const nudge = () => {
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  };

  const addBeerToPack = (beer: Beer) => {
    setPackedDone(false);
    const freeIdx = slots.findIndex((s) => s === null);
    if (freeIdx === -1) {
      nudge();
      return;
    }
    const next = [...slots];
    next[freeIdx] = beer;
    setSlots(next);
  };

  const removeSlot = (idx: number) => {
    setPackedDone(false);
    const next = [...slots];
    next[idx] = null;
    setSlots(next);
  };

  const oneOfEach = () => {
    setPackedDone(false);
    setSlots([...BEERS]);
  };

  const surpriseMe = () => {
    setPackedDone(false);
    setSlots(
      Array.from({ length: 6 }, () => BEERS[Math.floor(Math.random() * BEERS.length)])
    );
  };

  const emptyIt = () => {
    setPackedDone(false);
    setSlots([null, null, null, null, null, null]);
  };

  const checkoutPack = () => {
    if (filledCount < 6) {
      nudge();
      return;
    }
    slots.forEach((b) => {
      if (b) addToCart(b.id, 1, true);
    });
    setPackedDone(true);
    showToast(`Your six-pack is in the cart: 6 cans for ${formatPriceINR(discountedTotal)}`);
  };

  const countForBeer = (id: string) => slots.filter((s) => s?.id === id).length;

  const buttonLabel =
    packedDone
      ? "Packed! In your cart ✓"
      : filledCount === 0
        ? "Pick 6 cans"
        : filledCount < 6
          ? `Pick ${6 - filledCount} more`
          : `Add the six-pack → ${formatPriceINR(discountedTotal)}`;

  return (
    <section
      id="sixpack"
      style={{
        position: "relative",
        zIndex: 35,
        padding: "40px clamp(12px, 3vw, 32px) 60px",
      }}
    >
      <div
        style={{
          background: "#16120e",
          color: "#f2ece1",
          borderRadius: "28px",
          padding: "clamp(24px, 4vw, 48px)",
          boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          <div>
            <div style={{ fontSize: "13px", opacity: 0.7, marginBottom: "6px" }}>
              can&apos;t pick one?
            </div>
            <h2
              className="giant-type"
              style={{ fontSize: "clamp(30px, 4.8vw, 58px)", margin: 0 }}
            >
              BUILD YOUR{" "}
              <span
                style={{
                  display: "inline-block",
                  padding: "2px 12px",
                  borderRadius: "10px",
                  background: "var(--accent)",
                  color: "#fff",
                }}
              >
                6
              </span>{" "}
              PACK &amp; SAVE 12%
            </h2>
          </div>

          <div
            className="spin-slow desktop-only"
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "999px",
              border: "1.5px dashed rgba(242,236,225,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              padding: "10px",
            }}
          >
            ANY SIX ✦ ANY MIX ✦
          </div>
        </div>

        {/* Two columns: Tiles + Kraft Carrier */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "28px",
            alignItems: "start",
          }}
        >
          {/* Left: 6 Beer Tiles */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
              gap: "12px",
            }}
          >
            {BEERS.map((beer) => {
              const cnt = countForBeer(beer.id);
              return (
                <button
                  key={beer.id}
                  onClick={() => addBeerToPack(beer)}
                  style={{
                    textAlign: "left",
                    border: "1px solid rgba(255,255,255,0.12)",
                    background: "rgba(255,255,255,0.05)",
                    color: "#f2ece1",
                    borderRadius: "16px",
                    padding: "14px",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        width: "16px",
                        height: "16px",
                        borderRadius: "999px",
                        background: beer.colours.can,
                      }}
                    />
                    {cnt > 0 ? (
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          padding: "2px 7px",
                          borderRadius: "999px",
                          background: beer.colours.accent,
                          color: "#fff",
                        }}
                      >
                        × {cnt}
                      </span>
                    ) : null}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "15px" }}>{beer.name}</div>
                    <div style={{ fontSize: "11px", opacity: 0.65 }}>{beer.style}</div>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "12px", fontWeight: 700 }}>
                      {formatPriceINR(beer.price)}
                    </span>
                    <span
                      style={{
                        width: "24px",
                        height: "24px",
                        borderRadius: "999px",
                        background: beer.colours.accent,
                        color: "#fff",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 700,
                      }}
                    >
                      +
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Kraft Carrier */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              style={{
                background: "linear-gradient(180deg, #c69c6d 0%, #a87e51 100%)",
                color: "#2b1c0e",
                borderRadius: "20px",
                padding: "20px",
                border: "2px solid #8c653c",
                transform: shaking ? "translateX(-6px)" : "translateX(0)",
                transition: "transform 0.12s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "14px",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-big-shoulders), sans-serif",
                    fontWeight: 900,
                    fontSize: "22px",
                    letterSpacing: "0.05em",
                  }}
                >
                  THE KILNHOUSE SIX
                </span>
                <span style={{ fontSize: "12px", fontWeight: 700 }}>{filledCount} / 6</span>
              </div>

              {/* 2x3 carrier cells */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "10px",
                }}
              >
                {slots.map((slot, i) => (
                  <button
                    key={i}
                    onClick={() => (slot ? removeSlot(i) : undefined)}
                    style={{
                      height: "84px",
                      borderRadius: "12px",
                      border: slot
                        ? "2px solid #16120e"
                        : "2px dashed rgba(43,28,14,0.35)",
                      background: slot ? slot.colours.can : "rgba(43,28,14,0.12)",
                      color: slot ? slot.colours.labelInk : "rgba(43,28,14,0.5)",
                      fontWeight: 800,
                      fontSize: "12px",
                      cursor: slot ? "pointer" : "default",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "2px",
                    }}
                  >
                    {slot ? (
                      <>
                        <span>{slot.shortWord}</span>
                        <span style={{ fontSize: "10px", opacity: 0.75 }}>tap to remove</span>
                      </>
                    ) : (
                      <span>SLOT {i + 1}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick action chips */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {[
                { label: "One of each", action: oneOfEach },
                { label: "Surprise me", action: surpriseMe },
                { label: "Empty it", action: emptyIt },
              ].map((chip) => (
                <button
                  key={chip.label}
                  onClick={chip.action}
                  style={{
                    border: "1px solid rgba(242,236,225,0.25)",
                    background: "transparent",
                    color: "#f2ece1",
                    padding: "7px 14px",
                    borderRadius: "999px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Checkout CTA */}
            <button
              onClick={checkoutPack}
              style={{
                border: 0,
                background: filledCount === 6 ? "var(--accent)" : "rgba(255,255,255,0.14)",
                color: "#fff",
                padding: "16px 22px",
                borderRadius: "14px",
                fontWeight: 800,
                fontSize: "15px",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "background 0.25s ease",
              }}
            >
              <span>{buttonLabel}</span>
              <span style={{ display: "flex", gap: "4px" }}>
                {slots.map((s, idx) => (
                  <span
                    key={idx}
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "999px",
                      background: s ? "#fff" : "rgba(255,255,255,0.28)",
                    }}
                  />
                ))}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

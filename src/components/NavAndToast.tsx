"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useKilnStore } from "@/store/useKilnStore";

const NAV_LINKS = [
  { id: "hero", label: "Beers" },
  { id: "dive", label: "Dive in" },
  { id: "tasting", label: "Flavour" },
  { id: "sixpack", label: "Shop" },
];

export function NavAndToast() {
  const cart = useKilnStore((s) => s.cart);
  const toast = useKilnStore((s) => s.toast);
  const toastKey = useKilnStore((s) => s.toastKey);
  const clearToast = useKilnStore((s) => s.clearToast);

  const [activeNav, setActiveNav] = useState(0);
  const [darkGlass, setDarkGlass] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pillStyle, setPillStyle] = useState({ left: 4, width: 64 });

  const linkRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const badgeRef = useRef<HTMLSpanElement>(null);

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  // Measure active link pill position
  useEffect(() => {
    const el = linkRefs.current[activeNav];
    if (el) {
      setPillStyle({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }, [activeNav]);

  // Pop cart badge on change
  useEffect(() => {
    if (totalItems === 0 || !badgeRef.current) return;
    gsap.fromTo(
      badgeRef.current,
      { scale: 1.6 },
      { scale: 1, duration: 0.55, ease: "elastic.out(1, 0.45)" }
    );
  }, [totalItems]);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => clearToast(), 2200);
    return () => clearTimeout(id);
  }, [toast, toastKey, clearToast]);

  // Track active section and dark-glass state on scroll
  useEffect(() => {
    const checkSections = () => {
      const vh = window.innerHeight || 900;
      const threshold = vh * 0.45;
      let current = 0;
      NAV_LINKS.forEach((item, idx) => {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top < threshold) {
          current = idx;
        }
      });
      setActiveNav(current);

      const darkIds = ["read", "sixpack", "footer"];
      const isDark = darkIds.some((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top < 70 && r.bottom > 10;
      });
      setDarkGlass(isDark);
    };

    window.addEventListener("scroll", checkSections, { passive: true });
    checkSections();
    return () => window.removeEventListener("scroll", checkSections);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("nav-open", menuOpen);
  }, [menuOpen]);

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <nav className={`kiln-nav ${darkGlass ? "dark-glass" : ""}`} aria-label="Primary">
        {/* Left: Logo + Wordmark */}
        <button
          onClick={() => scrollToSection("hero")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            border: 0,
            background: "transparent",
            color: "inherit",
            cursor: "pointer",
            padding: 0,
            justifySelf: "start",
          }}
        >
          <span
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              background: "var(--accent)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontFamily: "var(--font-fredoka), sans-serif",
              fontWeight: 700,
              fontSize: "16px",
              border: "2px solid currentColor",
            }}
          >
            K
          </span>
          <span
            style={{
              fontFamily: "var(--font-big-shoulders), sans-serif",
              fontWeight: 900,
              fontSize: "20px",
              letterSpacing: "0.06em",
            }}
          >
            KILNHOUSE
          </span>
        </button>

        {/* Centre: Links pill (desktop) */}
        <div className="nav-links-pill desktop-only">
          <div
            className="nav-active-pill"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translateX(${pillStyle.left}px)`,
            }}
          />
          {NAV_LINKS.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                linkRefs.current[idx] = el;
              }}
              onClick={() => scrollToSection(item.id)}
              className={`nav-link-btn ${activeNav === idx ? "active" : ""}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right: Cart + Mobile Burger */}
        <div style={{ justifySelf: "end", display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            className="nav-cart-btn"
            onClick={() => scrollToSection("sixpack")}
          >
            <span>Cart</span>
            <span ref={badgeRef} className="nav-cart-badge">
              {totalItems}
            </span>
          </button>

          <button
            className="mobile-only"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "999px",
              border: "1px solid currentColor",
              background: "transparent",
              color: "inherit",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </nav>

      {/* Mobile full-screen menu overlay */}
      {menuOpen ? (
        <div
          className="mobile-only"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 75,
            background: "var(--ink)",
            color: "var(--paper)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "80px 28px 32px",
            gap: "18px",
          }}
        >
          {NAV_LINKS.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              style={{
                border: 0,
                background: "transparent",
                color: "var(--paper)",
                textAlign: "left",
                fontFamily: "var(--font-anybody), sans-serif",
                fontSize: "42px",
                fontWeight: 900,
                textTransform: "uppercase",
                cursor: "pointer",
                display: "flex",
                alignItems: "baseline",
                gap: "14px",
              }}
            >
              <span style={{ fontSize: "16px", color: "var(--accent)" }}>0{idx + 1}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div className="kiln-toast" role="status" aria-live="polite">
          <span
            style={{
              width: "9px",
              height: "9px",
              borderRadius: "999px",
              background: "var(--accent)",
            }}
          />
          <span>{toast}</span>
        </div>
      ) : null}
    </>
  );
}

"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useKilnStore, syncRootThemeColors } from "@/store/useKilnStore";
import { choosePoseSet, RIG, VIEW } from "@/lib/rig";

gsap.registerPlugin(ScrollTrigger);

export function ScrollDirector() {
  const entered = useKilnStore((s) => s.entered);

  // Sync CSS root variables --accent & --deep via Zustand subscription (no page root re-render)
  useEffect(() => {
    syncRootThemeColors(useKilnStore.getState().activeIndex);
    const unsub = useKilnStore.subscribe((state, prev) => {
      if (state.activeIndex !== prev.activeIndex) {
        syncRootThemeColors(state.activeIndex);
      }
    });
    return unsub;
  }, []);

  // Pointer parallax tracking
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const vw = VIEW.width || 1440;
      const vh = VIEW.height || 900;
      RIG.pointerX = (e.clientX / vw) * 2 - 1;
      RIG.pointerY = -((e.clientY / vh) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Lenis + ScrollTrigger director + velocity skew/stretch
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.95,
      smoothWheel: true,
    });

    if (!entered) {
      lenis.stop();
    } else {
      lenis.start();
    }

    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      VIEW.y = scroll;
      ScrollTrigger.update();
    });

    let lastY = window.scrollY;
    let skew = 0;
    let visibleGiantEls = new Set<HTMLElement>();

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visibleGiantEls.add(el);
          else visibleGiantEls.delete(el);
        });
      },
      { rootMargin: "25% 0px 25% 0px" }
    );

    const observeGiant = () => {
      document.querySelectorAll<HTMLElement>(".giant-type").forEach((el) => io.observe(el));
    };
    observeGiant();

    const tickerFn = (time: number, deltaTime: number) => {
      lenis.raf(time * 1000);

      const dt = Math.min(0.05, deltaTime / 1000);
      if (dt > 0) {
        const v = (VIEW.y - lastY) / dt;
        lastY = VIEW.y;
        RIG.vel += (v - RIG.vel) * (1 - Math.exp(-10 * dt));
        if (Math.abs(RIG.vel) < 0.5) RIG.vel = 0;

        const targetSkew = Math.max(-2.5, Math.min(2.5, RIG.vel * -0.0016));
        skew += (targetSkew - skew) * (1 - Math.exp(-8 * dt));
        const stretch = Math.min(46, Math.abs(skew) * 18);

        visibleGiantEls.forEach((el) => {
          el.style.setProperty("--vskew", `${skew.toFixed(3)}deg`);
          el.style.setProperty("--vst", stretch.toFixed(1));
        });
      }
    };

    gsap.ticker.add(tickerFn, false, true);
    gsap.ticker.lagSmoothing(0);

    let directorTl: gsap.core.Timeline | null = null;
    let mainST: ScrollTrigger | null = null;

    const buildDirector = () => {
      directorTl?.kill();
      mainST?.kill();

      VIEW.width = window.innerWidth || 1440;
      VIEW.height = window.innerHeight || 900;
      const vh = VIEW.height;
      const P = choosePoseSet(VIEW.width, VIEW.height);

      const secTop = (id: string) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : 0;
      };
      const secPin = (id: string) => {
        const el = document.getElementById(id);
        return el ? Math.max(vh, el.offsetHeight - vh) : vh * 2;
      };

      const K = secTop("dive");
      const Rd = secTop("read");
      const T = secTop("tasting");
      const C = secTop("chill");
      const Po = secTop("pour");
      const R = secTop("range");
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

      const tl = gsap.timeline({ paused: true });
      tl.set(RIG.progress, {
        story: 0,
        range: 0,
        bubbles: 0,
        dive: 0,
        deep: 0,
        spot: 0,
        read: 0,
        burst: 0,
        orbit: 0,
        frost: 0,
        fizz: 0,
        glass: 0,
        lock: 0,
        pour: 0,
      }, 0);
      tl.set(RIG.pose, { ...P.dive.from }, 0);

      // Hero -> Solo flight
      tl.to(RIG.progress, { story: 1, duration: Math.max(1, K), ease: "none" }, 0);

      // 01 Dive in
      const divePin = secPin("dive");
      tl.to(RIG.progress, { dive: 1, duration: 0.3 * vh + 0.4 * divePin, ease: "none" }, Math.max(0, K - 0.3 * vh));
      tl.to(RIG.pose, { ...P.dive.to, duration: 0.85 * divePin, ease: "power1.inOut" }, K + 0.12 * divePin);
      tl.to(RIG.progress, { deep: 1, duration: 0.38 * divePin + 0.1 * vh, ease: "power1.in" }, K + 0.62 * divePin);

      // 02 Read the can
      const readPin = secPin("read");
      tl.to(RIG.pose, { ...P.read.from, duration: vh, ease: "power1.inOut" }, Math.max(0, Rd - vh));
      tl.to(RIG.progress, { spot: 1, duration: 0.9 * vh, ease: "none" }, Math.max(0, Rd - vh));
      tl.to(RIG.progress, { read: 1, duration: 0.9 * readPin, ease: "none" }, Rd);
      tl.to(RIG.pose, { ...P.read.to, duration: readPin, ease: "none" }, Rd);
      tl.to(RIG.progress, { spot: 0, duration: 0.85 * vh, ease: "none" }, Math.max(0, T - vh));

      // 03 Flavour
      const tastePin = secPin("tasting");
      tl.to(RIG.pose, { ...P.tasting.from, duration: vh, ease: "power1.inOut" }, Math.max(0, T - vh));
      tl.to(RIG.progress, { burst: 1, duration: 0.8 * vh, ease: "power2.out" }, Math.max(0, T - 0.55 * vh));
      tl.to(RIG.pose, { ...P.tasting.to, duration: tastePin, ease: "none" }, T);
      tl.to(RIG.progress, { orbit: 1, duration: tastePin, ease: "none" }, T);
      tl.to(RIG.progress, { burst: 0, duration: 0.6 * vh, ease: "power2.in" }, Math.max(0, C - vh));

      // 04 Served ice cold
      const chillPin = secPin("chill");
      tl.to(RIG.progress, { frost: 1, duration: 0.9 * vh, ease: "none" }, Math.max(0, C - 0.5 * vh));
      tl.to(RIG.progress, { fizz: 1, duration: 0.55 * chillPin, ease: "none" }, C);
      tl.to(RIG.pose, { ...P.chill.to, duration: chillPin, ease: "none" }, C);
      tl.to(RIG.progress, { bubbles: 1, duration: chillPin, ease: "none" }, C);

      // 05 The perfect pour
      const pourPin = secPin("pour");
      tl.to(RIG.pose, { ...P.pour.from, duration: vh, ease: "power1.inOut" }, Math.max(0, Po - vh));
      tl.to(RIG.progress, { glass: 1, duration: 0.8 * vh, ease: "power2.out" }, Po);
      tl.to(RIG.progress, { lock: 1, duration: 0.9 * vh, ease: "none" }, Po);
      tl.to(RIG.progress, { pour: 1, duration: 0.92 * pourPin, ease: "none" }, Po);
      tl.to(RIG.pose, { rz: P.pour.to.rz, duration: 0.92 * pourPin, ease: "none" }, Po);

      // 06 Range line-up
      tl.to(
        RIG.progress,
        {
          range: 1,
          lock: 0,
          glass: 0,
          frost: 0,
          bubbles: 0,
          duration: vh,
          ease: "power2.out",
        },
        Math.max(0, R - vh)
      );

      // Pad timeline to maxScroll
      tl.to({}, { duration: 0.01 }, maxScroll);
      directorTl = tl;

      mainST = ScrollTrigger.create({
        start: 0,
        end: maxScroll,
        scrub: true,
        animation: tl,
      });
    };

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        buildDirector();
        observeGiant();
      }, 180);
    };

    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => {
      buildDirector();
    });
    buildDirector();

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      gsap.ticker.remove(tickerFn);
      directorTl?.kill();
      mainST?.kill();
      io.disconnect();
      lenis.destroy();
    };
  }, [entered]);

  return null;
}

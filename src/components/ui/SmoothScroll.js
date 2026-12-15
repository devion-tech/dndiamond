"use client";

import { useEffect } from "react";

/**
 * Provides silky-smooth inertial wheel scrolling on desktop viewports
 * while preserving native scrolling inside drawers, modals, and touch devices.
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const isTouchDevice =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    if (prefersReducedMotion || isTouchDevice) return;

    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = null;
    let isAnimating = false;

    const ease = 0.1;

    const animate = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.5) {
        currentY = targetY;
        window.scrollTo({ top: targetY, behavior: "instant" });
        isAnimating = false;
        rafId = null;
        return;
      }

      currentY += diff * ease;
      window.scrollTo({ top: currentY, behavior: "instant" });
      rafId = requestAnimationFrame(animate);
    };

    const isInsideScrollableContainer = (target) => {
      if (!(target instanceof Element)) return false;
      let el = target;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        const overflowY = style.overflowY;
        if (
          (overflowY === "auto" || overflowY === "scroll") &&
          el.scrollHeight > el.clientHeight
        ) {
          return true;
        }
        el = el.parentElement;
      }
      return false;
    };

    const onWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (isInsideScrollableContainer(e.target)) return;

      e.preventDefault();

      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      targetY = Math.max(0, Math.min(maxScroll, targetY + e.deltaY));

      if (!isAnimating) {
        isAnimating = true;
        rafId = requestAnimationFrame(animate);
      }
    };

    const onScrollSync = () => {
      if (!isAnimating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScrollSync, { passive: true });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScrollSync);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return null;
}

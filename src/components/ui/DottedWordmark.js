"use client";

import React, { useEffect, useRef } from "react";

/**
 * Renders a full-width dot-matrix / halftone particle wordmark ("DNDIAMONDS")
 * with a 4-point diamond star accent and subtle hover shimmer.
 */
export default function DottedWordmark({ text = "DNDIAMONDS" }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId = null;
    let dots = [];
    let width = 0;
    let height = 0;
    const mouse = { x: -9999, y: -9999, active: false };

    const buildDots = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth;
      if (!width || width <= 0) {
        dots = [];
        return;
      }
      height = Math.max(120, Math.min(260, Math.round(width * 0.17)));
      if (!height || height <= 0) {
        dots = [];
        return;
      }

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      let fontSize = Math.floor(width * 0.145);
      octx.font = `900 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      const maxTextWidth = width * 0.9;
      const measured = octx.measureText(text).width;
      if (measured > maxTextWidth && measured > 0) {
        fontSize = Math.floor(fontSize * (maxTextWidth / measured));
        octx.font = `900 ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      }

      octx.fillStyle = "#ffffff";
      octx.textAlign = "center";
      octx.textBaseline = "middle";

      const textY = height * 0.58;
      octx.fillText(text, width / 2, textY);

      const starX = Math.min(width - 28, width / 2 + octx.measureText(text).width * 0.44);
      const starY = Math.max(22, textY - fontSize * 0.62);
      const starR = Math.max(10, Math.round(fontSize * 0.16));

      octx.beginPath();
      octx.moveTo(starX, starY - starR);
      octx.quadraticCurveTo(starX, starY, starX + starR, starY);
      octx.quadraticCurveTo(starX, starY, starX, starY + starR);
      octx.quadraticCurveTo(starX, starY, starX - starR, starY);
      octx.quadraticCurveTo(starX, starY, starX, starY - starR);
      octx.closePath();
      octx.fill();

      const imageData = octx.getImageData(0, 0, width, height).data;
      const gap = width < 640 ? 3 : 4;
      dots = [];

      for (let y = 0; y < height; y += gap) {
        for (let x = 0; x < width; x += gap) {
          const idx = (y * width + x) * 4;
          const alpha = imageData[idx + 3];
          if (alpha > 110) {
            dots.push({
              x,
              y,
              baseAlpha: 0.22 + Math.random() * 0.34,
              r: width < 640 ? 0.95 : 1.15,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }
    };

    const draw = (time) => {
      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);
      }
      const t = time * 0.0015;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let alpha = d.baseAlpha + Math.sin(t + d.phase) * 0.06;
        let radius = d.r;

        if (mouse.active) {
          const dx = d.x - mouse.x;
          const dy = d.y - mouse.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 9000) {
            const boost = 1 - Math.sqrt(distSq) / 95;
            alpha = Math.min(0.95, alpha + boost * 0.55);
            radius = d.r + boost * 0.55;
          }
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    };

    buildDots();
    animationId = requestAnimationFrame(draw);

    const onResize = () => buildDots();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onResize)
        : null;
    ro?.observe(container);
    const onMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };
    const onMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("resize", onResize);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);

    return () => {
      if (animationId !== null) cancelAnimationFrame(animationId);
      ro?.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [text]);

  return (
    <div
      ref={containerRef}
      className="w-full pt-8 sm:pt-12 pb-2 select-none overflow-hidden"
      aria-label={text}
    >
      <canvas ref={canvasRef} className="block w-full" />
    </div>
  );
}

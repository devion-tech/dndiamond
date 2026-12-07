"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Renders the hero diamond ring with its exterior dark studio background
 * removed via an edge flood-fill, so the ring sits solidly in front of
 * background display typography without blend-mode bleed-through.
 */
export default function IsolatedHeroRing({
  src = "/about/diamond-ring-isolated-black-background-3d-render.jpg",
  alt = "DNDIAMONDS luxury diamond ring",
  className = "",
}) {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (!w || !h) return;

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      const total = w * h;

      const visited = new Uint8Array(total);
      const queue = new Int32Array(total);
      let head = 0;
      let tail = 0;

      const isBg = (idx) => {
        const p = idx * 4;
        const r = data[p];
        const g = data[p + 1];
        const b = data[p + 2];
        return Math.max(r, g, b) < 34;
      };

      const enqueue = (idx) => {
        if (!visited[idx] && isBg(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      for (let x = 0; x < w; x++) {
        enqueue(x);
        enqueue((h - 1) * w + x);
      }
      for (let y = 0; y < h; y++) {
        enqueue(y * w);
        enqueue(y * w + (w - 1));
      }

      while (head < tail) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;

        const x = idx % w;
        const y = (idx - x) / w;

        if (x > 0) enqueue(idx - 1);
        if (x < w - 1) enqueue(idx + 1);
        if (y > 0) enqueue(idx - w);
        if (y < h - 1) enqueue(idx + w);
      }

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const idx = y * w + x;
          if (visited[idx]) continue;
          if (
            visited[idx - 1] ||
            visited[idx + 1] ||
            visited[idx - w] ||
            visited[idx + w]
          ) {
            const p = idx * 4;
            const lum = Math.max(data[p], data[p + 1], data[p + 2]);
            if (lum < 58) {
              data[p + 3] = Math.round(((lum - 34) / 24) * 255);
            }
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      if (!cancelled) {
        setReady(true);
      }
    };

    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={alt}
      className={`${className} transition-opacity duration-500 ${
        ready ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}

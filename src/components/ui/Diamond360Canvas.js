"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { FiPlay, FiPause, FiZoomIn, FiZoomOut, FiRotateCw } from "react-icons/fi";

const TOTAL_SLOTS = 256;

function getSlotForChunkFrame(chunk, index) {
  // Progressive binary-tree interleaving used by Vision360 v4:
  // chunk 1 (4):  0, 64, 128, 192
  // chunk 2 (4):  32, 96, 160, 224
  // chunk 3 (8):  16, 48, 80, ...
  // chunk 4 (16): 8, 24, 40, ...
  // chunk 5 (32): 4, 12, 20, ...
  // chunk 6 (64): 2, 6, 10, ...
  // chunk 7 (128): 1, 3, 5, ...
  const step = Math.pow(2, Math.max(1, 8 - chunk));
  const offset = chunk === 1 ? 0 : step / 2;
  return (offset + index * step) % TOTAL_SLOTS;
}

function decodeBase64Image(base64) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = base64.startsWith("data:")
      ? base64
      : `data:image/jpeg;base64,${base64}`;
  });
}

function sampleCornerColor(img) {
  try {
    const c = document.createElement("canvas");
    c.width = 8;
    c.height = 8;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 8, 8);
    const [r, g, b] = ctx.getImageData(2, 2, 1, 1).data;
    return `rgb(${r}, ${g}, ${b})`;
  } catch {
    return null;
  }
}

export default function Diamond360Canvas({
  view360Url,
  alt = "360° Diamond View",
  fallbackImage,
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  const slotsRef = useRef(new Array(TOTAL_SLOTS).fill(null));
  const loadedIndicesRef = useRef([]);
  const bgColorRef = useRef("#CFD0D2");
  const angleRef = useRef(0);
  const zoomRef = useRef(1);
  const isPlayingRef = useRef(true);
  const dragRef = useRef({ active: false, startX: 0, startAngle: 0 });

  const [isPlaying, setIsPlaying] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [loadedCount, setLoadedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [bgColor, setBgColor] = useState("#CFD0D2");

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    if (!w || !h) return;

    // Seamless background matching the studio frame
    ctx.fillStyle = bgColorRef.current;
    ctx.fillRect(0, 0, w, h);

    const indices = loadedIndicesRef.current;
    if (!indices.length) return;

    // Find nearest loaded slot to current angle
    const target = ((angleRef.current % TOTAL_SLOTS) + TOTAL_SLOTS) % TOTAL_SLOTS;
    let bestIdx = indices[0];
    let bestDist = Infinity;
    for (let i = 0; i < indices.length; i += 1) {
      const idx = indices[i];
      const diff = Math.abs(idx - target);
      const wrapDiff = Math.min(diff, TOTAL_SLOTS - diff);
      if (wrapDiff < bestDist) {
        bestDist = wrapDiff;
        bestIdx = idx;
      }
    }

    const img = slotsRef.current[bestIdx];
    if (!img) return;

    const imgW = img.naturalWidth || img.width;
    const imgH = img.naturalHeight || img.height;
    if (!imgW || !imgH) return;

    // Fit cleanly inside the square canvas with 4% breathing room so nothing clips
    const baseScale = Math.min(w / imgW, h / imgH) * 0.94 * zoomRef.current;
    const drawW = imgW * baseScale;
    const drawH = imgH * baseScale;
    const drawX = (w - drawW) / 2;
    const drawY = (h - drawH) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, []);

  // ResizeObserver for crisp HiDPI canvas sizing
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.max(240, Math.round(rect.width * dpr));
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
        drawFrame();
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);
    return () => ro.disconnect();
  }, [drawFrame]);

  // Progressive 360° frame loader
  useEffect(() => {
    if (!view360Url) return;
    let cancelled = false;

    slotsRef.current = new Array(TOTAL_SLOTS).fill(null);
    loadedIndicesRef.current = [];
    angleRef.current = 0;

    const registerImage = (slot, img) => {
      if (!slotsRef.current[slot]) {
        slotsRef.current[slot] = img;
        loadedIndicesRef.current = [...loadedIndicesRef.current, slot].sort(
          (a, b) => a - b
        );
      } else {
        slotsRef.current[slot] = img;
      }
    };

    async function loadAll() {
      try {
        const encoded = encodeURIComponent(view360Url);

        // 1. Load instant poster frame (chunk 0)
        const posterRes = await fetch(
          `/local-api/diamond-360?url=${encoded}&chunk=0`
        );
        if (!posterRes.ok) throw new Error("Poster unavailable");
        const posterData = await posterRes.json();
        if (cancelled) return;

        if (posterData.bg) {
          bgColorRef.current = posterData.bg;
          setBgColor(posterData.bg);
        }
        if (posterData.image) {
          const posterImg = await decodeBase64Image(posterData.image);
          if (cancelled) return;
          if (!posterData.bg) {
            const sampled = sampleCornerColor(posterImg);
            if (sampled) {
              bgColorRef.current = sampled;
              setBgColor(sampled);
            }
          }
          registerImage(0, posterImg);
          setLoadedCount(1);
          drawFrame();
        }

        // 2. Progressively load chunks 1..6 (up to 128 smooth frames)
        for (let chunk = 1; chunk <= 6; chunk += 1) {
          if (cancelled) return;
          const res = await fetch(
            `/local-api/diamond-360?url=${encoded}&chunk=${chunk}`
          );
          if (!res.ok) break;
          const data = await res.json();
          if (cancelled) return;

          const frames = Array.isArray(data.frames) ? data.frames : [];
          if (!frames.length) break;

          const decoded = await Promise.all(
            frames.map((b64) => decodeBase64Image(b64).catch(() => null))
          );
          if (cancelled) return;

          decoded.forEach((img, idx) => {
            if (!img) return;
            const slot = getSlotForChunkFrame(chunk, idx);
            registerImage(slot, img);
          });

          setLoadedCount(loadedIndicesRef.current.length);
          if (chunk >= 2) {
            setIsLoading(false);
          }
          drawFrame();
        }

        if (!cancelled) {
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          setIsLoading(false);
          if (loadedIndicesRef.current.length === 0) {
            setUseIframeFallback(true);
          }
        }
      }
    }

    loadAll();
    return () => {
      cancelled = true;
    };
  }, [view360Url, drawFrame]);

  // Smooth auto-rotation animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (
        isPlayingRef.current &&
        !dragRef.current.active &&
        loadedIndicesRef.current.length > 1
      ) {
        // ~4.5 seconds per full 360° spin (256 slots)
        angleRef.current = (angleRef.current + dt * 56) % TOTAL_SLOTS;
        drawFrame();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [drawFrame]);

  // Redraw immediately when zoom changes
  useEffect(() => {
    drawFrame();
  }, [zoom, drawFrame]);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startAngle: angleRef.current,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    // 260px drag = full 360° rotation
    angleRef.current =
      (dragRef.current.startAngle + (dx / 260) * TOTAL_SLOTS) % TOTAL_SLOTS;
    drawFrame();
  };

  const handlePointerUp = (e) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  };

  const cycleZoom = () => {
    setZoom((prev) => (prev === 1 ? 1.35 : prev === 1.35 ? 1.75 : 1));
  };

  if (useIframeFallback) {
    return (
      <div
        className={`relative w-full aspect-square overflow-hidden rounded-[6px] bg-white flex items-center justify-center ${className}`}
      >
        <iframe
          src={view360Url}
          title={alt}
          className="w-full h-full border-0"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-square overflow-hidden rounded-[6px] select-none ${className}`}
      style={{ backgroundColor: bgColor }}
    >
      <canvas
        ref={canvasRef}
        aria-label={alt}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Fallback poster while first frame loads */}
      {loadedCount === 0 && fallbackImage && (
        <img
          src={fallbackImage}
          alt={alt}
          className="absolute inset-0 w-full h-full object-contain p-8 pointer-events-none opacity-80"
        />
      )}

      {/* Top-left subtle 360° status pill */}
      <div className="absolute top-3 left-3 z-10 pointer-events-none flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm border border-black/10 text-[10px] font-sans font-semibold text-black shadow-sm">
        <FiRotateCw
          className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`}
        />
        <span>{isLoading ? "Loading 360°…" : "360° • Drag to spin"}</span>
      </div>

      {/* Bottom-left minimal controls */}
      <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border border-black/10 rounded-full px-2 py-1 shadow-sm">
        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          title={isPlaying ? "Pause 360° spin" : "Play 360° spin"}
          className="w-6 h-6 rounded-full flex items-center justify-center text-black hover:bg-neutral-200/70 transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <FiPause className="w-3.5 h-3.5" />
          ) : (
            <FiPlay className="w-3.5 h-3.5 ml-0.5" />
          )}
        </button>

        <div className="w-px h-3.5 bg-neutral-300" />

        <button
          type="button"
          onClick={cycleZoom}
          title={zoom > 1 ? "Reset zoom" : "Zoom in"}
          className="inline-flex items-center gap-1 px-1.5 h-6 rounded-full text-[10px] font-sans font-semibold text-black hover:bg-neutral-200/70 transition-colors cursor-pointer"
        >
          {zoom > 1 ? (
            <FiZoomOut className="w-3.5 h-3.5" />
          ) : (
            <FiZoomIn className="w-3.5 h-3.5" />
          )}
          <span>{zoom === 1 ? "1x" : `${zoom}x`}</span>
        </button>
      </div>
    </div>
  );
}

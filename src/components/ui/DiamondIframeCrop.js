"use client";

import { useEffect, useRef, useState } from "react";

const CROP_WIDTH = 435;
const CROP_HEIGHT = 336;
const IFRAME_WIDTH = 435;
const IFRAME_HEIGHT = 400;

const resolvedUrlCache = new Map();

function isDirectVision360Html(url) {
  return /Vision360\.html/i.test(url || "");
}

/**
 * Resolves f360v.aspx wrapper URLs to the clean Vision360.html?d=... player
 * and crops only the diamond .frameContainer region responsively.
 */
export default function DiamondIframeCrop({
  src,
  title = "360° Diamond View",
  interactive = true,
  className = "",
}) {
  const outerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [iframeSrc, setIframeSrc] = useState(() => {
    if (!src) return "";
    if (isDirectVision360Html(src)) return src;
    return resolvedUrlCache.get(src) || "";
  });

  useEffect(() => {
    if (!src) return;
    if (isDirectVision360Html(src) || resolvedUrlCache.has(src)) return;

    let cancelled = false;
    fetch(`/local-api/diamond-360?url=${encodeURIComponent(src)}&format=resolve&v=2`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const resolved = data?.visionUrl || src;
        resolvedUrlCache.set(src, resolved);
        setIframeSrc(resolved);
      })
      .catch(() => {
        if (!cancelled) {
          setIframeSrc(src);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) {
        setScale(w / CROP_WIDTH);
      }
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!src) return null;

  return (
    <div
      ref={outerRef}
      className={`relative w-full overflow-hidden rounded-[6px] bg-[#cfd0d2] ${className}`}
      style={{ aspectRatio: `${CROP_WIDTH} / ${CROP_HEIGHT}` }}
    >
      {iframeSrc ? (
        <div
          style={{
            width: `${CROP_WIDTH}px`,
            height: `${CROP_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          className="relative overflow-hidden"
        >
          <iframe
            src={iframeSrc}
            title={title}
            scrolling="no"
            allow="autoplay; fullscreen"
            allowFullScreen
            style={{
              width: `${IFRAME_WIDTH}px`,
              height: `${IFRAME_HEIGHT}px`,
            }}
            className={`border-0 block ${interactive ? "pointer-events-auto" : "pointer-events-none"}`}
          />
        </div>
      ) : (
        <div className="w-full h-full animate-pulse bg-neutral-200/80" />
      )}
    </div>
  );
}

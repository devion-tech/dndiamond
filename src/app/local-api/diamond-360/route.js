import { NextResponse } from "next/server";

const stoneCache = new Map();

function setCache(key, value) {
  if (stoneCache.size >= 200) {
    const firstKey = stoneCache.keys().next().value;
    stoneCache.delete(firstKey);
  }
  stoneCache.set(key, value);
}

function isAllowedHost(urlObj) {
  const host = urlObj.hostname.toLowerCase();
  return (
    host === "view360v.com" ||
    host.endsWith(".view360v.com") ||
    host === "v360.in" ||
    host.endsWith(".v360.in")
  );
}

async function resolveVision360Target(rawUrl) {
  if (stoneCache.has(rawUrl)) {
    return stoneCache.get(rawUrl);
  }

  const parsed = new URL(rawUrl);
  if (!isAllowedHost(parsed)) {
    throw new Error("Unsupported 360 viewer host");
  }

  // Direct Vision360.html?d=... URL
  const directId = parsed.searchParams.get("d");
  if (directId && /Vision360\.html/i.test(parsed.pathname)) {
    const formsBase = `${parsed.origin}${parsed.pathname.replace(/\/Vision360\.html.*$/i, "")}`;
    const target = { formsBase, stoneId: directId };
    setCache(rawUrl, target);
    return target;
  }

  // Wrapper page (e.g. f360v.aspx?Id=...)
  const res = await fetch(rawUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Upstream viewer returned ${res.status}`);
  }

  const html = await res.text();

  // Match embedded Vision360.html?d=0001183977...
  const iframeMatch = html.match(
    /(https?:\/\/[^'"\s]+)?(\/Forms)?\/Vision360\.html\?[^'"\s]*\bd=([^&'"\s]+)/i
  );

  if (iframeMatch) {
    const fullPrefix = iframeMatch[1] || parsed.origin;
    const formsPath = iframeMatch[2] || "/Forms";
    const stoneId = iframeMatch[3];
    const target = {
      formsBase: `${fullPrefix}${formsPath}`,
      stoneId,
    };
    setCache(rawUrl, target);
    return target;
  }

  // Fallback: match imaged/<id>/
  const imagedMatch = html.match(/forms\/imaged\/([^/'"\s]+)\//i);
  if (imagedMatch) {
    const target = {
      formsBase: `${parsed.origin}/Forms`,
      stoneId: imagedMatch[1],
    };
    setCache(rawUrl, target);
    return target;
  }

  throw new Error("Could not locate Vision360 stone ID");
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawUrl = searchParams.get("url");
    const chunkParam = searchParams.get("chunk") ?? "0";

    if (!rawUrl) {
      return NextResponse.json(
        { error: "Missing url parameter" },
        { status: 400 }
      );
    }

    const chunkNum = Number(chunkParam);
    if (!Number.isInteger(chunkNum) || chunkNum < 0 || chunkNum > 7) {
      return NextResponse.json(
        { error: "Invalid chunk parameter (0-7)" },
        { status: 400 }
      );
    }

    const { formsBase, stoneId } = await resolveVision360Target(rawUrl);
    const jsonUrl = `${formsBase}/imaged/${encodeURIComponent(stoneId)}/${chunkNum}.json`;

    const res = await fetch(jsonUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Frame chunk ${chunkNum} unavailable (${res.status})` },
        { status: res.status === 404 ? 404 : 502 }
      );
    }

    const data = await res.json();

    if (chunkNum === 0) {
      const profile = data?.visionProfile?.currentProfile;
      const r = Number(profile?.R);
      const g = Number(profile?.G);
      const b = Number(profile?.B);
      const bg =
        Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)
          ? `rgb(${r}, ${g}, ${b})`
          : null;

      return NextResponse.json(
        {
          type: "poster",
          stoneId,
          image: data?.image || null,
          width: Number(data?.width) || 758,
          height: Number(data?.height) || 599,
          bg,
        },
        {
          headers: {
            "Cache-Control": "public, max-age=3600",
          },
        }
      );
    }

    return NextResponse.json(
      {
        type: "chunk",
        chunk: chunkNum,
        frames: Array.isArray(data) ? data : [],
      },
      {
        headers: {
          "Cache-Control": "public, max-age=3600",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to load 360 frames" },
      { status: 502 }
    );
  }
}

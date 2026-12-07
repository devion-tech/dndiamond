"use client";

import Link from "next/link";
import { FiCheck, FiFileText, FiMoreHorizontal } from "react-icons/fi";

/**
 * Loose diamond catalog card displaying studio image, compare toggle,
 * two compact grading spec rows, HKD price, and appointment/dossier actions.
 */
export default function DiamondCard({
  diamond,
  isCompared,
  onToggleCompare,
  onAppoint,
  onViewCertificate,
}) {
  const formattedPrice = `HK$${Number(diamond.priceHKD || 0).toLocaleString("en-US")}`;
  const videoOr360Url =
    diamond.view360Url ||
    diamond.fullLink ||
    "https://view360v.com/f360v.aspx?Id=ymL2BRjL8Wpm0VqIIGSoq/+rethB1yFNqYv5ekZ8GAI=";

  return (
    <article className="group bg-white border border-neutral-200/85 rounded-[6px] hover:border-neutral-400 hover:shadow-[0_12px_32px_-16px_rgba(0,0,0,0.14)] transition-all duration-300 flex flex-col overflow-hidden">
      {/* Top visual area */}
      <div className="relative pt-4 pb-2 px-4 flex flex-col items-center">
        {/* Top-left 360° link badge */}
        {diamond.has360 && (
          <a
            href={videoOr360Url}
            target="_blank"
            rel="noopener noreferrer"
            title="Open 360° Diamond Video"
            className="absolute top-3 left-3 z-10 inline-flex items-center justify-center px-2 py-0.5 rounded-full border border-neutral-300/80 bg-white/95 text-[9px] font-sans font-semibold text-black hover:border-black tracking-tight transition-colors"
          >
            360°
          </a>
        )}

        {/* Top-right subtle Lab-Grown badge */}
        {diamond.origin === "labgrown" && (
          <span className="absolute top-3 right-3 z-10 px-1.5 py-0.5 rounded-[3px] bg-neutral-100 text-[8.5px] font-sans font-semibold uppercase tracking-wider text-black select-none">
            Lab
          </span>
        )}

        {/* Static Diamond studio image */}
        <Link
          href={`/diamonds/${diamond.id}`}
          className="w-36 h-36 sm:w-40 sm:h-40 flex items-center justify-center cursor-pointer focus:outline-none"
          aria-label={`View ${diamond.carat.toFixed(2)} ct ${diamond.shape} diamond`}
        >
          <img
            src={diamond.image}
            alt={`${diamond.carat.toFixed(2)} ct ${diamond.shape} ${diamond.color} ${diamond.clarity} Diamond`}
            className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Sample Image label (fixed height so cards stay aligned) */}
        <div className="h-4 mt-1 flex items-center justify-center">
          {diamond.isSampleImage && (
            <span className="text-[11px] font-sans text-neutral-600 tracking-wide">
              Sample Image
            </span>
          )}
        </div>

        {/* Compare toggle */}
        <button
          type="button"
          onClick={() => onToggleCompare(diamond.id)}
          className={`mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-sans transition-colors cursor-pointer ${
            isCompared
              ? "text-neutral-900 font-semibold"
              : "text-[#B5846B] hover:text-[#8E5F47]"
          }`}
        >
          <span
            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors ${
              isCompared
                ? "border-neutral-900 bg-neutral-900 text-white"
                : "border-[#B5846B] bg-transparent"
            }`}
          >
            {isCompared && <FiCheck className="w-2.5 h-2.5 stroke-[2.5]" />}
          </span>
          <span>Compare</span>
        </button>
      </div>

      {/* Two compact grading spec rows */}
      <div className="px-3.5 pt-2 pb-3 space-y-1.5 text-[10.5px] sm:text-[11px] font-sans">
        <div className="grid grid-cols-5 items-center text-center gap-0.5 font-semibold text-black">
          <span className="truncate">{diamond.shape}</span>
          <span>{diamond.carat.toFixed(2)}</span>
          <span>{diamond.color}</span>
          <span className="truncate">{diamond.clarity}</span>
          <span>{diamond.lab}</span>
        </div>
        <div className="grid grid-cols-5 items-center text-center gap-0.5 text-black">
          <span>{diamond.cut}</span>
          <span>{diamond.polish}</span>
          <span>{diamond.symmetry}</span>
          <span>{diamond.fluorescence}</span>
          <span className="truncate text-[10px]">({diamond.location})</span>
        </div>
      </div>

      {/* Bottom price & action bar */}
      <div className="mt-auto px-3.5 py-2.5 border-t border-neutral-100 flex items-center justify-between gap-2 bg-neutral-50/30">
        <span className="text-[12px] font-sans font-semibold text-black whitespace-nowrap tabular-nums">
          {formattedPrice}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onAppoint(diamond)}
            className="px-2 py-0.5 border border-[#C89D88] text-[#9E6E58] hover:bg-[#9E6E58] hover:text-white rounded-[3px] text-[10.5px] font-sans font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            +Appoint
          </button>

          <button
            type="button"
            onClick={() => onViewCertificate(diamond)}
            className="p-1 text-neutral-700 hover:text-black transition-colors cursor-pointer"
            title={`Certificate ${diamond.certificate}`}
            aria-label={`View certificate ${diamond.certificate}`}
          >
            <FiFileText className="w-3.5 h-3.5" />
          </button>

          <Link
            href={`/diamonds/${diamond.id}`}
            className="p-1 text-neutral-700 hover:text-black transition-colors cursor-pointer"
            title="View full diamond details"
            aria-label={`View full details for ${diamond.id}`}
          >
            <FiMoreHorizontal className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

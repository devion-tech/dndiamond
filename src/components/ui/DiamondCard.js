"use client";

import { useState } from "react";
import Link from "next/link";
import DiamondIframeCrop from "@/components/ui/DiamondIframeCrop";
import { useStore } from "@/context/StoreContext";
import { getAuthHeaders } from "@/common/token";
import toast from "react-hot-toast";
import {
  FiArrowUpRight,
  FiCheck,
  FiFileText,
  FiHeart,
  FiImage,
  FiRotateCw,
} from "react-icons/fi";

/**
 * Loose diamond catalog card displaying live studio photo or cropped 360° iframe,
 * compare toggle, 4Cs + finish spec rows, HKD price, and wishlist/dossier actions.
 */
export default function DiamondCard({
  diamond,
  isCompared,
  onToggleCompare,
  onViewCertificate,
}) {
  const [imgError, setImgError] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const { token, isWishlisted, toggleWishlist, openModal } = useStore();
  const wishlisted = isWishlisted(diamond.id);

  const formattedPrice = `HK$${Number(diamond.priceHKD || 0).toLocaleString("en-US")}`;
  const videoOr360Url = diamond.view360Url || diamond.fullLink || "";
  const showLiveImage = Boolean(diamond.image) && !imgError;
  const isOutOfStock = diamond.inStock === false;

  const handleToggleWishlist = async () => {
    if (isTogglingWishlist || isOutOfStock) return;
    const headers = getAuthHeaders();
    if (
      !token ||
      !headers["Authorization"] ||
      headers["Authorization"].split(" ")[1] === "null"
    ) {
      toast.error("Please log in to add diamonds to your wishlist.");
      openModal();
      return;
    }

    setIsTogglingWishlist(true);
    try {
      const response = await toggleWishlist({ product_id: diamond.id });
      if (response?.payload?.success) {
        toast.success(response.payload.message || "Wishlist updated.");
      } else if (response?.payload?.message) {
        toast.error(response.payload.message);
      }
    } catch (error) {
      toast.error(error?.message || "Failed to update wishlist.");
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  return (
    <article className="group bg-white border border-neutral-200/80 rounded-[10px] hover:border-neutral-400/90 hover:shadow-[0_18px_42px_-18px_rgba(15,15,20,0.16)] transition-all duration-300 flex flex-col overflow-hidden">
      {/* Top visual stage */}
      <div className="relative  pb-0">
        <div className="relative w-full aspect-[435/338] rounded-[8px] overflow-hidden bg-[#F6F5F3] border border-neutral-100 flex items-center justify-center">
          {isOutOfStock && (
            <span className="absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full bg-red-600/95 text-white text-[9.5px] font-sans font-bold uppercase tracking-[0.16em] shadow-xs pointer-events-none">
              Stock Out
            </span>
          )}
          {/* Live Diamond image or cropped 360° iframe */}
          <Link
            href={`/diamonds/${diamond.id}`}
            className={`w-full h-full flex items-center justify-center cursor-pointer focus:outline-none ${isOutOfStock ? "opacity-75" : ""}`}
            aria-label={`View ${diamond.carat.toFixed(2)} ct ${diamond.shape} diamond`}
          >
            {showLiveImage ? (
              <img
                src={diamond.image}
                alt={`${diamond.carat.toFixed(2)} ct ${diamond.shape} ${diamond.color} ${diamond.clarity} Diamond`}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : videoOr360Url ? (
              <DiamondIframeCrop
                src={videoOr360Url}
                title={`${diamond.id} 360° Diamond Preview`}
                interactive={false}
                className="rounded-none"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-neutral-400 gap-1.5">
                <FiImage className="w-6 h-6" />
                <span className="text-[10px] font-sans uppercase tracking-wider">
                  No Image
                </span>
              </div>
            )}
          </Link>
        </div>
      </div>

      {/* Headline + Compare row */}
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2">
        <Link
          href={`/diamonds/${diamond.id}`}
          className="font-serif text-[16px] font-normal text-neutral-950 hover:text-[#9E6E58] transition-colors truncate"
        >
          {diamond.carat.toFixed(2)} ct {diamond.shape}
        </Link>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => !isOutOfStock && onToggleCompare(diamond.id)}
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-sans transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${isCompared
            ? "border-neutral-900 bg-neutral-900 text-white font-semibold"
            : "border-[#D8C1B4] text-[#9E6E58] hover:border-[#9E6E58] hover:bg-[#FAF6F3]"
            }`}
        >
          {isCompared && <FiCheck className="w-2.5 h-2.5 stroke-[2.5]" />}
          <span>Compare</span>
        </button>
      </div>

      {/* Structured 4Cs + Finish Spec Grid */}
      <div className="px-1 md:px-3.5 pb-3 space-y-1.5 font-sans">
        <div className="grid grid-cols-4 items-center text-center gap-1 py-1.5 px-1 rounded-[6px] bg-[#FAF9F7] border border-neutral-100">
          <div>
            <span className="block text-[8.5px] uppercase tracking-wider text-neutral-400">
              Color
            </span>
            <span className="text-[11px] font-semibold text-black">
              {diamond.color}
            </span>
          </div>
          <div>
            <span className="block text-[8.5px] uppercase tracking-wider text-neutral-400">
              Clarity
            </span>
            <span className="text-[11px] font-semibold text-black">
              {diamond.clarity}
            </span>
          </div>
          <div>
            <span className="block text-[8.5px] uppercase tracking-wider text-neutral-400">
              Cut
            </span>
            <span className="text-[11px] font-semibold text-black">
              {diamond.cut}
            </span>
          </div>
          <div>
            <span className="block text-[8.5px] uppercase tracking-wider text-neutral-400">
              Lab
            </span>
            <span className="text-[11px] font-semibold text-black">
              {diamond.lab}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-4 items-center text-center gap-1 text-[10px] text-neutral-600 pt-0.5">
          <span title="Polish">Pol: {diamond.polish}</span>
          <span title="Symmetry">Sym: {diamond.symmetry}</span>
          <span title="Fluorescence">Flr: {diamond.fluorescence}</span>
          <span className="truncate" title="Vault Location">
            {diamond.location}
          </span>
        </div>
      </div>

      {/* Bottom price & action bar */}
      <div className="mt-auto px-3.5 py-2.5 border-t border-neutral-100 flex items-center justify-between gap-2 bg-[#FAF9F7]/70">
        <span className="text-[13.5px] font-sans font-bold text-black whitespace-nowrap tabular-nums">
          {formattedPrice}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isTogglingWishlist || isOutOfStock}
            onClick={handleToggleWishlist}
            title={
              isOutOfStock
                ? "Out of Stock"
                : wishlisted
                ? "Remove from Wishlist"
                : "Add to Wishlist"
            }
            aria-label={
              isOutOfStock
                ? "Out of Stock"
                : wishlisted
                ? "Remove from Wishlist"
                : "Add to Wishlist"
            }
            className={`p-1.5 rounded-[5px] border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${wishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-neutral-200/80 bg-white text-neutral-700 hover:text-rose-600 hover:border-rose-200"
              }`}
          >
            <FiHeart
              className={`w-3.5 h-3.5 ${wishlisted ? "fill-current" : ""}`}
            />
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={() => !isOutOfStock && onViewCertificate(diamond)}
            className="p-1.5 rounded-[5px] border border-neutral-200/80 bg-white text-neutral-700 hover:text-black hover:border-neutral-400 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title={isOutOfStock ? "Out of Stock" : `Certificate ${diamond.certificate}`}
            aria-label={isOutOfStock ? "Out of Stock" : `View certificate ${diamond.certificate}`}
          >
            <FiFileText className="w-3.5 h-3.5" />
          </button>

          {isOutOfStock ? (
            <button
              type="button"
              disabled
              title="Out of Stock"
              aria-label="Out of Stock"
              className="p-1.5 rounded-[5px] bg-neutral-300 text-neutral-500 cursor-not-allowed opacity-60"
            >
              <FiArrowUpRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <Link
              href={`/diamonds/${diamond.id}`}
              className="p-1.5 rounded-[5px] bg-neutral-900 text-white hover:bg-[#9E6E58] transition-colors cursor-pointer"
              title="View full diamond details"
              aria-label={`View full details for ${diamond.id}`}
            >
              <FiArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

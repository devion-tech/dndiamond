"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Layout from "@/components/layout/Layout";
import DiamondCard from "@/components/ui/DiamondCard";
import DiamondIframeCrop from "@/components/ui/DiamondIframeCrop";
import { useStore } from "@/context/StoreContext";
import { getAuthHeaders } from "@/common/token";
import toast from "react-hot-toast";
import {
  fetchDiamondsFromApi,
  fetchSingleDiamondFromApi,
} from "@/utils/diamondApi";
import { FaWhatsapp } from "react-icons/fa";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiExternalLink,
  FiFileText,
  FiHeart,
  FiImage,
  FiMapPin,
  FiPlayCircle,
  FiShield,
} from "react-icons/fi";

const WHATSAPP_NUMBER = "9737939242"; // +852 3693 4141

function buildWhatsAppUrl(diamond) {

  console.log('diamond :>> ', diamond);
  const message = [
    `Hello DN Diamonds, I would like to enquire about this diamond:`,
    `• Stock ID: ${diamond.stockId}`,
    `• Shape & Carat: ${diamond.carat.toFixed(2)} ct ${diamond.shape}`,
    `• Color / Clarity: ${diamond.color} / ${diamond.clarity}`,
    `• Cut / Polish / Sym: ${diamond.cut} / ${diamond.polish} / ${diamond.symmetry}`,
    `• Lab & Report: ${diamond.lab} (${diamond.certificate})`,
    `• Price: HK$${diamond.priceHKD.toLocaleString("en-US")}`,
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export default function DiamondDetailPage() {
  const params = useParams();
  const diamondId = typeof params?.id === "string" ? params.id : "";
  const [diamond, setDiamond] = useState(null);
  const [relatedDiamonds, setRelatedDiamonds] = useState([]);
  const [loading, setLoading] = useState(Boolean(diamondId));
  const [mediaMode, setMediaMode] = useState("image"); // 'image' | '360'
  const [imgError, setImgError] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const { token, isWishlisted, toggleWishlist, openModal } = useStore();

  useEffect(() => {
    if (!diamondId) return;
    let cancelled = false;

    async function loadDetail() {
      try {
        const found = await fetchSingleDiamondFromApi(diamondId);
        if (cancelled) return;
        setImgError(false);
        setDiamond(found);
        if (found.view360Url || found.fullLink) {
          setMediaMode("360");
        } else {
          setMediaMode("image");
        }

        const relatedRes = await fetchDiamondsFromApi({
          page: 1,
          limit: 5,
          filters: { shapes: [found.shape] },
        }).catch(() => ({ diamonds: [] }));

        if (cancelled) return;
        setRelatedDiamonds(
          (relatedRes.diamonds || [])
            .filter((d) => d.id !== found.id)
            .slice(0, 4),
        );
      } catch {
        if (!cancelled) {
          setDiamond(null);
          setRelatedDiamonds([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDetail();
    return () => {
      cancelled = true;
    };
  }, [diamondId]);

  if (loading) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#FAF9F7] py-3 md:pt-24 md:pb-20">
          <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
              <div className="lg:col-span-5 bg-white border border-neutral-200/80 rounded-[8px] aspect-square" />
              <div className="lg:col-span-7 space-y-4">
                <div className="h-8 bg-neutral-200/70 rounded w-2/3" />
                <div className="h-6 bg-neutral-200/70 rounded w-1/3" />
                <div className="h-64 bg-white border border-neutral-200/80 rounded-[8px]" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!diamond) {
    return (
      <Layout>
        <div className="min-h-screen bg-[#FAF9F7] py-3 md:pt-24 md:pb-20">
          <div className="max-w-xl mx-auto bg-white border border-neutral-200/80 rounded-[8px] p-8 text-center space-y-4">
            <h1 className="text-2xl font-serif text-black">
              Diamond Not Found
            </h1>
            <p className="text-xs sm:text-sm font-sans text-black/70">
              The requested loose diamond ({diamondId}) is no longer in our
              active vault list.
            </p>
            <Link
              href="/diamonds"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-neutral-900 text-white rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider hover:bg-neutral-800 transition-colors"
            >
              <FiArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Loose Diamonds</span>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(diamond);
  const formattedPrice = `HK$${diamond.priceHKD.toLocaleString("en-US")}`;
  const videoOr360Url = diamond.view360Url || diamond.fullLink || "";
  const isDirectVideoFile = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(videoOr360Url);
  const show360Viewer = Boolean(videoOr360Url) && mediaMode === "360";
  const wishlisted = isWishlisted(diamond.id);

  const isAuthenticated = () => {
    const headers = getAuthHeaders();
    return Boolean(
      token &&
      headers["Authorization"] &&
      headers["Authorization"].split(" ")[1] !== "null",
    );
  };

  const handleToggleWishlist = async () => {
    if (isTogglingWishlist) return;
    if (!isAuthenticated()) {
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

  const handleWhatsAppEnquiry = () => {
    if (!isAuthenticated()) {
      toast.error("Please log in to send a WhatsApp enquiry.");
      openModal();
      return;
    }
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const specRows = [
    ["Stock ID", diamond.stockId || diamond.id],
    [
      "Origin",
      diamond.origin === "labgrown" ? "Lab-Grown" : "Natural Earth-Mined",
    ],
    ["Shape", diamond.shape],
    ["Carat Weight", `${diamond.carat.toFixed(2)} ct`],
    ["Color Grade", diamond.color],
    ["Clarity Grade", diamond.clarity],
    ["Cut Grade", diamond.cut],
    ["Polish", diamond.polish],
    ["Symmetry", diamond.symmetry],
    ["Fluorescence", diamond.fluorescence],
    ["Grading Lab", diamond.lab],
    ["Certificate No.", diamond.certificate],
    ["Table %", diamond.tablePct],
    ["Depth %", diamond.depthPct],
    ["Measurements", diamond.measurements],
    ["Length / Width Ratio", diamond.ratio],
  ];
  3.

  return (
    <Layout>
      <div className="min-h-screen bg-[#FAF9F7] py-3 md:pt-24 md:pb-20">
        <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
          {/* Breadcrumb & Back */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-neutral-200/70">
            <nav className="flex items-center gap-2 text-[11px] font-sans text-black/70">
              <Link href="/" className="hover:text-black transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link
                href="/diamonds"
                className="hover:text-black transition-colors"
              >
                Loose Diamonds
              </Link>
              <span>/</span>
              <span className="font-semibold text-black">{diamond.stockId}</span>
            </nav>

            <Link
              href="/diamonds"
              className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-wider text-black hover:text-[#9E6E58] transition-colors"
            >
              <FiArrowLeft className="w-3.5 h-3.5" />
              <span>All Diamonds</span>
            </Link>
          </div>

          {/* Main 2-Column Diamond Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-7 items-start">
            {/* Left Visual Panel (Sticky on Desktop) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="relative bg-white border border-neutral-200/85 rounded-[12px] overflow-hidden flex flex-col items-center justify-center p-3 sm:p-4 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.14)]">
                {!show360Viewer && diamond.has360 && (
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center justify-center px-2 py-0.5 rounded-full border border-neutral-300 bg-white/95 text-[10px] font-sans font-semibold text-black">
                    360° View
                  </span>
                )}
                {!show360Viewer && (
                  <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-[4px] bg-neutral-100/95 text-[10px] font-sans font-semibold uppercase tracking-wider text-black">
                    {diamond.origin === "labgrown" ? "Lab-Grown" : "Natural"}
                  </span>
                )}

                {show360Viewer ? (
                  isDirectVideoFile ? (
                    <video
                      src={videoOr360Url}
                      autoPlay
                      loop
                      muted
                      playsInline
                      controls
                      className="w-full max-w-[435px] h-[342px] object-contain rounded-[6px] bg-white"
                    />
                  ) : (
                    <DiamondIframeCrop
                      src={videoOr360Url}
                      title={`${diamond.id} 360° Diamond Video`}
                      interactive={true}
                    />
                  )
                ) : (
                  <div className="p-6 sm:p-8 flex flex-col items-center justify-center w-full aspect-square">
                    {diamond.image && !imgError ? (
                      <img
                        src={diamond.image}
                        alt={`${diamond.carat.toFixed(2)} ct ${diamond.shape} Diamond`}
                        onError={() => setImgError(true)}
                        className="max-h-72 max-w-72 w-full object-contain rounded-[6px]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-50 border border-neutral-100 rounded-[6px] text-neutral-400 gap-2">
                        <FiImage className="w-8 h-8" />
                        <span className="text-xs font-sans uppercase tracking-wider">
                          No Image Available
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* 360° Video Bar */}
              {videoOr360Url && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-neutral-200/80 rounded-[6px] p-2">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-neutral-900 text-white text-[11px] font-sans font-semibold">
                      <FiPlayCircle className="w-3.5 h-3.5" />
                      <span>360° Video</span>
                    </span>
                  </div>

                  <a
                    href={videoOr360Url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-sans font-semibold text-[#9E6E58] hover:text-black transition-colors"
                  >
                    <span>Open Fullscreen</span>
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="bg-white border border-neutral-200/80 rounded-[6px] p-3 text-center">
                  <FiShield className="w-4 h-4 text-[#9E6E58] mx-auto mb-1" />
                  <p className="text-[10px] font-sans font-semibold text-black uppercase tracking-wider">
                    {diamond.lab} Certified
                  </p>
                </div>
                <div className="bg-white border border-neutral-200/80 rounded-[6px] p-3 text-center">
                  <FiCheckCircle className="w-4 h-4 text-[#9E6E58] mx-auto mb-1" />
                  <p className="text-[10px] font-sans font-semibold text-black uppercase tracking-wider">
                    Conflict-Free
                  </p>
                </div>
                <div className="bg-white border border-neutral-200/80 rounded-[6px] p-3 text-center">
                  <FiMapPin className="w-4 h-4 text-[#9E6E58] mx-auto mb-1" />
                  <p className="text-[10px] font-sans font-semibold text-black uppercase tracking-wider">
                    {diamond.location === "HK" ? "HK Vault" : "Global Vault"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right Detail & Enquiry Panel */}
            <div className="lg:col-span-7 bg-white border border-neutral-200/85 rounded-[12px] p-6 sm:p-8 space-y-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.12)]">
              <div className="space-y-2.5 border-b border-neutral-100 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-5 h-px bg-[#9E6E58]" />
                    <p className="text-[10.5px] font-sans font-semibold uppercase tracking-[0.22em] text-[#9E6E58]">
                      {diamond.lab} Report #{diamond.certificate}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {diamond.inStock === false && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-sans font-bold uppercase tracking-[0.16em]">
                        Stock Out
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-[10px] font-sans font-semibold text-black">
                      <FiFileText className="w-3 h-3" />
                      Stock {diamond.stockId || diamond.id}
                    </span>
                  </div>
                </div>

                <h1 className="text-2xl sm:text-4xl font-serif font-light text-black tracking-tight">
                  {diamond.carat.toFixed(2)} ct {diamond.shape} Diamond
                </h1>

                <div className="flex flex-wrap items-baseline gap-3 pt-1">
                  <span className="text-2xl sm:text-3xl font-sans font-bold text-black tabular-nums">
                    {formattedPrice}
                  </span>
                  <span className="text-xs font-sans text-black/70">
                    ({diamond.location === "HK"
                      ? "Available in Hong Kong Central Atelier"
                      : "Ships from Overseas Partner Vault"})
                  </span>
                </div>

                {/* Quick 4C Highlight Strip */}
                <div className="grid grid-cols-4 gap-2.5 pt-3">
                  {[
                    ["Carat", `${diamond.carat.toFixed(2)} ct`],
                    ["Color", diamond.color],
                    ["Clarity", diamond.clarity],
                    ["Cut", diamond.cut],
                  ].map(([label, val]) => (
                    <div
                      key={label}
                      className="rounded-[8px] bg-[#FAF9F7] border border-neutral-200/70 px-3 py-2.5 text-center"
                    >
                      <span className="block text-[9.5px] font-sans uppercase tracking-[0.18em] text-[#9E6E58] font-semibold">
                        {label}
                      </span>
                      <span className="block text-sm sm:text-base font-sans font-bold text-black mt-0.5 tabular-nums">
                        {val}
                      </span>
                    </div>
                  ))}
                </div>

                {diamond.notes && (
                  <p className="text-xs sm:text-sm font-sans text-black/80 leading-relaxed pt-2">
                    {diamond.notes}
                  </p>
                )}
              </div>

              {/* Primary WhatsApp & Wishlist Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={diamond.inStock === false}
                  onClick={() => diamond.inStock !== false && handleWhatsAppEnquiry()}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[6px] bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-sans font-bold uppercase tracking-[0.14em] transition-colors shadow-xs cursor-pointer disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed"
                >
                  <FaWhatsapp className="w-4 h-4 shrink-0" />
                  <span>
                    {diamond.inStock === false ? "Stock Out" : "Enquiry on WhatsApp"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isTogglingWishlist || diamond.inStock === false}
                  onClick={() => diamond.inStock !== false && handleToggleWishlist()}
                  className={`w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[6px] border text-xs font-sans font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${wishlisted
                    ? "border-rose-300 bg-rose-50 text-rose-600 hover:bg-rose-100"
                    : "border-neutral-900 bg-white text-neutral-900 hover:bg-neutral-900 hover:text-white"
                    }`}
                >
                  <FiHeart
                    className={`w-4 h-4 shrink-0 ${wishlisted ? "fill-current" : ""}`}
                  />
                  <span>{wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</span>
                </button>
              </div>

              {/* Complete Grading & Proportions Table */}
              <div className="space-y-3">
                <h2 className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-black">
                  Diamond Grading & Proportions
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 border border-neutral-200/80 rounded-[6px] overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/80">
                  <div className="divide-y divide-neutral-100">
                    {specRows.slice(0, 8).map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs font-sans"
                      >
                        <span className="text-black/65">{label}</span>
                        <span className="font-semibold text-black">{value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="divide-y divide-neutral-100">
                    {specRows.slice(8).map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs font-sans"
                      >
                        <span className="text-black/65">{label}</span>
                        <span className="font-semibold text-black">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Diamonds */}
          {relatedDiamonds.length > 0 && (
            <section className="pt-14">
              <div className="flex items-center justify-between pb-5">
                <h2 className="text-xl sm:text-2xl font-serif font-light text-black">
                  Similar Certified Diamonds
                </h2>
                <Link
                  href="/diamonds"
                  className="text-[11px] font-sans font-semibold uppercase tracking-wider text-black hover:text-[#9E6E58]"
                >
                  View All →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {relatedDiamonds.map((item) => (
                  <DiamondCard
                    key={item.id}
                    diamond={item}
                    isCompared={false}
                    onToggleCompare={() => { }}
                    onViewCertificate={() => { }}
                    onViewDetails={() => { }}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </Layout>
  );
}

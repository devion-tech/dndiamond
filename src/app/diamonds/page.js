"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { submitInquiry } from "@/redux/inquirySlice";
import { useStore } from "@/context/StoreContext";
import { getAuthHeaders } from "@/common/token";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import DiamondCard from "@/components/ui/DiamondCard";
import DiamondIframeCrop from "@/components/ui/DiamondIframeCrop";
import {
  BUDGET_PRESETS,
  CARAT_PRESETS,
  CLARITY_GRADES,
  COLOR_GRADES,
  CUT_GRADES,
  DIAMOND_SHAPES,
  FLUORESCENCE_GRADES,
  LAB_OPTIONS,
  LOCATION_OPTIONS,
  POLISH_GRADES,
  SYMMETRY_GRADES,
} from "@/data/diamondsCatalog";
import { fetchDiamondsFromApi } from "@/utils/diamondApi";
import {
  FiChevronDown,
  FiChevronUp,
  FiFileText,
  FiRotateCcw,
  FiSearch,
  FiSliders,
  FiX,
} from "react-icons/fi";
import { HiOutlineArrowsUpDown, HiOutlineSparkles } from "react-icons/hi2";
import { FaWhatsapp } from "react-icons/fa";

const INITIAL_FILTERS = {
  origin: "all", // 'all' | 'natural' | 'labgrown'
  shapes: [],
  priceMin: "",
  priceMax: "",
  caratMin: "",
  caratMax: "",
  colors: [],
  clarities: [],
  cuts: [],
  polishes: [],
  symmetries: [],
  fluorescences: [],
  labs: [],
  location: "All",
};

function FilterSection({ title, defaultOpen = true, badgeCount = 0, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-neutral-100 py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-left cursor-pointer group"
      >
        <span className="text-[10.5px] font-sans font-bold uppercase tracking-[0.2em] text-black group-hover:text-black flex items-center gap-2">
          {title}
          {badgeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-neutral-900 text-white text-[9px] font-semibold">
              {badgeCount}
            </span>
          )}
        </span>
        {open ? (
          <FiChevronUp className="w-3.5 h-3.5 text-neutral-400" />
        ) : (
          <FiChevronDown className="w-3.5 h-3.5 text-neutral-400" />
        )}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function DiamondsCatalogContent() {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const { submitting } = useSelector((state) => state.inquiry);
  const { token, openModal } = useStore();

  const [catalogDiamonds, setCatalogDiamonds] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 24,
    total_pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [filters, setFilters] = useState(() => {
    const shapeParam = searchParams.get("shape");
    const originParam = searchParams.get("origin");
    const next = { ...INITIAL_FILTERS };
    if (shapeParam) {
      const upper = shapeParam.toUpperCase();
      if (DIAMOND_SHAPES.some((s) => s.id === upper)) {
        next.shapes = [upper];
      }
    }
    if (originParam === "natural" || originParam === "labgrown") {
      next.origin = originParam;
    }
    return next;
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("price-asc");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState({
    filters,
    search: "",
    sortBy: "price-asc",
  });

  useEffect(() => {
    const originParam = searchParams.get("origin");
    const shapeParam = searchParams.get("shape");
    Promise.resolve().then(() => {
      setFilters((prev) => {
        const nextOrigin =
          originParam === "natural" || originParam === "labgrown"
            ? originParam
            : originParam === null && !shapeParam
              ? "all"
              : prev.origin;
        const upperShape = shapeParam ? shapeParam.toUpperCase() : null;
        const nextShapes =
          upperShape && DIAMOND_SHAPES.some((s) => s.id === upperShape)
            ? [upperShape]
            : prev.shapes;
        if (nextOrigin === prev.origin && nextShapes === prev.shapes) {
          return prev;
        }
        return { ...prev, origin: nextOrigin, shapes: nextShapes };
      });
    });
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery({ filters, search: searchQuery, sortBy });
    }, 320);
    return () => clearTimeout(timer);
  }, [filters, searchQuery, sortBy]);

  const loadDiamondsPage = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setApiError(null);

      try {
        const result = await fetchDiamondsFromApi({
          page: pageNum,
          limit: 24,
          filters: debouncedQuery.filters,
          search: debouncedQuery.search,
          sortBy: debouncedQuery.sortBy,
        });

        setCatalogDiamonds((prev) => {
          if (!append) return result.diamonds;
          const seen = new Set(prev.map((d) => d.id));
          const merged = [...prev];
          result.diamonds.forEach((d) => {
            if (!seen.has(d.id)) {
              seen.add(d.id);
              merged.push(d);
            }
          });
          return merged;
        });
        setPagination(result.pagination);
      } catch (err) {
        setApiError(err?.message || "Unable to load diamonds");
        if (!append) {
          setCatalogDiamonds([]);
          setPagination({ total: 0, page: 1, limit: 24, total_pages: 0 });
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedQuery],
  );

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      await Promise.resolve();
      if (!cancelled) {
        await loadDiamondsPage(1, false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [loadDiamondsPage]);

  // Compare state (up to 4 diamonds)
  const [compareIds, setCompareIds] = useState([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Detail / Certificate / Appointment modals
  const [detailDiamond, setDetailDiamond] = useState(null);
  const [appointDiamond, setAppointDiamond] = useState(null);
  const [customInquiryOpen, setCustomInquiryOpen] = useState(false);
  const [inquiryNotes, setInquiryNotes] = useState("");
  const [inquiryEmail, setInquiryEmail] = useState("");
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");

  const toggleArrayFilter = (key, value) => {
    setFilters((prev) => {
      const exists = prev[key].includes(value);
      return {
        ...prev,
        [key]: exists
          ? prev[key].filter((item) => item !== value)
          : [...prev[key], value],
      };
    });
  };

  const resetAllFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSearchQuery("");
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.origin !== "all") count += 1;
    count += filters.shapes.length;
    if (filters.priceMin !== "" || filters.priceMax !== "") count += 1;
    if (filters.caratMin !== "" || filters.caratMax !== "") count += 1;
    count += filters.colors.length;
    count += filters.clarities.length;
    count += filters.cuts.length;
    count += filters.polishes.length;
    count += filters.symmetries.length;
    count += filters.fluorescences.length;
    count += filters.labs.length;
    if (filters.location !== "All") count += 1;
    return count;
  }, [filters]);

  const displayedDiamonds = catalogDiamonds;
  const totalDiamonds = pagination.total ?? catalogDiamonds.length;
  const hasMoreDiamonds =
    catalogDiamonds.length < totalDiamonds ||
    (pagination.page || 1) < (pagination.total_pages || 0);

  const comparedDiamonds = useMemo(
    () => catalogDiamonds.filter((d) => compareIds.includes(d.id)),
    [catalogDiamonds, compareIds],
  );

  const handleToggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        toast.error("You can compare up to 4 diamonds at once.");
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    const headers = getAuthHeaders();
    if (
      !token ||
      !headers["Authorization"] ||
      headers["Authorization"].split(" ")[1] === "null"
    ) {
      toast.error("Please log in to send an enquiry.");
      openModal();
      return;
    }
    const target = appointDiamond;

    const payload = target
      ? {
        category: target.origin === "labgrown" ? "labgrown" : "natural",
        shape: target.shape,
        clarity: [target.clarity],
        color: [target.color],
        cut: target.cut,
        polish: target.polish,
        symmetry: target.symmetry,
        fluorescence: target.fluorescence,
        lab: [target.lab],
        price: [target.priceHKD, target.priceHKD],
        carat: [target.carat, target.carat],
        notes: `Appointment request for ${target.id} (${target.certificate}) — ${target.carat.toFixed(2)}ct ${target.shape} ${target.color} ${target.clarity} (${target.lab}, HK$${target.priceHKD.toLocaleString("en-US")}).${inquiryName ? ` Client: ${inquiryName}.` : ""
          }${inquiryEmail ? ` Email: ${inquiryEmail}.` : ""}${inquiryPhone ? ` Phone: ${inquiryPhone}.` : ""
          }${inquiryNotes ? ` Notes: ${inquiryNotes}` : ""}`,
      }
      : {
        category: filters.origin === "all" ? "natural" : filters.origin,
        shape: filters.shapes[0] || "ROUND",
        clarity: filters.clarities,
        color: filters.colors,
        cut: filters.cuts[0] || "EX",
        polish: filters.polishes[0] || "EX",
        symmetry: filters.symmetries[0] || "EX",
        fluorescence: filters.fluorescences[0] || "NON",
        lab: filters.labs,
        price: [
          Number(filters.priceMin || 1000),
          Number(filters.priceMax || 50000),
        ],
        carat: [
          Number(filters.caratMin || 0.3),
          Number(filters.caratMax || 2.0),
        ],
        notes: `Custom diamond sourcing inquiry.${inquiryName ? ` Client: ${inquiryName}.` : ""
          }${inquiryEmail ? ` Email: ${inquiryEmail}.` : ""}${inquiryPhone ? ` Phone: ${inquiryPhone}.` : ""
          }${inquiryNotes ? ` Notes: ${inquiryNotes}` : ""}`,
      };

    const resultAction = await dispatch(submitInquiry(payload));
    if (submitInquiry.fulfilled.match(resultAction)) {
      toast.success(
        target
          ? `Appointment request sent for ${target.id}!`
          : "Custom sourcing inquiry submitted!",
      );
      setAppointDiamond(null);
      setCustomInquiryOpen(false);
      setInquiryNotes("");
    } else {
      toast.error(resultAction.payload || "Failed to submit inquiry");
    }
  };

  const renderFilterPanelContent = () => (
    <div className="divide-y divide-neutral-100">
      {/* Origin */}
      <FilterSection
        title="Diamond Origin"
        badgeCount={filters.origin !== "all" ? 1 : 0}
      >
        <div className="grid grid-cols-3 gap-1.5 bg-neutral-100/80 p-1 rounded-[6px]">
          {[
            { id: "all", label: "All" },
            { id: "natural", label: "Natural" },
            { id: "labgrown", label: "Lab-Grown" },
          ].map((opt) => {
            const active = filters.origin === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilters((p) => ({ ...p, origin: opt.id }))}
                className={`py-1.5 px-2 rounded-[4px] text-[10px] font-sans font-semibold uppercase tracking-wider transition-all cursor-pointer ${active
                  ? "bg-white text-black shadow-2xs"
                  : "text-black/70 hover:text-black"
                  }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Shape */}
      <FilterSection title="Shape" badgeCount={filters.shapes.length}>
        <div className="grid grid-cols-2 gap-1.5">
          {DIAMOND_SHAPES.map((shape) => {
            const active = filters.shapes.includes(shape.id);
            return (
              <button
                key={shape.id}
                type="button"
                onClick={() => toggleArrayFilter("shapes", shape.id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-[5px] border text-left transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200/80 bg-white text-black hover:border-neutral-400"
                  }`}
              >
                <img
                  src={shape.image}
                  alt={shape.label}
                  className={`w-4 h-4 object-contain shrink-0 ${active ? "invert brightness-200" : "opacity-75"
                    }`}
                />
                <span className="text-[10.5px] font-sans font-medium tracking-wide truncate">
                  {shape.label}
                </span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Price (HK$) */}
      <FilterSection
        title="Price (HK$)"
        badgeCount={filters.priceMin !== "" || filters.priceMax !== "" ? 1 : 0}
      >
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {BUDGET_PRESETS.map((preset) => {
            const active =
              String(filters.priceMin) === String(preset.min) &&
              String(filters.priceMax) === String(preset.max);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setFilters((p) => ({
                    ...p,
                    priceMin: active ? "" : String(preset.min),
                    priceMax: active ? "" : String(preset.max),
                  }))
                }
                className={`px-2 py-1.5 rounded-[4px] border text-[10px] font-sans font-medium transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={filters.priceMin}
            onChange={(e) =>
              setFilters((p) => ({ ...p, priceMin: e.target.value }))
            }
            placeholder="Min HK$"
            className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-[4px] text-[11px] font-sans text-black placeholder:text-neutral-500 focus:outline-none focus:border-neutral-900"
          />
          <span className="text-neutral-300 text-xs">–</span>
          <input
            type="number"
            min="0"
            value={filters.priceMax}
            onChange={(e) =>
              setFilters((p) => ({ ...p, priceMax: e.target.value }))
            }
            placeholder="Max HK$"
            className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-[4px] text-[11px] font-sans text-black placeholder:text-neutral-500 focus:outline-none focus:border-neutral-900"
          />
        </div>
      </FilterSection>

      {/* Carat */}
      <FilterSection
        title="Carat Weight"
        badgeCount={filters.caratMin !== "" || filters.caratMax !== "" ? 1 : 0}
      >
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {CARAT_PRESETS.map((preset) => {
            const active =
              String(filters.caratMin) === String(preset.min) &&
              String(filters.caratMax) === String(preset.max);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setFilters((p) => ({
                    ...p,
                    caratMin: active ? "" : String(preset.min),
                    caratMax: active ? "" : String(preset.max),
                  }))
                }
                className={`px-2 py-1.5 rounded-[4px] border text-[10px] font-sans font-medium transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            step="0.01"
            min="0"
            value={filters.caratMin}
            onChange={(e) =>
              setFilters((p) => ({ ...p, caratMin: e.target.value }))
            }
            placeholder="Min ct"
            className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-[4px] text-[11px] font-sans text-black placeholder:text-neutral-500 focus:outline-none focus:border-neutral-900"
          />
          <span className="text-neutral-300 text-xs">–</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={filters.caratMax}
            onChange={(e) =>
              setFilters((p) => ({ ...p, caratMax: e.target.value }))
            }
            placeholder="Max ct"
            className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-[4px] text-[11px] font-sans text-black placeholder:text-neutral-500 focus:outline-none focus:border-neutral-900"
          />
        </div>
      </FilterSection>

      {/* Color */}
      <FilterSection title="Color" badgeCount={filters.colors.length}>
        <div className="grid grid-cols-5 gap-1.5">
          {COLOR_GRADES.map((c) => {
            const active = filters.colors.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleArrayFilter("colors", c)}
                className={`py-1.5 border rounded-[4px] text-[10.5px] font-sans font-semibold transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Clarity */}
      <FilterSection title="Clarity" badgeCount={filters.clarities.length}>
        <div className="grid grid-cols-4 gap-1.5">
          {CLARITY_GRADES.map((c) => {
            const active = filters.clarities.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleArrayFilter("clarities", c)}
                className={`py-1.5 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Cut */}
      <FilterSection
        title="Cut"
        defaultOpen={false}
        badgeCount={filters.cuts.length}
      >
        <div className="flex flex-wrap gap-1.5">
          {CUT_GRADES.map((c) => {
            const active = filters.cuts.includes(c);
            return (
              <button
                key={c}
                type="button"
                onClick={() => toggleArrayFilter("cuts", c)}
                className={`px-2.5 py-1 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Polish & Symmetry */}
      <FilterSection
        title="Polish & Symmetry"
        defaultOpen={false}
        badgeCount={filters.polishes.length + filters.symmetries.length}
      >
        <div className="space-y-2.5">
          <div>
            <p className="text-[9.5px] font-sans uppercase tracking-wider text-black/70 font-semibold mb-1.5">
              Polish
            </p>
            <div className="flex flex-wrap gap-1.5">
              {POLISH_GRADES.map((p) => {
                const active = filters.polishes.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => toggleArrayFilter("polishes", p)}
                    className={`px-2.5 py-1 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
                      }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-[9.5px] font-sans uppercase tracking-wider text-black/70 font-semibold mb-1.5">
              Symmetry
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SYMMETRY_GRADES.map((s) => {
                const active = filters.symmetries.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleArrayFilter("symmetries", s)}
                    className={`px-2.5 py-1 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
                      }`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FilterSection>

      {/* Fluorescence */}
      <FilterSection
        title="Fluorescence"
        defaultOpen={false}
        badgeCount={filters.fluorescences.length}
      >
        <div className="grid grid-cols-4 gap-1.5">
          {FLUORESCENCE_GRADES.map((f) => {
            const active = filters.fluorescences.includes(f);
            return (
              <button
                key={f}
                type="button"
                onClick={() => toggleArrayFilter("fluorescences", f)}
                className={`py-1.5 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                  ? "border-neutral-900 bg-neutral-900 text-white"
                  : "border-neutral-200 text-black hover:border-neutral-400"
                  }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Lab & Location */}
      <FilterSection
        title="Lab & Location"
        defaultOpen={true}
        badgeCount={
          filters.labs.length + (filters.location !== "All" ? 1 : 0)
        }
      >
        <div className="space-y-3">
          <div>
            <p className="text-[9.5px] font-sans uppercase tracking-wider text-black/70 font-semibold mb-1.5">
              Report Lab
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {LAB_OPTIONS.map((lab) => {
                const active = filters.labs.includes(lab);
                return (
                  <button
                    key={lab}
                    type="button"
                    onClick={() => toggleArrayFilter("labs", lab)}
                    className={`py-1.5 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
                      }`}
                  >
                    {lab}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-[9.5px] font-sans uppercase tracking-wider text-black/70 font-semibold mb-1.5">
              Availability
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {LOCATION_OPTIONS.map((loc) => {
                const active = filters.location === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setFilters((p) => ({ ...p, location: loc }))}
                    className={`py-1.5 border rounded-[4px] text-[10px] font-sans font-semibold transition-all cursor-pointer ${active
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 text-neutral-700 hover:border-neutral-400"
                      }`}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </FilterSection>
    </div>
  );

  return (
    <Layout>
      <div className="min-h-screen bg-[#FAF9F7] pb-20">
        <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 pt-8 relative">
          <div className="text-center space-y-2 mb-7">
            <p className="text-[10px] font-sans uppercase tracking-[0.28em] text-[#9E6E58] font-semibold">
              Hong Kong Atelier • GIA &amp; IGI Certified
            </p>
            <h1 className="text-2xl sm:text-3xl font-serif font-light text-neutral-900 tracking-wide">
              The Diamond Collection
            </h1>
          </div>
          {/* Main Sidebar + Diamond Grid */}
          <section>
            <div className="flex flex-col lg:flex-row items-start gap-6">
              <aside className="hidden lg:block w-[280px] xl:w-[320px] shrink-0 bg-white border border-neutral-200/80 rounded-[10px] p-4 shadow-[0_10px_32px_-22px_rgba(0,0,0,0.12)] sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <FiSliders className="w-3.5 h-3.5 text-black" />
                    <h2 className="text-[11px] font-sans font-bold uppercase tracking-[0.2em] text-black">
                      Filters
                    </h2>
                  </div>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1 text-[10px] font-sans font-semibold text-[#9E6E58] hover:text-neutral-900 cursor-pointer"
                    >
                      <FiRotateCcw className="w-3 h-3" />
                      Reset ({activeFilterCount})
                    </button>
                  )}
                </div>
                {renderFilterPanelContent()}
              </aside>
              <div className="flex-1 min-w-0 w-full space-y-4">
                {/* Top Toolbar: Mobile Filter Trigger + Search + Sort */}
                <div className="bg-white border border-neutral-200/80 rounded-[10px] p-3.5 shadow-[0_8px_28px_-20px_rgba(0,0,0,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 flex-1">
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(true)}
                      className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-800 hover:border-neutral-900 cursor-pointer shrink-0"
                    >
                      <FiSliders className="w-3.5 h-3.5" />
                      <span>Filters</span>
                      {activeFilterCount > 0 && (
                        <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-neutral-900 text-white text-[9px]">
                          {activeFilterCount}
                        </span>
                      )}
                    </button>

                    <div className="relative flex-1 max-w-md">
                      <FiSearch className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}  
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search certificate ID, shape, color, lab..."
                        className="w-full pl-8 pr-8 py-1.5 border border-neutral-200 rounded-[5px] text-xs font-sans text-black placeholder:text-neutral-500 focus:outline-none focus:border-neutral-900"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery("")}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                        >
                          <FiX className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span className="text-[11px] font-sans text-black/75 whitespace-nowrap">
                      {loading ? (
                        "Loading diamonds…"
                      ) : (
                        <>
                          <strong className="text-black font-semibold">
                            {displayedDiamonds.length}
                          </strong>{" "}
                          of {totalDiamonds} diamonds
                        </>
                      )}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <HiOutlineArrowsUpDown className="w-3.5 h-3.5 text-black/70" />
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="border border-neutral-200 rounded-[5px] px-2.5 py-1.5 text-[11px] font-sans text-black bg-white focus:outline-none focus:border-neutral-900 cursor-pointer"
                      >
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="carat-asc">Carat: Low to High</option>
                        <option value="carat-desc">Carat: High to Low</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Active Filter Chips */}
                {activeFilterCount > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {filters.origin !== "all" && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((p) => ({ ...p, origin: "all" }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>
                          Origin:{" "}
                          {filters.origin === "labgrown"
                            ? "Lab-Grown"
                            : "Natural"}
                        </span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    )}

                    {filters.shapes.map((s) => (
                      <button
                        key={`chip-shape-${s}`}
                        type="button"
                        onClick={() => toggleArrayFilter("shapes", s)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>Shape: {s}</span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    ))}

                    {(filters.priceMin !== "" || filters.priceMax !== "") && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((p) => ({
                            ...p,
                            priceMin: "",
                            priceMax: "",
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>
                          HK${filters.priceMin || "0"} –{" "}
                          {filters.priceMax ? `HK$${filters.priceMax}` : "Any"}
                        </span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    )}

                    {(filters.caratMin !== "" || filters.caratMax !== "") && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((p) => ({
                            ...p,
                            caratMin: "",
                            caratMax: "",
                          }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>
                          Carat: {filters.caratMin || "0"} –{" "}
                          {filters.caratMax || "Any"} ct
                        </span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    )}

                    {filters.colors.map((c) => (
                      <button
                        key={`chip-color-${c}`}
                        type="button"
                        onClick={() => toggleArrayFilter("colors", c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>Color: {c}</span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    ))}

                    {filters.clarities.map((c) => (
                      <button
                        key={`chip-clarity-${c}`}
                        type="button"
                        onClick={() => toggleArrayFilter("clarities", c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>Clarity: {c}</span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    ))}

                    {filters.labs.map((l) => (
                      <button
                        key={`chip-lab-${l}`}
                        type="button"
                        onClick={() => toggleArrayFilter("labs", l)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>Lab: {l}</span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    ))}

                    {filters.location !== "All" && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters((p) => ({ ...p, location: "All" }))
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-neutral-200 text-[10.5px] font-sans text-neutral-700 hover:border-neutral-900 cursor-pointer"
                      >
                        <span>Location: {filters.location}</span>
                        <FiX className="w-3 h-3 text-neutral-400" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="px-2 py-1 text-[10.5px] font-sans font-semibold text-[#9E6E58] hover:text-neutral-900 underline underline-offset-2 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                )}

                {/* Diamond Cards Grid */}
                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-5">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={`skeleton-${idx}`}
                        className="bg-white border border-neutral-200/80 rounded-[6px] p-4 animate-pulse space-y-4"
                      >
                        <div className="w-36 h-36 mx-auto rounded-full bg-neutral-100" />
                        <div className="space-y-2">
                          <div className="h-3 bg-neutral-100 rounded w-3/4 mx-auto" />
                          <div className="h-3 bg-neutral-100 rounded w-1/2 mx-auto" />
                        </div>
                        <div className="h-8 bg-neutral-100 rounded w-full" />
                      </div>
                    ))}
                  </div>
                ) : apiError ? (
                  <div className="bg-white border border-red-200 rounded-[6px] py-14 px-6 text-center space-y-3">
                    <p className="text-base font-serif text-neutral-900">
                      Unable to load diamonds right now
                    </p>
                    <p className="text-xs font-sans text-neutral-500 max-w-md mx-auto">
                      {apiError}
                    </p>
                    <button
                      type="button"
                      onClick={() => loadDiamondsPage(1, false)}
                      className="px-5 py-2 bg-neutral-900 text-white rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider hover:bg-neutral-800 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                ) : displayedDiamonds.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5">
                      {displayedDiamonds.map((diamond) => (
                        <DiamondCard
                          key={diamond.id}
                          diamond={diamond}
                          isCompared={compareIds.includes(diamond.id)}
                          onToggleCompare={handleToggleCompare}
                          onViewCertificate={(d) => setDetailDiamond(d)}
                          onViewDetails={(d) => setDetailDiamond(d)}
                        />
                      ))}
                    </div>
                    {hasMoreDiamonds && (
                      <div className="flex justify-center pt-4">
                        <button
                          type="button"
                          disabled={loadingMore}
                          onClick={() =>
                            loadDiamondsPage((pagination.page || 1) + 1, true)
                          }
                          className="px-6 py-2.5 bg-white border border-neutral-300 hover:border-black rounded-[5px] text-xs font-sans font-semibold uppercase tracking-wider text-black transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {loadingMore
                            ? "Loading..."
                            : `Load More Diamonds (${Math.max(0, totalDiamonds - displayedDiamonds.length)} remaining)`}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="bg-white border border-neutral-200/80 rounded-[6px] py-16 px-6 text-center space-y-3">
                    <p className="text-lg font-serif text-neutral-900">
                      No matching diamonds found in current vault selection
                    </p>
                    <p className="text-xs font-sans text-neutral-500 max-w-md mx-auto">
                      Try relaxing your carat, color, or clarity filters — or send
                      us a custom sourcing request and our Hong Kong gemologists
                      will source your exact stone within 24 hours.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="px-4 py-2 border border-neutral-300 rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-800 hover:border-neutral-900 cursor-pointer"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Sticky Compare Bar */}
          {comparedDiamonds.length > 0 && (
            <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl bg-neutral-950 text-white rounded-[8px] shadow-2xl border border-white/10 px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 overflow-x-auto">
                <span className="text-[10.5px] font-sans uppercase tracking-wider text-[#D8C7A8] font-semibold whitespace-nowrap">
                  Compare ({comparedDiamonds.length}/4)
                </span>
                <div className="flex items-center gap-1.5">.
                  {comparedDiamonds.map((d) => (
                    <div
                      key={d.id}
                      className="inline-flex items-center gap-1.5 bg-white/10 rounded-[4px] pl-1.5 pr-1 py-1 text-[10px] font-sans whitespace-nowrap"
                    >
                      {d.image ? (
                        <img
                          src={d.image}
                          alt={d.shape}
                          className="w-4 h-4 object-contain"
                        />
                      ) : (
                        <span className="px-1 py-0.5 rounded bg-white/15 text-[8.5px] font-semibold">
                          360°
                        </span>
                      )}
                      <span>
                        {d.carat.toFixed(2)}ct {d.color}/{d.clarity}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(d.id)}
                        className="text-neutral-300 hover:text-white cursor-pointer"
                      >
                        <FiX className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-[10.5px] font-sans text-neutral-400 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(true)}
                  className="px-3.5 py-1.5 rounded-[5px] bg-white text-neutral-950 text-[10.5px] font-sans font-semibold uppercase tracking-wider hover:bg-[#D8C7A8] transition-colors cursor-pointer"
                >
                  Compare Now
                </button>
              </div>
            </div>
          )}

          {/* Mobile Filter Drawer */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
                onClick={() => setMobileFiltersOpen(false)}
              />
              <div className="relative z-10 w-[86%] max-w-sm bg-white h-full overflow-y-auto p-5 shadow-2xl flex flex-col">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <FiSliders className="w-4 h-4 text-neutral-800" />
                    <h2 className="text-xs font-sans font-bold uppercase tracking-[0.2em] text-neutral-900">
                      Diamond Filters
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="p-1 text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    <FiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex-1 py-2">{renderFilterPanelContent()}</div>

                <div className="pt-3 border-t border-neutral-100 flex items-center gap-2.5 sticky bottom-0 bg-white">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="flex-1 py-2.5 border border-neutral-300 rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-700 cursor-pointer"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="flex-1 py-2.5 bg-neutral-900 text-white rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Show {totalDiamonds} Stones
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Diamond Detail / Certificate Modal */}
          {detailDiamond && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
              <div className="bg-white rounded-[12px] max-w-lg w-full overflow-hidden shadow-2xl border border-neutral-200">
                <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#9E6E58] font-semibold">
                      {detailDiamond.lab} Certified • {detailDiamond.certificate}
                    </p>
                    <h3 className="text-lg font-serif text-neutral-950">
                      {detailDiamond.carat.toFixed(2)} ct {detailDiamond.shape}{" "}
                      Diamond
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDetailDiamond(null)}
                    className="p-1.5 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 space-y-5">
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    <div className="w-40 aspect-[435/338] bg-[#FAF9F7] border border-neutral-100 rounded-[8px] flex items-center justify-center overflow-hidden shrink-0">
                      {detailDiamond.image ? (
                        <img
                          src={detailDiamond.image}
                          alt={detailDiamond.shape}
                          className="max-h-full max-w-full object-contain p-2"
                        />
                      ) : detailDiamond.view360Url ? (
                        <DiamondIframeCrop
                          src={detailDiamond.view360Url}
                          title={`${detailDiamond.id} 360° View`}
                          interactive={true}
                        />
                      ) : (
                        <span className="text-[11px] font-sans text-neutral-400 uppercase tracking-wider">
                          No Image
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs font-sans flex-1 w-full">
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Origin
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {detailDiamond.origin === "labgrown"
                            ? "Lab-Grown"
                            : "Natural Earth-Mined"}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Price
                        </span>
                        <span className="font-semibold text-neutral-900">
                          HK${detailDiamond.priceHKD.toLocaleString("en-US")}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Color / Clarity
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {detailDiamond.color} / {detailDiamond.clarity}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Cut / Polish / Sym
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {detailDiamond.cut} / {detailDiamond.polish} /{" "}
                          {detailDiamond.symmetry}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Table / Depth
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {detailDiamond.tablePct} / {detailDiamond.depthPct}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-400 block text-[10px] uppercase">
                          Measurements
                        </span>
                        <span className="font-semibold text-neutral-900">
                          {detailDiamond.measurements}
                        </span>
                      </div>
                    </div>
                  </div>

                  {detailDiamond.notes && (
                    <p className="text-xs font-sans text-neutral-600 bg-neutral-50 border border-neutral-100 rounded-[5px] p-3 leading-relaxed">
                      {detailDiamond.notes}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => setDetailDiamond(null)}
                      className="px-4 py-2 border border-neutral-200 rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider text-black cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const headers = getAuthHeaders();
                        if (
                          !token ||
                          !headers["Authorization"] ||
                          headers["Authorization"].split(" ")[1] === "null"
                        ) {
                          toast.error("Please log in to send a WhatsApp enquiry.");
                          openModal();
                          return;
                        }
                        const waUrl = `https://wa.me/85236934141?text=${encodeURIComponent(
                          `Hello DN Diamonds, I would like to enquire about ${detailDiamond.id} (${detailDiamond.carat.toFixed(2)}ct ${detailDiamond.shape} ${detailDiamond.color}/${detailDiamond.clarity}, ${detailDiamond.lab} ${detailDiamond.certificate}, HK$${detailDiamond.priceHKD.toLocaleString("en-US")}).`,
                        )}`;
                        window.open(waUrl, "_blank", "noopener,noreferrer");
                      }}
                      className="px-4 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <FaWhatsapp className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>
                    <Link
                      href={`/diamonds/${detailDiamond.id}`}
                      onClick={() => setDetailDiamond(null)}
                      className="px-4 py-2 bg-neutral-900 text-white rounded-[5px] text-[11px] font-sans font-semibold uppercase tracking-wider hover:bg-neutral-800 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <FiFileText className="w-3.5 h-3.5" />
                      <span>View Full Details</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Compare Modal */}
          {compareModalOpen && comparedDiamonds.length > 0 && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
              <div className="bg-white rounded-[12px] max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
                <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between sticky top-0 bg-white">
                  <h3 className="text-lg font-serif text-neutral-950">
                    Side-by-Side Diamond Comparison
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCompareModalOpen(false)}
                    className="p-1.5 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-sans">
                    <thead>
                      <tr className="border-b border-neutral-200">
                        <th className="py-2 pr-4 text-neutral-400 uppercase text-[10px] tracking-wider">
                          Attribute
                        </th>
                        {comparedDiamonds.map((d) => (
                          <th key={d.id} className="py-2 px-3 text-center">
                            <div className="w-20 aspect-[435/338] mx-auto mb-1.5 rounded-[6px] overflow-hidden bg-[#FAF9F7] border border-neutral-100 flex items-center justify-center">
                              {d.image ? (
                                <img
                                  src={d.image}
                                  alt={d.shape}
                                  className="w-full h-full object-contain p-1"
                                />
                              ) : d.view360Url ? (
                                <DiamondIframeCrop
                                  src={d.view360Url}
                                  title={`${d.id} 360°`}
                                  interactive={false}
                                />
                              ) : (
                                <span className="text-[9px] text-neutral-400">No Image</span>
                              )}
                            </div>
                            <span className="block font-semibold text-neutral-900">
                              {d.stockId || d.id}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {[
                        ["Price", (d) => `HK$${d.priceHKD.toLocaleString("en-US")}`],
                        ["Shape", (d) => d.shape],
                        ["Carat", (d) => `${d.carat.toFixed(2)} ct`],
                        ["Color", (d) => d.color],
                        ["Clarity", (d) => d.clarity],
                        ["Cut / Pol / Sym", (d) => `${d.cut} / ${d.polish} / ${d.symmetry}`],
                        ["Fluorescence", (d) => d.fluorescence],
                        ["Lab & Report", (d) => `${d.lab} (${d.certificate})`],
                        ["Table / Depth", (d) => `${d.tablePct} / ${d.depthPct}`],
                        ["Location", (d) => d.location],
                      ].map(([label, getter]) => (
                        <tr key={label}>
                          <td className="py-2.5 pr-4 font-medium text-neutral-500">
                            {label}
                          </td>
                          {comparedDiamonds.map((d) => (
                            <td
                              key={`${d.id}-${label}`}
                              className="py-2.5 px-3 text-center font-medium text-neutral-900"
                            >
                              {getter(d)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Appointment / Custom Inquiry Modal */}
          {customInquiryOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]">
              <form
                onSubmit={handleSubmitInquiry}
                className="bg-white rounded-[8px] max-w-md w-full overflow-hidden shadow-2xl border border-neutral-200"
              >
                <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#9E6E58] font-semibold">
                      {appointDiamond
                        ? `Private Viewing • ${appointDiamond.id}`
                        : "Bespoke Concierge"}
                    </p>
                    <h3 className="text-lg font-serif text-neutral-950">
                      {appointDiamond
                        ? `Appoint ${appointDiamond.carat.toFixed(2)} ct ${appointDiamond.shape}`
                        : "Custom Diamond Sourcing"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomInquiryOpen(false)}
                    className="p-1.5 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 space-y-3.5 text-xs font-sans">
                  {appointDiamond && (
                    <div className="p-3 bg-[#FAF9F7] border border-neutral-200/70 rounded-[5px] flex items-center justify-between">
                      <span>
                        {appointDiamond.shape} • {appointDiamond.carat.toFixed(2)}ct •{" "}
                        {appointDiamond.color} / {appointDiamond.clarity} •{" "}
                        {appointDiamond.lab}
                      </span>
                      <span className="font-semibold text-neutral-900">
                        HK${appointDiamond.priceHKD.toLocaleString("en-US")}
                      </span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={inquiryName}
                      onChange={(e) => setInquiryName(e.target.value)}
                      placeholder="Your name"
                      className="w-full px-3 py-2 border border-neutral-200 rounded-[5px] focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={inquiryEmail}
                        onChange={(e) => setInquiryEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-2 border border-neutral-200 rounded-[5px] focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-1">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={inquiryPhone}
                        onChange={(e) => setInquiryPhone(e.target.value)}
                        placeholder="+852 ..."
                        className="w-full px-3 py-2 border border-neutral-200 rounded-[5px] focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-wider text-neutral-500 font-semibold mb-1">
                      Preferred Viewing Date or Notes
                    </label>
                    <textarea
                      rows={3}
                      value={inquiryNotes}
                      onChange={(e) => setInquiryNotes(e.target.value)}
                      placeholder="Preferred appointment time in Hong Kong Central or custom setting notes..."
                      className="w-full px-3 py-2 border border-neutral-200 rounded-[5px] focus:outline-none focus:border-neutral-900"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-100">
                    <button
                      type="button"
                      onClick={() => setCustomInquiryOpen(false)}
                      className="px-4 py-2 border border-neutral-200 rounded-[5px] text-[11px] font-semibold uppercase tracking-wider text-neutral-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 bg-neutral-900 text-white rounded-[5px] text-[11px] font-semibold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Sending..." : "Submit Request"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

export default function DiamondProductPage() {
  return (
    <Suspense
      fallback={
        <Layout>
          <div className="min-h-screen bg-[#FAF9F7] pt-28 pb-20 max-w-[1280px] mx-auto px-4 sm:px-8 lg:px-10 xl:px-0">
            <div className="h-8 w-64 bg-neutral-200/70 rounded animate-pulse mb-4" />
            <div className="h-96 bg-white border border-neutral-200/70 rounded-[6px] animate-pulse" />
          </div>
        </Layout>
      }
    >
      <DiamondsCatalogContent />
    </Suspense>
  );
}

import { apiRequest } from "@/utils/api";
import { DIAMOND_SHAPES } from "@/data/diamondsCatalog";

const SHAPE_LABEL_BY_KEY = DIAMOND_SHAPES.reduce((acc, s) => {
  acc[s.id.toUpperCase()] = s.label;
  acc[s.label.toUpperCase()] = s.label;
  return acc;
}, {});

function isVision360Host(url) {
  if (!url || typeof url !== "string") return false;
  try {
    const host = new URL(url).hostname.toLowerCase();
    return (
      host === "view360v.com" ||
      host.endsWith(".view360v.com") ||
      host === "v360.in" ||
      host.endsWith(".v360.in")
    );
  } catch {
    return false;
  }
}

function isDirectImageUrl(url) {
  if (!url || typeof url !== "string") return false;
  if (/placehold\.co/i.test(url)) return false;
  return (
    /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i.test(url) ||
    /^data:image\//i.test(url)
  );
}

function is360OrVideoUrl(url) {
  if (!url || typeof url !== "string") return false;
  if (isDirectImageUrl(url)) return false;
  return /^https?:\/\//i.test(url);
}

export function normalizeDiamondShapeLabel(raw) {
  const upper = String(raw || "").trim().toUpperCase();
  return SHAPE_LABEL_BY_KEY[upper] || String(raw || "Round").trim() || "Round";
}

export function mapApiProductToDiamond(item) {
  const da = item?.diamond_attributes || {};
  const shapeLabel = normalizeDiamondShapeLabel(da.shape || item?.shape || "Round");

  const rawOrigin = String(da.origin || item?.diamond_type || "Natural").trim();
  const origin = /lab/i.test(rawOrigin) ? "labgrown" : "natural";

  const imagesArr = Array.isArray(item?.images) ? item.images : [];
  const directImg =
    imagesArr.find((u) => isDirectImageUrl(u)) ||
    (isDirectImageUrl(da.image_url) ? da.image_url : "") ||
    (isDirectImageUrl(item?.image) ? item.image : "");

  const view360Url =
    da.view_360_url ||
    item?.video_url ||
    item?.meta?.view360Url ||
    item?.meta?.fullLink ||
    imagesArr.find((u) => is360OrVideoUrl(u)) ||
    "";

  const live360PreviewImg =
    !directImg && isVision360Host(view360Url)
      ? `/local-api/diamond-360?url=${encodeURIComponent(view360Url)}&format=image`
      : "";

  const caratNum = Number(item?.weight ?? da.carat ?? 0);
  const priceNum = Number(item?.display_price ?? item?.price ?? 0);

  const rawStock = item?.in_stock ?? item?.inStock ?? da?.in_stock ?? 1;
  const inStock = !(
    rawStock === false ||
    rawStock === 0 ||
    String(rawStock).toLowerCase() === "false" ||
    String(rawStock) === "0" ||
    String(item?.status || "").toLowerCase() === "out_of_stock"
  );

  return {
    id: String(item?._id || item?.id || item?.sku || ""),
    stockId: String(item?.sku || item?._id || ""),
    name: item?.name || "",
    inStock,
    origin,
    shape: shapeLabel,
    carat: Number.isFinite(caratNum) ? caratNum : 0,
    color: String(da.color || "D").trim(),
    clarity: String(da.clarity || "VS1").trim(),
    cut: String(da.cut || "EX").trim(),
    polish: String(da.polish || "EX").trim(),
    symmetry: String(da.symmetry || "EX").trim(),
    fluorescence: String(da.fluorescence || "NON").trim(),
    lab: String(da.certification_lab || "GIA").trim(),
    certificate: String(da.certificate_number || item?.sku || "—").trim(),
    priceHKD: Number.isFinite(priceNum) ? priceNum : 0,
    tablePct:
      da.table_percent !== undefined && da.table_percent !== null && da.table_percent !== ""
        ? `${da.table_percent}%`
        : "—",
    depthPct:
      da.depth_percent !== undefined && da.depth_percent !== null && da.depth_percent !== ""
        ? `${da.depth_percent}%`
        : "—",
    measurements: da.measurement || "—",
    ratio: da.lw_ratio ? String(da.lw_ratio) : "—",
    location: da.location || "HK",
    view360Url,
    fullLink: view360Url,
    has360: Boolean(view360Url),
    image: directImg || live360PreviewImg || "",
    isSampleImage: false,
    notes: item?.description || "",
  };
}

export function mapSortByToApi(sortBy) {
  switch (sortBy) {
    case "price-desc":
      return "price_high_low";
    case "carat-asc":
      return "carat_low_high";
    case "carat-desc":
      return "carat_high_low";
    case "price-asc":
    default:
      return "price_low_high";
  }
}

export function buildGetDiamondsPayload({
  page = 1,
  limit = 12,
  filters = {},
  search = "",
  sortBy = "price-asc",
} = {}) {
  const diamondFilters = {};

  if (filters.origin === "natural") {
    diamondFilters.origin = ["Natural"];
  } else if (filters.origin === "labgrown") {
    diamondFilters.origin = ["Lab-Grown"];
  }

  if (Array.isArray(filters.shapes) && filters.shapes.length > 0) {
    diamondFilters.shape = filters.shapes.map((s) =>
      normalizeDiamondShapeLabel(s)
    );
  }
  if (Array.isArray(filters.colors) && filters.colors.length > 0) {
    diamondFilters.color = filters.colors;
  }
  if (Array.isArray(filters.clarities) && filters.clarities.length > 0) {
    diamondFilters.clarity = filters.clarities;
  }
  if (Array.isArray(filters.cuts) && filters.cuts.length > 0) {
    diamondFilters.cut = filters.cuts;
  }
  if (Array.isArray(filters.polishes) && filters.polishes.length > 0) {
    diamondFilters.polish = filters.polishes;
  }
  if (Array.isArray(filters.symmetries) && filters.symmetries.length > 0) {
    diamondFilters.symmetry = filters.symmetries;
  }
  if (Array.isArray(filters.fluorescences) && filters.fluorescences.length > 0) {
    diamondFilters.fluorescence = filters.fluorescences;
  }
  if (Array.isArray(filters.labs) && filters.labs.length > 0) {
    diamondFilters.certification_lab = filters.labs;
  }
  if (filters.location && filters.location !== "All") {
    diamondFilters.location = [filters.location];
  }

  if (filters.caratMin !== "" && filters.caratMin !== undefined && Number.isFinite(Number(filters.caratMin))) {
    diamondFilters.carat_min = Number(filters.caratMin);
  }
  if (filters.caratMax !== "" && filters.caratMax !== undefined && Number.isFinite(Number(filters.caratMax))) {
    diamondFilters.carat_max = Number(filters.caratMax);
  }
  if (filters.priceMin !== "" && filters.priceMin !== undefined && Number.isFinite(Number(filters.priceMin))) {
    diamondFilters.price_min = Number(filters.priceMin);
  }
  if (filters.priceMax !== "" && filters.priceMax !== undefined && Number.isFinite(Number(filters.priceMax))) {
    diamondFilters.price_max = Number(filters.priceMax);
  }

  const payload = {
    page,
    limit,
    product_type: "diamond",
    diamond_type: filters.origin === "labgrown" ? "labgrown" : "natural",
    sort_by: mapSortByToApi(sortBy),
    search: search.trim(),
  };

  if (Object.keys(diamondFilters).length > 0) {
    payload.diamond_filters = diamondFilters;
  }

  return payload;
}

export async function fetchDiamondsFromApi(params = {}) {
  const payload = buildGetDiamondsPayload(params);
  const res = await apiRequest("/api/product/getProduct", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  const products = Array.isArray(res?.data?.products) ? res.data.products : [];
  const pagination = res?.data?.pagination || {
    total: products.length,
    page: payload.page,
    limit: payload.limit,
    total_pages: 1,
  };

  return {
    diamonds: products.map(mapApiProductToDiamond),
    pagination,
  };
}

export async function fetchSingleDiamondFromApi(id) {
  if (!id) throw new Error("Diamond ID is required");
  const res = await apiRequest(`/api/product/${encodeURIComponent(id)}`);
  const product = res?.data;
  if (!product || product.success === false) {
    throw new Error("Diamond not found");
  }
  return mapApiProductToDiamond(product);
}

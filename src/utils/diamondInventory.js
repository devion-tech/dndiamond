import * as XLSX from "xlsx";
import { DIAMONDS_CATALOG, DIAMOND_SHAPES } from "@/data/diamondsCatalog";

export const ADMIN_DIAMONDS_STORAGE_KEY = "dn_admin_diamonds_v1";

const SHAPE_ALIASES = {
  RBC: "ROUND",
  RD: "ROUND",
  BR: "ROUND",
  ROUND: "ROUND",
  PEAR: "PEAR",
  PE: "PEAR",
  PS: "PEAR",
  OVAL: "OVAL",
  OV: "OVAL",
  MARQUISE: "MARQUISE",
  MQ: "MARQUISE",
  CUSHION: "CUSHION",
  CU: "CUSHION",
  HEART: "HEART",
  HS: "HEART",
  EMERALD: "EMERALD",
  EM: "EMERALD",
  PRINCESS: "PRINCESS",
  PR: "PRINCESS",
  RADIANT: "RADIANT",
  RA: "RADIANT",
  ASSCHER: "ASSCHER",
  AS: "ASSCHER",
};

export function normalizeShape(rawShape) {
  const key = String(rawShape || "")
    .trim()
    .toUpperCase();
  return SHAPE_ALIASES[key] || key || "ROUND";
}

export function getShapeImage(shape) {
  const normalized = normalizeShape(shape);
  const match = DIAMOND_SHAPES.find((s) => s.id === normalized);
  return match ? match.diamondImage : "/diamonds/round.avif";
}

function cleanCertNumber(raw) {
  if (raw === null || raw === undefined) return "";
  const str = String(raw).trim();
  if (!str) return "";
  return str.endsWith(".0") ? str.slice(0, -2) : str;
}

function roundNum(val, decimals = 2) {
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function formatMeasurement(raw) {
  const str = String(raw || "").trim();
  if (!str) return "—";
  const cleaned = str.replace(/\s*-\s*/g, " × ").replace(/\s*\*\s*/g, " × ");
  return cleaned.toLowerCase().includes("mm") ? cleaned : `${cleaned} mm`;
}

/**
 * Load diamonds from localStorage if customized in Admin, otherwise return default catalog.
 */
export function loadDiamondInventory() {
  if (typeof window === "undefined") return DIAMONDS_CATALOG;
  try {
    const raw = window.localStorage.getItem(ADMIN_DIAMONDS_STORAGE_KEY);
    if (!raw) return DIAMONDS_CATALOG;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DIAMONDS_CATALOG;
  } catch {
    return DIAMONDS_CATALOG;
  }
}

export function saveDiamondInventory(list) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_DIAMONDS_STORAGE_KEY, JSON.stringify(list));
}

export function resetDiamondInventory() {
  if (typeof window === "undefined") return DIAMONDS_CATALOG;
  window.localStorage.removeItem(ADMIN_DIAMONDS_STORAGE_KEY);
  return DIAMONDS_CATALOG;
}

/**
 * Parse an uploaded .xlsx, .xls, or .csv supplier sheet matching the client's format:
 * SrNo, StoneNo, Shape, WT, Color, Clarity, Cut, Polish, Symm, FLRInt, FLRColor,
 * Rap $, Disc %, $/Ct, Amt, Depth %, Table %, Measurement, C.A., P.A., Lab, Cert No., Tinge, Fancy Color, Location
 */
export async function parseDiamondExcelFile(
  file,
  { origin = "natural", usdToHkdRate = 7.8 } = {},
) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  const parsed = [];
  let skippedSummaryRows = 0;

  rows.forEach((row, index) => {
    const stoneNo = String(
      row.StoneNo ?? row["Stone No"] ?? row.StockNo ?? row.id ?? "",
    ).trim();
    const rawShape = String(row.Shape ?? "").trim();

    // Skip footer/total summary rows (e.g. SrNo=765.0 with empty StoneNo & Shape)
    if (!stoneNo && !rawShape) {
      skippedSummaryRows += 1;
      return;
    }

    const shape = normalizeShape(rawShape);
    const carat = roundNum(row.WT ?? row.Carat ?? row.Weight ?? 0, 2) || 0;
    if (carat <= 0) {
      skippedSummaryRows += 1;
      return;
    }

    const color = String(row.Color || "D").trim().toUpperCase();
    const clarity = String(row.Clarity || "VS1").trim().toUpperCase();
    const cut = String(row.Cut || "").trim().toUpperCase() || "N/A";
    const polish = String(row.Polish || "EX").trim().toUpperCase();
    const symmetry = String(row.Symm ?? row.Symmetry ?? "EX")
      .trim()
      .toUpperCase();
    const fluorescence = String(row.FLRInt ?? row.Fluorescence ?? "NON")
      .trim()
      .toUpperCase();
    const flrColor = String(row.FLRColor || "").trim();
    const lab = String(row.Lab || "GIA").trim().toUpperCase();
    const certNum = cleanCertNumber(row["Cert No."] ?? row.CertNo ?? row.Certificate);
    const certificate = certNum
      ? certNum.startsWith(lab)
        ? certNum
        : `${lab}-${certNum}`
      : `${lab}-PENDING`;

    const rapPrice = roundNum(row["Rap $"] ?? row.Rap, 2);
    const discPct = roundNum(row["Disc %"] ?? row.Disc, 2);
    const pricePerCt = roundNum(row["$/Ct"] ?? row.PricePerCt, 2);
    const amtUSD = roundNum(row.Amt ?? row.Amount ?? row.Price, 2) || 0;
    const priceHKD = Math.max(
      1,
      Math.round(
        row.PriceHKD
          ? Number(row.PriceHKD)
          : amtUSD * (Number(usdToHkdRate) || 7.8),
      ),
    );

    const depthVal = roundNum(row["Depth %"] ?? row.Depth, 1);
    const tableVal = roundNum(row["Table %"] ?? row.Table, 1);
    const crownAngle = roundNum(row["C.A."] ?? row.CA, 1);
    const pavilionAngle = roundNum(row["P.A."] ?? row.PA, 1);
    const tinge = String(row.Tinge || "").trim();
    const fancyColor = String(row["Fancy Color"] ?? row.FancyColor ?? "").trim();
    const location = String(row.Location || "HK").trim() || "HK";

    const noteParts = [];
    if (fancyColor) noteParts.push(`Fancy/Shade: ${fancyColor}`);
    if (tinge && tinge !== "N") noteParts.push(`Tinge: ${tinge}`);
    if (crownAngle) noteParts.push(`Crown Angle: ${crownAngle}°`);
    if (pavilionAngle) noteParts.push(`Pavilion Angle: ${pavilionAngle}°`);
    if (flrColor) noteParts.push(`FLR Color: ${flrColor}`);

    const fullLink = String(
      row.FullLink ??
        row["Full Link"] ??
        row.Image ??
        row.ImageURL ??
        row["Image URL"] ??
        row["360 Link"] ??
        "",
    ).trim();

    const isDirectImg = /\.(png|jpe?g|webp|avif|gif|svg)(\?.*)?$/i.test(
      fullLink,
    );
    const imageUrl =
      String(row.Image ?? row.ImageURL ?? row["Image URL"] ?? "").trim() ||
      (isDirectImg ? fullLink : "");
    const view360Url = fullLink && !isDirectImg ? fullLink : "";

    parsed.push({
      id: stoneNo || `DN-${Date.now()}-${index + 1}`,
      stoneNo: stoneNo || `DN-${index + 1}`,
      shape,
      carat,
      color,
      clarity,
      lab,
      cut,
      polish,
      symmetry,
      fluorescence,
      flrColor,
      location,
      priceHKD,
      amtUSD,
      rapPrice,
      discPct,
      pricePerCt,
      origin,
      image: imageUrl || getShapeImage(shape),
      fullLink,
      view360Url,
      has360: Boolean(view360Url),
      isSampleImage: !imageUrl,
      certificate,
      tablePct: tableVal !== null ? `${tableVal}%` : "—",
      depthPct: depthVal !== null ? `${depthVal}%` : "—",
      measurements: formatMeasurement(row.Measurement ?? row.Measurements),
      crownAngle: crownAngle !== null ? `${crownAngle}°` : "—",
      pavilionAngle: pavilionAngle !== null ? `${pavilionAngle}°` : "—",
      tinge: tinge || "N",
      fancyColor,
      ratio: "—",
      notes:
        noteParts.length > 0
          ? `${noteParts.join(" • ")}.`
          : `${lab} certified ${carat.toFixed(2)} ct ${shape} diamond.`,
    });
  });

  return {
    diamonds: parsed,
    skippedSummaryRows,
    sheetName: firstSheetName,
  };
}

export function downloadDiamondExcelTemplate() {
  const sampleRows = [
    {
      SrNo: 1,
      StoneNo: "KK1109",
      Shape: "RBC",
      WT: 1.13,
      Color: "M",
      Clarity: "IF",
      Cut: "EX",
      Polish: "EX",
      Symm: "EX",
      FLRInt: "NON",
      FLRColor: "",
      "Rap $": 2700,
      "Disc %": -52,
      "$/Ct": 1296,
      Amt: 1464.48,
      "Depth %": 63.0,
      "Table %": 56.0,
      Measurement: "6.59 - 6.64 * 4.17",
      "C.A.": 35.5,
      "P.A.": 40.8,
      Lab: "GIA",
      "Cert No.": "6375807123",
      Tinge: "N",
      "Fancy Color": "",
      Location: "HK",
    },
    {
      SrNo: 2,
      StoneNo: "KT5510",
      Shape: "Pear",
      WT: 1.01,
      Color: "K",
      Clarity: "SI1",
      Cut: "",
      Polish: "EX",
      Symm: "VG",
      FLRInt: "NON",
      FLRColor: "",
      "Rap $": 2400,
      "Disc %": -62,
      "$/Ct": 912,
      Amt: 921.12,
      "Depth %": 67.8,
      "Table %": 57.0,
      Measurement: "7.78 - 5.55 * 3.76",
      "C.A.": 0,
      "P.A.": 0,
      Lab: "GIA",
      "Cert No.": "1428442147",
      Tinge: "N",
      "Fancy Color": "",
      Location: "HK",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Diamonds");
  XLSX.writeFile(workbook, "dn-diamonds-import-template.xlsx");
}

export function exportDiamondsToExcel(diamonds) {
  const rows = diamonds.map((d, idx) => ({
    SrNo: idx + 1,
    StoneNo: d.stoneNo || d.id,
    Shape: d.shape,
    WT: d.carat,
    Color: d.color,
    Clarity: d.clarity,
    Cut: d.cut === "N/A" ? "" : d.cut,
    Polish: d.polish,
    Symm: d.symmetry,
    FLRInt: d.fluorescence,
    FLRColor: d.flrColor || "",
    "Rap $": d.rapPrice ?? "",
    "Disc %": d.discPct ?? "",
    "$/Ct": d.pricePerCt ?? "",
    Amt: d.amtUSD ?? "",
    PriceHKD: d.priceHKD,
    "Depth %": String(d.depthPct || "").replace("%", ""),
    "Table %": String(d.tablePct || "").replace("%", ""),
    Measurement: d.measurements || "",
    "C.A.": String(d.crownAngle || "").replace("°", ""),
    "P.A.": String(d.pavilionAngle || "").replace("°", ""),
    Lab: d.lab,
    "Cert No.": d.certificate,
    Tinge: d.tinge || "N",
    "Fancy Color": d.fancyColor || "",
    Location: d.location,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Inventory");
  XLSX.writeFile(workbook, "dn-diamonds-inventory.xlsx");
}

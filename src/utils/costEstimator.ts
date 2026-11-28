/**
 * Pure business logic for the ImportNow China-to-India Landed Cost Estimator.
 * Computes realistic freight, customs duty (BCD + SWS), IGST, clearance, and
 * domestic delivery costs in INR.
 */

export type ProductCategoryId =
  | 'furniture'
  | 'electronics'
  | 'ev-automotive'
  | 'lighting'
  | 'supermarket'
  | 'machinery';

export type ShippingModeId = 'lcl' | 'fcl-20' | 'fcl-40hc' | 'air';

export interface CategoryDutyProfile {
  id: ProductCategoryId;
  label: string;
  hub: string;
  bcdRate: number; // Basic Customs Duty rate (decimal)
  igstRate: number; // IGST rate (decimal)
  hsHint: string;
}

export interface ShippingModeProfile {
  id: ShippingModeId;
  label: string;
  shortLabel: string;
  transitDays: string;
  idealVolume: string;
  minCbm: number;
  maxCbm: number;
}

export const CATEGORY_PROFILES: Record<ProductCategoryId, CategoryDutyProfile> = {
  furniture: {
    id: 'furniture',
    label: 'Furniture & interiors',
    hub: 'Foshan Hub',
    bcdRate: 0.25,
    igstRate: 0.18,
    hsHint: 'HS 9403 · Wood/Metal Furniture',
  },
  electronics: {
    id: 'electronics',
    label: 'Electronics & tech',
    hub: 'Shenzhen Hub',
    bcdRate: 0.2,
    igstRate: 0.18,
    hsHint: 'HS 8528 / 8504 · Displays & Accessories',
  },
  'ev-automotive': {
    id: 'ev-automotive',
    label: 'EV & automotive',
    hub: 'Guangzhou Hub',
    bcdRate: 0.15,
    igstRate: 0.18,
    hsHint: 'HS 8714 / 8512 · CKD Kits & LED',
  },
  lighting: {
    id: 'lighting',
    label: 'Lighting',
    hub: 'Guzhen Hub',
    bcdRate: 0.2,
    igstRate: 0.18,
    hsHint: 'HS 9405 · Architectural & LED',
  },
  supermarket: {
    id: 'supermarket',
    label: 'Supermarket & general goods',
    hub: 'Yiwu Hub',
    bcdRate: 0.2,
    igstRate: 0.18,
    hsHint: 'HS 3924 / 9503 · Retail & Household',
  },
  machinery: {
    id: 'machinery',
    label: 'Machinery & automation',
    hub: 'Pan-China',
    bcdRate: 0.075,
    igstRate: 0.18,
    hsHint: 'HS 8422 / 8479 · Industrial Equipment',
  },
};

export const SHIPPING_MODES: Record<ShippingModeId, ShippingModeProfile> = {
  lcl: {
    id: 'lcl',
    label: 'LCL Shared Container',
    shortLabel: 'LCL Shared',
    transitDays: '28–35 days',
    idealVolume: '1 – 14 CBM',
    minCbm: 1,
    maxCbm: 14,
  },
  'fcl-20': {
    id: 'fcl-20',
    label: '20ft Full Container (FCL)',
    shortLabel: '20ft FCL',
    transitDays: '24–30 days',
    idealVolume: '15 – 28 CBM',
    minCbm: 15,
    maxCbm: 28,
  },
  'fcl-40hc': {
    id: 'fcl-40hc',
    label: '40ft High Cube (HC)',
    shortLabel: '40ft HC',
    transitDays: '24–30 days',
    idealVolume: '29 – 68 CBM',
    minCbm: 29,
    maxCbm: 68,
  },
  air: {
    id: 'air',
    label: 'Express Air Cargo',
    shortLabel: 'Express Air',
    transitDays: '7–12 days',
    idealVolume: '0.2 – 5 CBM',
    minCbm: 0.2,
    maxCbm: 5,
  },
};

export interface CostEstimateInput {
  category: ProductCategoryId;
  goodsValueInr: number;
  volumeCbm: number;
  mode: ShippingModeId;
}

export interface CostEstimateResult {
  goodsValueInr: number;
  freightInr: number;
  insuranceInr: number;
  cifValueInr: number;
  basicDutyInr: number;
  socialWelfareSurchargeInr: number;
  igstInr: number;
  totalDutyAndIgstInr: number;
  clearanceAndDeliveryInr: number;
  totalLandedCostInr: number;
  effectiveMultiplier: number;
  transitDays: string;
  recommendedModeNote: string | null;
}

/**
 * Calculates itemized China-to-India landed cost breakdown in INR.
 * Indian customs formula:
 * - Assessable CIF = FOB Goods Value + International Freight + Insurance (1.125% of FOB)
 * - BCD = CIF * category.bcdRate
 * - Social Welfare Surcharge (SWS) = BCD * 0.10
 * - IGST = (CIF + BCD + SWS) * category.igstRate
 */
export function calculateLandedCost(input: CostEstimateInput): CostEstimateResult {
  const profile = CATEGORY_PROFILES[input.category];
  const modeProfile = SHIPPING_MODES[input.mode];

  const safeGoodsValue = Math.max(10_000, Math.round(input.goodsValueInr));
  const safeCbm = Math.max(0.2, Math.min(200, Number(input.volumeCbm) || 1));

  // Freight calculation by mode (realistic 2026 Shanghai/Shenzhen -> Chennai/Nhava Sheva rates in INR)
  let freightInr = 0;
  let clearanceAndDeliveryInr = 0;
  let recommendedModeNote: string | null = null;

  if (input.mode === 'lcl') {
    const billableCbm = Math.max(1, safeCbm);
    freightInr = Math.round(billableCbm * 13_500 + 8_500);
    clearanceAndDeliveryInr = Math.round(18_000 + billableCbm * 2_200);
    if (safeCbm >= 15) {
      recommendedModeNote = 'Tip: Above 14 CBM, a dedicated 20ft FCL container is usually cheaper per CBM and faster at customs.';
    }
  } else if (input.mode === 'fcl-20') {
    const containers = Math.max(1, Math.ceil(safeCbm / 28));
    freightInr = containers * 145_000;
    clearanceAndDeliveryInr = containers * 52_000;
    if (safeCbm > 28) {
      recommendedModeNote = `Volume exceeds 28 CBM (${containers} × 20ft calculated). Switching to a 40ft High Cube saves ~22% on ocean freight.`;
    }
  } else if (input.mode === 'fcl-40hc') {
    const containers = Math.max(1, Math.ceil(safeCbm / 68));
    freightInr = containers * 235_000;
    clearanceAndDeliveryInr = containers * 68_000;
    if (safeCbm < 24) {
      recommendedModeNote = 'Tip: Below 24 CBM, a 20ft FCL container fits comfortably at lower fixed freight cost.';
    }
  } else {
    // Express Air Cargo: 1 CBM volumetric ≈ 167 kg @ ₹460/kg
    const volumetricKg = Math.max(25, Math.round(safeCbm * 167));
    freightInr = volumetricKg * 460;
    clearanceAndDeliveryInr = Math.round(14_500 + volumetricKg * 28);
    if (safeCbm > 4) {
      recommendedModeNote = 'Tip: Air freight above 4 CBM carries steep volumetric charges. Consider LCL sea freight unless urgent.';
    }
  }

  const insuranceInr = Math.round(safeGoodsValue * 0.01125);
  const cifValueInr = safeGoodsValue + freightInr + insuranceInr;

  const basicDutyInr = Math.round(cifValueInr * profile.bcdRate);
  const socialWelfareSurchargeInr = Math.round(basicDutyInr * 0.1);
  const igstInr = Math.round((cifValueInr + basicDutyInr + socialWelfareSurchargeInr) * profile.igstRate);
  const totalDutyAndIgstInr = basicDutyInr + socialWelfareSurchargeInr + igstInr;

  const totalLandedCostInr =
    safeGoodsValue + freightInr + insuranceInr + totalDutyAndIgstInr + clearanceAndDeliveryInr;

  const effectiveMultiplier = Number((totalLandedCostInr / safeGoodsValue).toFixed(2));

  return {
    goodsValueInr: safeGoodsValue,
    freightInr,
    insuranceInr,
    cifValueInr,
    basicDutyInr,
    socialWelfareSurchargeInr,
    igstInr,
    totalDutyAndIgstInr,
    clearanceAndDeliveryInr,
    totalLandedCostInr,
    effectiveMultiplier,
    transitDays: modeProfile.transitDays,
    recommendedModeNote,
  };
}

/**
 * Formats an INR integer using Indian numbering groups (e.g., ₹4,85,200).
 */
export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

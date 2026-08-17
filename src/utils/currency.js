/**
 * Growtopia Currency Conversion & Calculation Utilities
 */

// 1 BGL = 100 DL = 10,000 WL
// 1 DL = 100 WL
export const WL_PER_DL = 100;
export const DL_PER_BGL = 100;
export const WL_PER_BGL = 10000;

/**
 * Converts total WL into BGL, DL, and WL breakdown
 * @param {number} totalWl 
 * @returns {{ bgl: number, dl: number, wl: number, formatted: string, rawWl: number }}
 */
export function wlToBreakdown(totalWl) {
  if (isNaN(totalWl) || totalWl === 0) {
    return { bgl: 0, dl: 0, wl: 0, formatted: '0 WL', rawWl: 0 };
  }

  const isNegative = totalWl < 0;
  const absWl = Math.round(Math.abs(totalWl));

  const bgl = Math.floor(absWl / WL_PER_BGL);
  const remAfterBgl = absWl % WL_PER_BGL;

  const dl = Math.floor(remAfterBgl / WL_PER_DL);
  const wl = remAfterBgl % WL_PER_DL;

  const parts = [];
  if (bgl > 0) parts.push(`${bgl} BGL`);
  if (dl > 0) parts.push(`${dl} DL`);
  if (wl > 0 || parts.length === 0) parts.push(`${wl} WL`);

  const formatted = (isNegative ? '-' : '') + parts.join(' ');

  return {
    bgl: isNegative ? -bgl : bgl,
    dl: isNegative ? -dl : dl,
    wl: isNegative ? -wl : wl,
    formatted,
    rawWl: isNegative ? -absWl : absWl
  };
}

/**
 * Converts BGL, DL, WL inputs into total WL count
 */
export function currencyToTotalWl(bgl = 0, dl = 0, wl = 0) {
  const numBgl = parseFloat(bgl) || 0;
  const numDl = parseFloat(dl) || 0;
  const numWl = parseFloat(wl) || 0;
  return (numBgl * WL_PER_BGL) + (numDl * WL_PER_DL) + numWl;
}

/**
 * Calculates profit for Small Seed Pack (SSP) or seed pack sales
 * @param {Object} options
 * @param {number} options.packCount - Number of packs purchased
 * @param {number} options.gemCostPerPack - Gems cost per pack (Default 500 Gems for SSP)
 * @param {number} options.gemRate - Gems rate per 1 WL (e.g. 1500 gems = 1 WL)
 * @param {number} options.seedsPerPack - Seeds obtained per pack (Default 149 for SSP)
 * @param {number} options.seedRatePerWl - How many seeds sold per 1 WL (e.g. 149 seeds = 1 WL)
 * @param {number} [options.directBuyCostWl] - Direct buy cost in WL if bought with WL instead of Gems
 */
export function calculateSspProfit({
  packCount = 1,
  gemCostPerPack = 500,
  gemRate = 1500, // 1500 gems per WL
  seedsPerPack = 149,
  seedRatePerWl = 149, // 149 seeds / 1 WL
  directBuyCostWl = 0
}) {
  const totalSeeds = packCount * seedsPerPack;
  const totalGems = packCount * gemCostPerPack;
  
  // Cost calculation
  let costInWl = 0;
  if (directBuyCostWl > 0) {
    costInWl = directBuyCostWl;
  } else if (gemRate > 0) {
    costInWl = totalGems / gemRate;
  }

  // Revenue calculation: totalSeeds / seedRatePerWl
  const revenueInWl = seedRatePerWl > 0 ? totalSeeds / seedRatePerWl : 0;
  const netProfitWl = revenueInWl - costInWl;
  const marginPercent = costInWl > 0 ? (netProfitWl / costInWl) * 100 : 0;

  return {
    totalSeeds,
    totalGems,
    costInWl: Math.round(costInWl * 100) / 100,
    revenueInWl: Math.round(revenueInWl * 100) / 100,
    netProfitWl: Math.round(netProfitWl * 100) / 100,
    marginPercent: Math.round(marginPercent * 10) / 10,
    costBreakdown: wlToBreakdown(costInWl),
    revenueBreakdown: wlToBreakdown(revenueInWl),
    profitBreakdown: wlToBreakdown(netProfitWl)
  };
}

/**
 * Formats numbers nicely with Indonesian locale
 */
export function formatNum(val, decimals = 2) {
  if (val === undefined || val === null || isNaN(val)) return '0';
  return Number(val).toLocaleString('id-ID', {
    maximumFractionDigits: decimals
  });
}

/**
 * Formats a number as Indonesian Rupiah (IDR)
 * @param {number} amount
 * @returns {string} e.g. "Rp 400.000"
 */
export function formatRupiah(amount) {
  if (isNaN(amount)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Math.round(amount));
}


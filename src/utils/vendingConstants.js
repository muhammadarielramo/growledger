/**
 * Growtopia Vending Machine Constants & Rules
 * Implements official game limits, anti-scam precautions, and system messages.
 */

export const VEND_CONSTANTS = {
  // Limits
  MAX_ITEM_CAPACITY: 5199, // Official Growtopia max item limit
  MAX_LOCK_CAPACITY: 1000000, // 1,000,000 World Locks
  MAX_PRICE_WL: 20000, // 20,000 World Locks (200 DLs)
  MIN_PRICE_WL: 0,
  WARM_UP_SECONDS: 15, // 15 seconds warm up when item placed
  DIGIVEND_UPGRADE_COST_GEMS: 4000, // 4,000 Gems for DigiVend upgrade

  // Exact Growtopia Error & System Messages
  MESSAGES: {
    CANT_AFFORD: "You can't afford that many!",
    NOT_ENOUGH_STOCK: "There aren't enough available to fulfill your order!",
    NEGATIVE_QTY: "NEGATIVE, DOES NOT COMPUTE",
    SILLY_PRICE: "Well, that's a silly price.",
    MAX_LOCKS_REACHED: "The Machine can't hold that many locks!",
    EMPTY_BEFORE_SMASH: "Empty the machine before smashing it!",
    NO_LOCKS_IN_VEND: "No no no!",
    NO_FISH_IN_VEND: "Fish would rot in a Vending Machine.",
    MUST_BE_IN_FRONT: "One needs to be directly in front of a Vending Machine to be able to purchase its items.",
    PUBLIC_AREA_BUY_BLOCKED: "One cannot purchase anything from a Vending Machine placed in a locked area made public.",
    PUBLIC_AREA_BREAK_BLOCKED: "One cannot break a Vending Machine placed in a public locked area either.",
    WARMING_UP: "The Vending Machine is warming up! Please wait a few moments."
  }
};

// Known Lock Item Names
const LOCK_NAMES = [
  'world lock',
  'diamond lock',
  'blue gem lock',
  'small lock',
  'big lock',
  'huge lock',
  'builder\'s lock',
  'builders lock',
  'royal lock',
  'emerald lock',
  'ruby lock',
  'robotic lock',
  'golden lock'
];

/**
 * Checks if an item is a lock that cannot be placed inside a Vending Machine.
 */
export function isLockItem(itemName = '') {
  if (!itemName) return false;
  const lower = itemName.toLowerCase().trim();
  return LOCK_NAMES.some(lock => lower === lock || lower.includes(' lock'));
}

/**
 * Checks if an item is a fish item that cannot be placed inside a Vending Machine.
 */
export function isFishItem(itemName = '', category = '') {
  if (!itemName) return false;
  const nameLower = itemName.toLowerCase().trim();
  const catLower = (category || '').toLowerCase().trim();

  if (catLower.includes('fish') || catLower === 'fishes') return true;

  const fishKeywords = [
    'fish',
    'catfish',
    'salmon',
    'tuna',
    'bass',
    'marlin',
    'trout',
    'guppy',
    'clownfish',
    'shark',
    'piranha',
    'cod',
    'carp',
    'swordfish',
    'sunfish',
    'blowfish',
    'flounder',
    'anglerfish'
  ];

  return fishKeywords.some(kw => nameLower.includes(kw));
}

/**
 * Validates item placement when adding or editing a vending item.
 * @returns {{ isValid: boolean, error?: string }}
 */
export function validateItemPlacement(itemName = '', category = '') {
  if (isLockItem(itemName)) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.NO_LOCKS_IN_VEND };
  }
  if (isFishItem(itemName, category)) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.NO_FISH_IN_VEND };
  }
  return { isValid: true };
}

/**
 * Validates price in WL (must be between 0 and 20,000 WL).
 * @returns {{ isValid: boolean, error?: string }}
 */
export function validatePrice(priceWl) {
  const p = parseFloat(priceWl);
  if (isNaN(p) || p < VEND_CONSTANTS.MIN_PRICE_WL || p > VEND_CONSTANTS.MAX_PRICE_WL) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.SILLY_PRICE };
  }
  return { isValid: true };
}

/**
 * Validates smashing/deleting a vending machine.
 * @returns {{ canSmash: boolean, error?: string }}
 */
export function validateSmash(stock, isPublicArea = false) {
  if (isPublicArea) {
    return { canSmash: false, error: VEND_CONSTANTS.MESSAGES.PUBLIC_AREA_BREAK_BLOCKED };
  }
  const s = parseInt(stock) || 0;
  if (s > 0) {
    return { canSmash: false, error: VEND_CONSTANTS.MESSAGES.EMPTY_BEFORE_SMASH };
  }
  return { canSmash: true };
}

/**
 * Parses targetSellRate string into structured pricing information.
 * Supports both Growtopia pricing modes:
 * - Mode A: "World Locks per Item" (e.g. "2 WL/item", "2 WL per item", "2 WL", "2")
 * - Mode B: "Items per World Lock" (e.g. "149/1 WL", "149 items per WL", "149/1", "200/1 WL")
 * - Mode C: "Ratio Batch" (e.g. "5/2 WL" -> 5 items for 2 WL)
 * 
 * @param {string} rateStr 
 * @returns {{ mode: 'WL_PER_ITEM' | 'ITEMS_PER_WL', itemsPerBatch: number, wlPerBatch: number, unitPriceWl: number, formattedRate: string, calculateCost: (qty: number) => number }}
 */
export function parseSellRate(rateStr = '') {
  const trimmed = (rateStr || '').trim();

  // Pattern 1: "2 WL/item" or "2 WL per item" or "2/item"
  const wlPerItemMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(?:WL|wl)?\s*(?:\/|\s*per\s*)\s*item/i);
  if (wlPerItemMatch) {
    const wl = parseFloat(wlPerItemMatch[1]) || 1;
    return {
      mode: 'WL_PER_ITEM',
      itemsPerBatch: 1,
      wlPerBatch: wl,
      unitPriceWl: wl,
      formattedRate: `${wl} WL / item`,
      calculateCost: (qty) => Math.round((qty * wl) * 100) / 100
    };
  }

  // Pattern 2: "149 items/WL" or "149 items per WL" or "149 items per World Lock"
  const itemsPerWlWordMatch = trimmed.match(/^(\d+)\s*(?:items?|seeds?)?\s*(?:\/|\s*per\s*)\s*(?:WL|World Lock|wl)/i);
  if (itemsPerWlWordMatch) {
    const items = parseInt(itemsPerWlWordMatch[1]) || 1;
    return {
      mode: 'ITEMS_PER_WL',
      itemsPerBatch: items,
      wlPerBatch: 1,
      unitPriceWl: 1 / items,
      formattedRate: `${items} / 1 WL`,
      calculateCost: (qty) => Math.round((qty / items) * 100) / 100
    };
  }

  // Pattern 3: Ratio "149/1 WL" or "149/1" or "5/2 WL"
  const ratioMatch = trimmed.match(/^(\d+)\s*\/\s*(\d+(?:\.\d+)?)\s*(?:WL|wl)?/i);
  if (ratioMatch) {
    const items = parseInt(ratioMatch[1]) || 1;
    const wl = parseFloat(ratioMatch[2]) || 1;
    const isSingleItem = items === 1;
    return {
      mode: isSingleItem ? 'WL_PER_ITEM' : 'ITEMS_PER_WL',
      itemsPerBatch: items,
      wlPerBatch: wl,
      unitPriceWl: wl / items,
      formattedRate: isSingleItem ? `${wl} WL / item` : `${items} / ${wl} WL`,
      calculateCost: (qty) => Math.round(((qty * wl) / items) * 100) / 100
    };
  }

  // Pattern 4: Single number with WL, e.g. "2 WL" or "10 WL" or "2"
  const singleNumberMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(?:WL|wl)?$/i);
  if (singleNumberMatch) {
    const val = parseFloat(singleNumberMatch[1]) || 1;
    // By convention in Growtopia: if someone types "2 WL", it means 2 WL per item
    return {
      mode: 'WL_PER_ITEM',
      itemsPerBatch: 1,
      wlPerBatch: val,
      unitPriceWl: val,
      formattedRate: `${val} WL / item`,
      calculateCost: (qty) => Math.round((qty * val) * 100) / 100
    };
  }

  // Fallback default
  return {
    mode: 'ITEMS_PER_WL',
    itemsPerBatch: 1,
    wlPerBatch: 1,
    unitPriceWl: 1,
    formattedRate: rateStr || '1 / 1 WL',
    calculateCost: (qty) => Math.round(qty * 100) / 100
  };
}

/**
 * Validates a purchase request from a Vending Machine.
 */
export function validatePurchase({
  buyQty,
  stock,
  totalCostWl,
  buyerWlBalance = Infinity,
  currentWlInVend = 0,
  isPublicArea = false,
  isWarmingUp = false,
  isInFront = true
}) {
  const qty = parseInt(buyQty);

  if (isNaN(qty)) {
    return { isValid: false, error: "Please enter a valid quantity." };
  }

  if (qty < 0) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.NEGATIVE_QTY };
  }

  if (qty === 0) {
    return { isValid: false, error: "Default quantity is 0. Please specify how many items to buy." };
  }

  if (!isInFront) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.MUST_BE_IN_FRONT };
  }

  if (isPublicArea) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.PUBLIC_AREA_BUY_BLOCKED };
  }

  if (isWarmingUp) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.WARMING_UP };
  }

  const s = parseInt(stock) || 0;
  if (qty > s) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.NOT_ENOUGH_STOCK };
  }

  if (buyerWlBalance < totalCostWl) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.CANT_AFFORD };
  }

  if ((currentWlInVend + totalCostWl) > VEND_CONSTANTS.MAX_LOCK_CAPACITY) {
    return { isValid: false, error: VEND_CONSTANTS.MESSAGES.MAX_LOCKS_REACHED };
  }

  return { isValid: true };
}

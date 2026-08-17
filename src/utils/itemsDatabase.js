/**
 * Growtopia Items Database Catalog
 * Contains full catalog of 9,000+ Growtopia items fetched from Growtopia Fandom Wiki.
 */

import ALL_ITEMS from '../data/growtopia_all_items.json';

export const DEFAULT_ITEMS_CATALOG = ALL_ITEMS;

const ITEMS_STORAGE_KEY = 'growledger_custom_items';

/**
 * Gets active items catalog (wiki items + user custom items)
 */
export function getItemsCatalog() {
  try {
    const customData = localStorage.getItem(ITEMS_STORAGE_KEY);
    const customItems = customData ? JSON.parse(customData) : [];
    return [...customItems, ...ALL_ITEMS];
  } catch (e) {
    return ALL_ITEMS;
  }
}

/**
 * Saves a new custom item to user database
 */
export function saveCustomItem(item) {
  try {
    const customData = localStorage.getItem(ITEMS_STORAGE_KEY);
    const customItems = customData ? JSON.parse(customData) : [];
    const updated = [item, ...customItems];
    localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(updated));
    return getItemsCatalog();
  } catch (e) {
    console.error('Failed to save custom item:', e);
    return getItemsCatalog();
  }
}

/**
 * Searches items in catalog by query string
 */
export function searchItemsCatalog(query) {
  const catalog = getItemsCatalog();
  if (!query || !query.trim()) return catalog.slice(0, 100);
  const q = query.toLowerCase().trim();
  return catalog.filter(item => 
    item.name.toLowerCase().includes(q) ||
    (item.category && item.category.toLowerCase().includes(q))
  );
}

/**
 * LocalStorage Data Manager for GrowLedger
 * Multi-World Support (KGGGM, Farms, Shops, etc.)
 */

const STORAGE_KEYS = {
  TRANSACTIONS: 'growledger_transactions',
  INVENTORY: 'growledger_inventory',
  WORLDS: 'growledger_worlds',
  SETTINGS: 'growledger_settings',
  ACTIVE_WORLD: 'growledger_active_world'
};

// Initial default data
const INITIAL_TRANSACTIONS = [];

// Initial Vending Machines for world KGGGM
const INITIAL_INVENTORY = [
  {
    id: 'vend-1',
    world: 'KGGGM',
    vendNumber: 1,
    location: 'Vending #1 (Main Entrance)',
    itemName: 'Small Seed Pack (SSP)',
    category: 'Seed Pack',
    stock: 1490, // 10 packs worth of seeds
    capacity: 5199, // Official Growtopia max capacity
    costPerUnitWl: 0.0022, // ~0.33 WL per 149 seeds
    targetSellRate: '149/1 WL',
    wlEarned: 10.0, // 10 WL sitting in vend lock slot
    lastRestocked: new Date().toISOString().split('T')[0],
    isDigiVend: false,
    isPublicArea: false,
    notes: 'Penjualan utama seed SSP (149 seeds / 1 WL)'
  },
  {
    id: 'vend-2',
    world: 'KGGGM',
    vendNumber: 2,
    location: 'Vending #2 (Aisle A)',
    itemName: 'Dirt Seed',
    category: 'Basic Seeds',
    stock: 4500,
    capacity: 5199,
    costPerUnitWl: 0.001,
    targetSellRate: '200/1 WL',
    wlEarned: 5.0,
    lastRestocked: new Date().toISOString().split('T')[0],
    isDigiVend: false,
    isPublicArea: false,
    notes: 'Stok murah meriah'
  },
  {
    id: 'vend-3',
    world: 'KGGGM',
    vendNumber: 3,
    location: 'Vending #3 (Aisle A)',
    itemName: 'Cave Background Seed',
    category: 'Basic Seeds',
    stock: 1200,
    capacity: 5199,
    costPerUnitWl: 0.005,
    targetSellRate: '100/1 WL',
    wlEarned: 0.0,
    lastRestocked: new Date().toISOString().split('T')[0],
    isDigiVend: false,
    isPublicArea: false,
    notes: 'Stok benih gua'
  },
  {
    id: 'vend-4',
    world: 'KGGGM',
    vendNumber: 4,
    location: 'Vending #4 (Storage Corner)',
    itemName: 'Door Seed',
    category: 'Basic Seeds',
    stock: 0,
    capacity: 5199,
    costPerUnitWl: 0.01,
    targetSellRate: '50/1 WL',
    wlEarned: 0.0,
    lastRestocked: '2026-08-10',
    isDigiVend: false,
    isPublicArea: false,
    notes: 'Stok habis - menampilkan tanda OUT OF ORDER!'
  }
];

const INITIAL_WORLDS = [
  { id: 'w-kgggm', name: 'KGGGM', type: 'Vending World Store', owner: 'Self', lockType: 'World Lock' }
];

const INITIAL_SETTINGS = {
  mainWorld: 'KGGGM',
  gemToWlRate: 1500,
  sspPriceGems: 500,
  sspSeedYield: 149,
  theme: 'dark'
};

export function getStoredTransactions() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : INITIAL_TRANSACTIONS;
  } catch (e) {
    return INITIAL_TRANSACTIONS;
  }
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (e) {
    console.error('Failed to save transactions:', e);
  }
}

export function getStoredInventory() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.INVENTORY);
    if (!data) return INITIAL_INVENTORY;
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_INVENTORY;
    }
    return parsed.map(item => ({
      ...item,
      capacity: Math.min(parseInt(item.capacity) || 5199, 5199),
      stock: Math.min(parseInt(item.stock) || 0, 5199)
    }));
  } catch (e) {
    return INITIAL_INVENTORY;
  }
}

export function saveInventory(inventory) {
  try {
    localStorage.setItem(STORAGE_KEYS.INVENTORY, JSON.stringify(inventory));
  } catch (e) {
    console.error('Failed to save inventory:', e);
  }
}

export function getStoredWorlds() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.WORLDS);
    if (!data) return INITIAL_WORLDS;
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_WORLDS;
    }
    return parsed;
  } catch (e) {
    return INITIAL_WORLDS;
  }
}

export function saveWorlds(worlds) {
  try {
    localStorage.setItem(STORAGE_KEYS.WORLDS, JSON.stringify(worlds));
  } catch (e) {
    console.error('Failed to save worlds:', e);
  }
}

export function getStoredActiveWorld() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ACTIVE_WORLD);
    return data || 'KGGGM';
  } catch (e) {
    return 'KGGGM';
  }
}

export function saveActiveWorld(worldName) {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_WORLD, worldName);
  } catch (e) {
    console.error('Failed to save active world:', e);
  }
}

export function getStoredSettings() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  } catch (e) {
    return INITIAL_SETTINGS;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}


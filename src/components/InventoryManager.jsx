import React, { useState, useEffect } from 'react';
import {
  Store,
  Plus,
  PackageCheck,
  AlertCircle,
  Edit2,
  Trash2,
  RefreshCw,
  Coins,
  CheckCircle,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Lock,
  Clock,
  Zap,
  Info,
  ShieldCheck,
  RotateCcw,
  Search,
  X
} from 'lucide-react';
import { wlToBreakdown, formatNum } from '../utils/currency';
import {
  VEND_CONSTANTS,
  validateItemPlacement,
  validatePrice,
  validateSmash,
  parseSellRate
} from '../utils/vendingConstants';
import ItemSelectDropdown from './ItemSelectDropdown';
import GrowtopiaDialogModal from './GrowtopiaDialogModal';
import GrowtopiaShoutBanner from './GrowtopiaShoutBanner';
import VendPurchaseModal from './VendPurchaseModal';
import DigiVendUpgradeModal from './DigiVendUpgradeModal';
import { getJakartaDateString } from '../utils/date';

export default function InventoryManager({
  inventory,
  worlds = [],
  activeWorld = 'KGGGM',
  onSelectWorld,
  onOpenWorldManager,
  onSaveInventory,
  onAddTransaction
}) {
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingVend, setEditingVend] = useState(null);
  const [restockModalItem, setRestockModalItem] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  
  // Interactive Modals
  const [purchaseModalItem, setPurchaseModalItem] = useState(null);
  const [upgradeModalItem, setUpgradeModalItem] = useState(null);
  const [growtopiaDialog, setGrowtopiaDialog] = useState(null);
  const [confirmSmashItem, setConfirmSmashItem] = useState(null);
  const [activeShout, setActiveShout] = useState(null);

  // Warm-up countdowns state: { [vendId]: secondsRemaining }
  const [warmUpTimers, setWarmUpTimers] = useState({});

  // Simulated buyer wallet balance (in WL)
  const [buyerWalletWl, setBuyerWalletWl] = useState(500);

  // Pricing Mode Form States (Growtopia Official: World Locks per Item vs Items per World Lock)
  const [pricingMode, setPricingMode] = useState('ITEMS_PER_WL');
  const [wlPerItemVal, setWlPerItemVal] = useState('');
  const [itemsPerWlVal, setItemsPerWlVal] = useState('');

  const effectiveWorld = (activeWorld && activeWorld !== 'ALL') ? activeWorld : (worlds[0]?.name || 'KGGGM');
  const isAllWorlds = activeWorld === 'ALL';

  // Dynamic inventory items filtered for current active world (or all)
  const currentWorldItems = isAllWorlds 
    ? inventory 
    : inventory.filter(item => (item.world || 'KGGGM') === activeWorld);

  const activeWorldData = worlds.find(w => w.name === activeWorld) || {
    name: isAllWorlds ? 'Semua World' : activeWorld,
    type: isAllWorlds ? 'Akumulasi Seluruh Vending' : 'Vending World Store',
    lockType: 'World Lock',
    owner: 'Self'
  };

  // Compute total stats for current active world
  const totalVends = currentWorldItems.length;
  const totalStockCount = currentWorldItems.reduce((acc, curr) => acc + (parseInt(curr.stock) || 0), 0);
  const totalWlEarnedInVends = currentWorldItems.reduce((acc, curr) => acc + (parseFloat(curr.wlEarned) || 0), 0);
  const outOfStockCount = currentWorldItems.filter(i => (parseInt(i.stock) || 0) === 0).length;
  const lowStockCount = currentWorldItems.filter(i => {
    const s = parseInt(i.stock) || 0;
    const c = parseInt(i.capacity) || VEND_CONSTANTS.MAX_ITEM_CAPACITY;
    return s > 0 && (s / c) < 0.2;
  }).length;
  const digiVendCount = currentWorldItems.filter(i => i.isDigiVend).length;

  // Search query for Vending Machines list
  const [searchQuery, setSearchQuery] = useState('');

  // Filtered Vends with Status & Search Query
  const filteredVends = currentWorldItems.filter(item => {
    // 1. Status Filter
    const s = parseInt(item.stock) || 0;
    const c = parseInt(item.capacity) || VEND_CONSTANTS.MAX_ITEM_CAPACITY;
    let matchesStatus = true;
    if (filterStatus === 'OUT') matchesStatus = s === 0;
    else if (filterStatus === 'LOW') matchesStatus = s > 0 && (s / c) < 0.2;
    else if (filterStatus === 'READY') matchesStatus = (s / c) >= 0.2;

    if (!matchesStatus) return false;

    // 2. Search Query Filter (Item Name, Category, Location, Sell Rate, Notes)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (item.itemName || '').toLowerCase().includes(q);
      const matchCat = (item.category || '').toLowerCase().includes(q);
      const matchLoc = (item.location || '').toLowerCase().includes(q);
      const matchRate = (item.targetSellRate || '').toLowerCase().includes(q);
      const matchNotes = (item.notes || '').toLowerCase().includes(q);
      const matchWorld = (item.world || '').toLowerCase().includes(q);
      return matchName || matchCat || matchLoc || matchRate || matchNotes || matchWorld;
    }

    return true;
  });

  // Modal Form State
  const [formData, setFormData] = useState({
    world: effectiveWorld,
    vendNumber: totalVends + 1,
    location: `Vending #${totalVends + 1}`,
    itemName: 'Small Seed Pack (SSP)',
    category: 'Seed Pack',
    stock: 1490,
    capacity: VEND_CONSTANTS.MAX_ITEM_CAPACITY,
    costPerUnitWl: 0.0022,
    targetSellRate: '149/1 WL',
    wlEarned: 0,
    isDigiVend: false,
    isPublicArea: false,
    notes: ''
  });

  // Timer tick for 15-second warm up counters
  useEffect(() => {
    const interval = setInterval(() => {
      setWarmUpTimers(prev => {
        const next = { ...prev };
        let hasActive = false;
        Object.keys(next).forEach(id => {
          if (next[id] > 1) {
            next[id] -= 1;
            hasActive = true;
          } else if (next[id] === 1) {
            delete next[id];
          }
        });
        return hasActive || Object.keys(prev).length > 0 ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const triggerWarmUp = (vendId) => {
    setWarmUpTimers(prev => ({
      ...prev,
      [vendId]: VEND_CONSTANTS.WARM_UP_SECONDS
    }));
  };

  const handleOpenAdd = () => {
    setEditingVend(null);
    setPricingMode('ITEMS_PER_WL');
    setWlPerItemVal('');
    setItemsPerWlVal('');
    setFormData({
      world: effectiveWorld,
      vendNumber: totalVends + 1,
      location: `Vending #${totalVends + 1}`,
      itemName: '',
      category: 'General',
      stock: '',
      capacity: VEND_CONSTANTS.MAX_ITEM_CAPACITY,
      costPerUnitWl: 0,
      targetSellRate: '',
      wlEarned: 0,
      isDigiVend: false,
      isPublicArea: false,
      notes: ''
    });
    setShowAddModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingVend(item);
    const parsed = parseSellRate(item.targetSellRate);
    if (parsed.mode === 'WL_PER_ITEM') {
      setPricingMode('WL_PER_ITEM');
      setWlPerItemVal(String(parsed.wlPerBatch || ''));
      setItemsPerWlVal('');
    } else {
      setPricingMode('ITEMS_PER_WL');
      setItemsPerWlVal(String(parsed.itemsPerBatch || ''));
      setWlPerItemVal('');
    }

    setFormData({
      ...item,
      capacity: item.capacity || VEND_CONSTANTS.MAX_ITEM_CAPACITY
    });
    setShowAddModal(true);
  };

  // Save Vending with Growtopia Rules & Validations
  const handleSaveVend = (e) => {
    e.preventDefault();
    if (!formData.itemName.trim()) return;

    // Construct sell rate based on selected Growtopia Pricing Mode
    let generatedSellRate = '';
    let priceCheckVal = 1;
    if (pricingMode === 'WL_PER_ITEM') {
      const wl = parseFloat(wlPerItemVal) || 1;
      generatedSellRate = `${wl} WL / item`;
      priceCheckVal = wl;
    } else {
      // Items per World Lock: Always fixed to 1 WL
      const items = parseInt(itemsPerWlVal) || 1;
      generatedSellRate = `${items}/1 WL`;
      priceCheckVal = 1;
    }

    // 1. Validate Item Placement (Lock items: "No no no!", Fish: "Fish would rot in a Vending Machine.")
    const itemValidation = validateItemPlacement(formData.itemName, formData.category);
    if (!itemValidation.isValid) {
      setGrowtopiaDialog({
        isOpen: true,
        title: "Vending Machine",
        message: itemValidation.error,
        type: "warning"
      });
      return;
    }

    // 2. Validate Price (Must be 0 to 20,000 WL; otherwise "Well, that's a silly price.")
    const priceValidation = validatePrice(priceCheckVal);
    if (!priceValidation.isValid) {
      setGrowtopiaDialog({
        isOpen: true,
        title: "Vending Machine",
        message: priceValidation.error,
        type: "warning"
      });
      return;
    }

    // 3. Validate Stock & Capacity (Max 5,199)
    const stockVal = Math.min(parseInt(formData.stock) || 0, VEND_CONSTANTS.MAX_ITEM_CAPACITY);
    const capVal = Math.min(parseInt(formData.capacity) || VEND_CONSTANTS.MAX_ITEM_CAPACITY, VEND_CONSTANTS.MAX_ITEM_CAPACITY);

    const isNew = !editingVend;
    const vendId = editingVend ? editingVend.id : 'vend-' + Date.now();

    const targetWorld = formData.world || effectiveWorld;

    const vendToSave = {
      ...formData,
      id: vendId,
      world: targetWorld,
      targetSellRate: generatedSellRate,
      stock: stockVal,
      capacity: capVal,
      lastRestocked: new Date().toISOString().split('T')[0]
    };

    if (editingVend) {
      onSaveInventory(inventory.map(i => i.id === editingVend.id ? vendToSave : i));
    } else {
      onSaveInventory([...inventory, vendToSave]);
    }

    // 4. Trigger 15-second Warm-Up when item placed inside
    triggerWarmUp(vendId);

    // 5. Broadcast Price Shoutout: When player changes price, shout out the price of the item
    setActiveShout({
      player: `${targetWorld} Owner`,
      itemName: formData.itemName,
      priceRate: generatedSellRate
    });

    setShowAddModal(false);
    setEditingVend(null);
  };

  // Smash / Delete Vending with Growtopia Rule: "Empty the machine before smashing it!"
  const handleDeleteVend = (item) => {
    const smashValidation = validateSmash(item.stock, item.isPublicArea);
    if (!smashValidation.canSmash) {
      setGrowtopiaDialog({
        isOpen: true,
        title: "Vending Machine",
        message: smashValidation.error,
        type: "warning"
      });
      return;
    }

    setConfirmSmashItem(item);
  };

  // Reset to 4 official default vending machines
  const handleResetToDefault = () => {
    const defaultVends = [
      {
        id: 'vend-1',
        world: 'KGGGM',
        vendNumber: 1,
        location: 'Vending #1 (Main Entrance)',
        itemName: 'Small Seed Pack (SSP)',
        category: 'Seed Pack',
        stock: 1490,
        capacity: 5199,
        costPerUnitWl: 0.0022,
        targetSellRate: '149/1 WL',
        wlEarned: 10.0,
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
    onSaveInventory(defaultVends);
    setGrowtopiaDialog({
      isOpen: true,
      title: "Store Reset",
      message: "Berhasil memuat ulang 4 Vending Machine standar di World KGGGM sesuai ketentuan resmi Growtopia (5.199 items cap)!",
      type: "info"
    });
  };

  // Collect World Locks from machine
  const handleCollectWl = (vendId) => {
    const item = inventory.find(i => i.id === vendId);
    const earned = item?.wlEarned || 0;
    if (earned <= 0) return;

    const updated = inventory.map(i => {
      if (i.id === vendId) {
        return { ...i, wlEarned: 0 };
      }
      return i;
    });

    onSaveInventory(updated);
    setGrowtopiaDialog({
      isOpen: true,
      title: "Collected Locks",
      message: `Berhasil mengumpulkan ${earned} World Locks dari ${item.location || 'Vending Machine'}! Icon lock kembali berwarna hitam.`,
      type: "info"
    });
  };

  // Handle Empty Stock (Kosongkan Stok Vending Machine)
  const handleEmptyStock = (vendId) => {
    const targetItem = inventory.find(i => i.id === vendId);
    const updated = inventory.map(item => {
      if (item.id === vendId) {
        return {
          ...item,
          stock: 0,
          lastRestocked: new Date().toISOString().split('T')[0]
        };
      }
      return item;
    });

    onSaveInventory(updated);
    setRestockModalItem(null);
    setRestockQty('0');
    setGrowtopiaDialog({
      isOpen: true,
      title: "Stock Emptied",
      message: `Stok ${targetItem ? targetItem.itemName : 'Vending Machine'} berhasil dikosongkan menjadi 0 unit (Status: OUT OF ORDER).`,
      type: "info"
    });
  };

  // Restock Vending with 5,199 Max Limit & 15s Warm-up
  const handleRestockSubmit = (e) => {
    e.preventDefault();
    if (!restockModalItem) return;

    const newStockVal = Math.min(Math.max(0, parseInt(restockQty) || 0), VEND_CONSTANTS.MAX_ITEM_CAPACITY);
    const current = parseInt(restockModalItem.stock) || 0;

    const updated = inventory.map(item => {
      if (item.id === restockModalItem.id) {
        return {
          ...item,
          stock: newStockVal,
          lastRestocked: new Date().toISOString().split('T')[0]
        };
      }
      return item;
    });

    onSaveInventory(updated);

    // If new stock was added (increased), trigger 15-second warm up
    if (newStockVal > current) {
      triggerWarmUp(restockModalItem.id);
    }

    setRestockModalItem(null);
    setRestockQty('');
  };

  // Upgrade to DigiVend Machine (PAW 2020 confirmation)
  const handleConfirmDigiVendUpgrade = (vendId) => {
    const updated = inventory.map(item => {
      if (item.id === vendId) {
        return {
          ...item,
          isDigiVend: true
        };
      }
      return item;
    });

    onSaveInventory(updated);
    setGrowtopiaDialog({
      isOpen: true,
      title: "DigiVend Upgrade Success!",
      message: "Vending Machine berhasil di-upgrade menjadi DigiVend Machine™ seharga 4.000 Gems!",
      type: "info"
    });
  };

  // Handle Customer Purchase Simulation
  const handleCompletePurchase = (purchaseData) => {
    const { vendId, quantity, totalCostWl, itemName, unitRate, world } = purchaseData;

    // Update inventory stock and wlEarned
    const updated = inventory.map(item => {
      if (item.id === vendId) {
        const newStock = Math.max(0, (parseInt(item.stock) || 0) - quantity);
        const newWl = Math.min((parseFloat(item.wlEarned) || 0) + totalCostWl, VEND_CONSTANTS.MAX_LOCK_CAPACITY);
        return {
          ...item,
          stock: newStock,
          wlEarned: newWl
        };
      }
      return item;
    });

    onSaveInventory(updated);

    // Update simulated buyer wallet balance
    setBuyerWalletWl(prev => Math.max(0, Math.round((prev - totalCostWl) * 100) / 100));

    // Automatically record transaction into Ledger
    if (onAddTransaction) {
      const newTx = {
        id: 'tx-vend-' + Date.now(),
        date: getJakartaDateString(),
        world: world || 'KGGGM',
        itemName: itemName,
        type: 'SELL',
        quantity: quantity,
        unitRate: unitRate,
        buyCostWl: 0,
        sellRevenueWl: totalCostWl,
        netProfitWl: totalCostWl,
        notes: `Penjualan ${quantity}x ${itemName} melalui Vending Machine (${unitRate})`,
        status: 'COMPLETED'
      };
      onAddTransaction(newTx);
    }

    setGrowtopiaDialog({
      isOpen: true,
      title: "Trade Completed",
      message: `Transaksi Berhasil! Anda membeli ${quantity.toLocaleString()} ${itemName} seharga ${totalCostWl} WL. Kunci tersimpan di vending dan dicatat ke Ledger!`,
      type: "info"
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      
      {/* Price Shoutout Broadcast Banner */}
      <GrowtopiaShoutBanner shout={activeShout} onClear={() => setActiveShout(null)} />

      {/* World Store Banner Header */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          padding: '1.75rem',
          position: 'relative'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              <div className="tag-badge tag-world" style={{ fontSize: '0.85rem' }}>
                <Store size={14} />
                <span>{isAllWorlds ? 'GLOBAL OVERVIEW' : 'WORLD STORE'}</span>
              </div>
              <div className="tag-badge" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', border: '1px solid rgba(245, 158, 11, 0.3)', fontSize: '0.85rem' }}>
                <ShieldCheck size={14} />
                <span>{isAllWorlds ? 'SEMUA WORLD AKTIF' : (activeWorldData.owner ? `OWNER: ${activeWorldData.owner.toUpperCase()}` : 'OWNER CONTROLLED')}</span>
              </div>
            </div>

            <h1 style={{ fontSize: '1.8rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span>WORLD: {isAllWorlds ? 'SEMUA WORLD' : activeWorldData.name}</span>
              <span className="mono" style={{ fontSize: '0.9rem', color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.15)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                {isAllWorlds ? 'MULTI-STORE' : (activeWorldData.type || 'ONLINE STORE')}
              </span>
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              {isAllWorlds 
                ? 'Organisasi & Pemantauan Stok Vending Machine di Seluruh World Anda'
                : `Organisasi & Pemantauan Stok Vending Machine di World ${activeWorldData.name}`}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={16} />
              <span>Tambah Vending Machine</span>
            </button>
          </div>
        </div>

        {/* Quick Summary Metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          <div className="calc-result-box">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL VENDING MACHINE</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>
              {totalVends} Unit
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {digiVendCount > 0 ? `${digiVendCount} DigiVend Upgrade` : (isAllWorlds ? 'Semua World' : `World ${activeWorldData.name}`)}
            </span>
          </div>

          <div className="calc-result-box">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL STOK ITEM & SEEDS</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-dl-light)' }}>
              {totalStockCount.toLocaleString()} unit
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Batas Maks per Slot: 5.199
            </span>
          </div>

          <div className="calc-result-box">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>LOCK TERSIMPAN DI VENDING</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-wl-light)' }}>
              {wlToBreakdown(totalWlEarnedInVends).formatted}
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Maks Kapasitas: 1.000.000 WL
            </span>
          </div>

          <div className="calc-result-box">
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>STATUS STOK & TANDA</span>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem', flexWrap: 'wrap' }}>
              {outOfStockCount > 0 && (
                <span className="tag-badge tag-buy" style={{ fontSize: '0.8rem' }}>
                  {outOfStockCount} OUT OF ORDER
                </span>
              )}
              {lowStockCount > 0 && (
                <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.8rem', border: '1px solid rgba(245, 158, 11, 0.3)', fontWeight: 700 }}>
                  {lowStockCount} Tipis
                </span>
              )}
              {outOfStockCount === 0 && lowStockCount === 0 && (
                <span className="tag-badge tag-sell" style={{ fontSize: '0.8rem' }}>
                  Semua Stok Aman
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar & Filter Tabs Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: '#fff', margin: 0 }}>
            Daftar Vending Machine {isAllWorlds ? 'di Semua World' : `di World ${activeWorldData.name}`} ({filteredVends.length})
          </h2>
          {searchQuery && (
            <span style={{ fontSize: '0.75rem', color: 'var(--color-dl-light)', display: 'block', marginTop: '0.2rem' }}>
              Hasil pencarian: "<strong>{searchQuery}</strong>" ({filteredVends.length} ditemukan)
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Live Search Input */}
          <div style={{ position: 'relative', minWidth: '220px' }}>
            <Search size={15} color="var(--text-dim)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Cari barang / lokasi..."
              className="form-input"
              style={{ paddingLeft: '2.2rem', paddingRight: searchQuery ? '2rem' : '0.75rem', paddingTop: '0.4rem', paddingBottom: '0.4rem', fontSize: '0.82rem', borderRadius: 'var(--radius-full)', background: 'rgba(10, 14, 23, 0.7)' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '0.6rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '0.2rem' }}
                title="Hapus pencarian"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', background: 'rgba(10, 14, 23, 0.6)', padding: '0.25rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--border-subtle)', flexWrap: 'wrap' }}>
            <button
              className={`tab-btn ${filterStatus === 'ALL' ? 'active' : ''}`}
              onClick={() => setFilterStatus('ALL')}
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
            >
              Semua ({totalVends})
            </button>
            <button
              className={`tab-btn ${filterStatus === 'READY' ? 'active' : ''}`}
              onClick={() => setFilterStatus('READY')}
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
            >
              Stok Ready
            </button>
            <button
              className={`tab-btn ${filterStatus === 'LOW' ? 'active' : ''}`}
              onClick={() => setFilterStatus('LOW')}
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
            >
              Stok Tipis ({lowStockCount})
            </button>
            <button
              className={`tab-btn ${filterStatus === 'OUT' ? 'active' : ''}`}
              onClick={() => setFilterStatus('OUT')}
              style={{ padding: '0.35rem 0.85rem', fontSize: '0.8rem' }}
            >
              Out of Order ({outOfStockCount})
            </button>
          </div>
        </div>
      </div>

      {/* Vending Machine Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {filteredVends.length === 0 ? (
          <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Belum ada Vending Machine yang sesuai dengan filter ini di {isAllWorlds ? 'Semua World' : `World ${activeWorldData.name}`}.
          </div>
        ) : (
          filteredVends.map((item) => {
            const stockNum = parseInt(item.stock) || 0;
            const capNum = Math.min(parseInt(item.capacity) || VEND_CONSTANTS.MAX_ITEM_CAPACITY, VEND_CONSTANTS.MAX_ITEM_CAPACITY);
            const fillPercent = Math.min(Math.round((stockNum / capNum) * 100), 100);
            const wlEarnedNum = parseFloat(item.wlEarned) || 0;
            const warmUpSeconds = warmUpTimers[item.id] || 0;
            const isOutOfOrder = stockNum === 0;

            let statusBadge = (
              <span className="tag-badge tag-sell">
                <CheckCircle size={12} />
                <span>STOK READY</span>
              </span>
            );

            if (isOutOfOrder) {
              statusBadge = (
                <span className="tag-badge tag-buy">
                  <ShieldAlert size={12} />
                  <span>OUT OF ORDER</span>
                </span>
              );
            } else if (fillPercent < 20) {
              statusBadge = (
                <span style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', border: '1px solid rgba(245, 158, 11, 0.3)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <AlertCircle size={12} />
                  <span>STOK TIPIS</span>
                </span>
              );
            }

            return (
              <div
                key={item.id}
                className={`glass-card gt-vend-card interactive ${item.isDigiVend ? 'digivend-glow' : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative',
                  borderTop: isOutOfOrder ? '3px solid var(--color-danger)' : item.isDigiVend ? '3px solid #a855f7' : '3px solid var(--color-success)'
                }}
              >
                <div>
                  {/* Top Bar Card with Machine Type & Tags */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                        {isAllWorlds && (
                          <span
                            className="tag-badge tag-world mono"
                            style={{
                              fontSize: '0.72rem',
                              padding: '0.12rem 0.5rem',
                              fontWeight: 800,
                              letterSpacing: '0.5px'
                            }}
                          >
                            <Store size={11} />
                            <span>{item.world || 'KGGGM'}</span>
                          </span>
                        )}
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                          {item.location || `VENDING MACHINE #${item.vendNumber}`}
                        </span>
                        {item.isDigiVend && (
                          <span className="gt-digivend-tag">
                            <Zap size={10} />
                            <span>DIGIVEND</span>
                          </span>
                        )}
                        {item.isPublicArea && (
                          <span className="tag-badge tag-buy" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                            PUBLIC AREA
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '1.2rem', color: '#fff', margin: '0.15rem 0' }}>
                        {item.itemName}
                      </h3>
                    </div>
                    {statusBadge}
                  </div>

                  {/* Vending Display Screen (PAW 2017 & 2018: OUT OF ORDER + Small Item Image Preview) */}
                  <div className="gt-vend-display-screen">
                    {/* OUT OF ORDER Banner Sign (PAW 2017) */}
                    {isOutOfOrder && (
                      <div className="gt-out-of-order-sign">
                        <ShieldAlert size={16} />
                        <span>OUT OF ORDER</span>
                      </div>
                    )}

                    {/* Warm Up Status Banner (15 Seconds Warm-Up Provision) */}
                    {warmUpSeconds > 0 && (
                      <div className="gt-warmup-banner">
                        <Clock size={13} className="spin-icon" />
                        <span>Warming up ({warmUpSeconds}s)...</span>
                      </div>
                    )}

                    {/* Small Image & Sold Goods Details (PAW 2018 Anti-Scam Feature) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="gt-vend-item-thumb" style={{ background: 'rgba(0, 0, 0, 0.4)', borderRadius: '6px', padding: '4px', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img
                          src={`/items/${item.itemName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`}
                          alt={item.itemName}
                          style={{ width: '32px', height: '32px', objectFit: 'contain' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline';
                          }}
                        />
                        <span style={{ fontSize: '1.4rem', display: 'none' }}>
                          {item.category?.includes('Seed') ? '🌱' : '📦'}
                        </span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Barang Dijual:</div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.itemName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-dl-light)', display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <span>{item.category || 'General'}</span>
                          {isAllWorlds && (
                            <span style={{ color: 'var(--text-muted)' }}>
                              &bull; Lokasi: <strong style={{ color: '#38bdf8' }}>{item.world || 'KGGGM'}</strong>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Target Rate Pill */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Rate Jual:</span>
                      <span className="mono" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.12)', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                        {item.targetSellRate || '149/1 WL'}
                      </span>
                    </div>

                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      Maks: 5.199 unit
                    </span>
                  </div>

                  {/* Progress Bar for Stock vs Max Capacity (5,199) */}
                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Stok Saat Ini:</span>
                      <span className="mono" style={{ fontWeight: 700, color: '#fff' }}>
                        {stockNum.toLocaleString()} / {capNum.toLocaleString()} unit ({fillPercent}%)
                      </span>
                    </div>
                    <div style={{ width: '100%', height: '8px', background: 'rgba(10, 14, 23, 0.8)', borderRadius: '4px', overflow: 'hidden', border: '1px solid var(--border-subtle)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${fillPercent}%`,
                          background: isOutOfOrder ? 'var(--color-danger)' : fillPercent < 20 ? 'var(--color-wl)' : 'var(--color-success)',
                          borderRadius: '4px',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                  </div>

                  {/* Lock Earned in Vend Slot (Bottom Right Lock Icon Feature: Black when 0 WL, Yellow when > 0 WL) */}
                  <div className="gt-vend-lock-slot">
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>World Lock Tersimpan:</div>
                      <div className="mono" style={{ fontWeight: 700, color: wlEarnedNum > 0 ? 'var(--color-wl-light)' : 'var(--text-dim)', fontSize: '0.95rem' }}>
                        {wlToBreakdown(wlEarnedNum).formatted}
                      </div>
                    </div>

                    {/* Visual World Lock Icon on Bottom Right */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div
                        className={`gt-lock-icon-indicator ${wlEarnedNum > 0 ? 'lock-yellow' : 'lock-black'}`}
                        title={wlEarnedNum > 0 ? 'Ada World Lock tersimpan (Yellow Icon)' : 'Kosong 0 WL (Black Icon)'}
                      >
                        <Lock size={15} />
                      </div>

                      {wlEarnedNum > 0 && (
                        <button
                          className="btn btn-gold"
                          style={{ padding: '0.3rem 0.65rem', fontSize: '0.75rem' }}
                          onClick={() => handleCollectWl(item.id)}
                        >
                          <Coins size={12} />
                          <span>Ambil WL</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Card Actions */}
                <div style={{ paddingTop: '0.75rem', borderTop: '1px dashed var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                    {/* Customer Purchase Simulator Button */}
                    <button
                      className="btn btn-primary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem', background: 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)' }}
                      onClick={() => setPurchaseModalItem(item)}
                      title="Simulasi Pembelian Pelanggan (Anti-Scam Flow)"
                    >
                      <ShoppingBag size={13} />
                      <span>Beli Barang</span>
                    </button>

                    {/* Restock Button */}
                    <button
                      className="btn btn-secondary"
                      style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                      onClick={() => {
                        setRestockModalItem(item);
                        setRestockQty(String(item.stock ?? 0));
                      }}
                      title="Kelola & Isi Ulang Stok Barang"
                    >
                      <RefreshCw size={13} />
                      <span>Restock</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                    {/* DigiVend Upgrade Button (if not yet upgraded) */}
                    {!item.isDigiVend && (
                      <button
                        className="btn btn-secondary btn-icon-only"
                        style={{ padding: '0.35rem', color: '#c084fc', borderColor: 'rgba(192, 132, 252, 0.3)' }}
                        onClick={() => setUpgradeModalItem(item)}
                        title="Upgrade ke DigiVend Machine (4,000 Gems)"
                      >
                        <Sparkles size={14} />
                      </button>
                    )}

                    <button
                      className="btn btn-secondary btn-icon-only"
                      style={{ padding: '0.35rem' }}
                      onClick={() => handleOpenEdit(item)}
                      title="Edit Vending Machine"
                    >
                      <Edit2 size={14} />
                    </button>

                    <button
                      className="btn btn-secondary btn-icon-only"
                      style={{ padding: '0.35rem', color: 'var(--color-danger)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteVend(item);
                      }}
                      title="Hancurkan / Smash Vending (Wajib Kosong)"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Add/Edit Vending Machine */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ color: '#fff' }}>
                {editingVend ? `Edit Vending Machine (${formData.world || effectiveWorld})` : `Tambah Vending Machine Baru di World ${formData.world || effectiveWorld}`}
              </h3>
              <button className="btn-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSaveVend} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* World Location Selector */}
              <div className="form-group">
                <label className="form-label">World Lokasi Vending</label>
                <select
                  className="form-select mono"
                  value={formData.world || effectiveWorld}
                  onChange={(e) => setFormData({ ...formData, world: e.target.value })}
                >
                  {worlds.map(w => (
                    <option key={w.id} value={w.name}>{w.name} ({w.type})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Lokasi / Nama Vending</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Vending #1 (Aisle A)"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              {/* Vending Machine Type Selector (Standard Vending vs DigiVend Machine) */}
              <div className="form-group">
                <label className="form-label">Jenis Vending Machine</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div
                    className={`gt-mode-select-card ${!formData.isDigiVend ? 'selected' : ''}`}
                    onClick={() => setFormData({ ...formData, isDigiVend: false })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name="vendingType"
                        checked={!formData.isDigiVend}
                        onChange={() => setFormData({ ...formData, isDigiVend: false })}
                      />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>🎰 Vending Standar</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Vending Machine klasik Growtopia
                    </span>
                  </div>

                  <div
                    className={`gt-mode-select-card ${formData.isDigiVend ? 'selected' : ''}`}
                    style={formData.isDigiVend ? { borderColor: '#a855f7', background: 'rgba(168, 85, 247, 0.12)', boxShadow: '0 0 12px rgba(168, 85, 247, 0.25)' } : {}}
                    onClick={() => setFormData({ ...formData, isDigiVend: true })}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name="vendingType"
                        checked={formData.isDigiVend || false}
                        onChange={() => setFormData({ ...formData, isDigiVend: true })}
                      />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#c084fc' }}>⚡ DigiVend Machine™</span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      Display digital futuristik & glow neon
                    </span>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Nama Barang</label>
                <ItemSelectDropdown
                  value={formData.itemName}
                  onChange={(name) => setFormData({ ...formData, itemName: name })}
                  onSelectExtraInfo={(itemInfo) => {
                    if (itemInfo.category) {
                      setFormData(prev => ({
                        ...prev,
                        itemName: itemInfo.name,
                        category: itemInfo.category
                      }));
                    }
                  }}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  ⚠️ Lock item ("No no no!") dan Ikan ("Fish would rot in a Vending Machine") dilarang.
                </span>
              </div>

              <div className="form-group">
                <label className="form-label">Jumlah Stok Saat Ini (Maks 5.199 Unit)</label>
                <input
                  type="number"
                  min="0"
                  max={VEND_CONSTANTS.MAX_ITEM_CAPACITY}
                  className="form-input mono"
                  placeholder="0"
                  required
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  Kapasitas maksimal otomatis diset 5.199 unit sesuai standar resmi Growtopia.
                </span>
              </div>

              {/* Growtopia Official Pricing Mode Selector (World Locks per Item vs Items per World Lock) */}
              <div className="gt-pricing-mode-box">
                <label className="form-label" style={{ marginBottom: '0.6rem', color: '#fff' }}>
                  Metode Penetapan Harga (Growtopia Pricing Mode)
                </label>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
                  <div
                    className={`gt-mode-select-card ${pricingMode === 'WL_PER_ITEM' ? 'selected' : ''}`}
                    onClick={() => setPricingMode('WL_PER_ITEM')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name="pricingMode"
                        checked={pricingMode === 'WL_PER_ITEM'}
                        onChange={() => setPricingMode('WL_PER_ITEM')}
                      />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>World Locks per Item</span>
                    </div>
                  </div>

                  <div
                    className={`gt-mode-select-card ${pricingMode === 'ITEMS_PER_WL' ? 'selected' : ''}`}
                    onClick={() => setPricingMode('ITEMS_PER_WL')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="radio"
                        name="pricingMode"
                        checked={pricingMode === 'ITEMS_PER_WL'}
                        onChange={() => setPricingMode('ITEMS_PER_WL')}
                      />
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Items per World Lock</span>
                    </div>
                  </div>
                </div>

                {/* Mode Dynamic Inputs */}
                {pricingMode === 'WL_PER_ITEM' ? (
                  <div className="form-group">
                    <label className="form-label">Harga World Lock per 1 Item (Maks 20.000 WL / 200 DL)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="number"
                        min="0.01"
                        max={VEND_CONSTANTS.MAX_PRICE_WL}
                        step="any"
                        className="form-input mono"
                        style={{ fontSize: '1.1rem', fontWeight: 700 }}
                        value={wlPerItemVal}
                        onChange={(e) => setWlPerItemVal(e.target.value)}
                        placeholder="0"
                        required
                      />
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-wl-light)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        WL / Item
                      </span>
                    </div>
                    {wlPerItemVal && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.35rem' }}>
                        💡 Rate: <strong>{wlPerItemVal} WL per 1 Item</strong> (Beli 1 unit = {wlPerItemVal} WL, Beli 5 unit = {(parseFloat(wlPerItemVal) || 0) * 5} WL)
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="form-group">
                    <label className="form-label">Jumlah Item / Seeds (per 1 World Lock)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input
                        type="number"
                        min="1"
                        className="form-input mono"
                        style={{ fontSize: '1.1rem', fontWeight: 700 }}
                        value={itemsPerWlVal}
                        onChange={(e) => setItemsPerWlVal(e.target.value)}
                        placeholder="0"
                        required
                      />
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-success)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                        items / 1 WL
                      </span>
                    </div>
                    {itemsPerWlVal && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.35rem', display: 'block' }}>
                        💡 Rate: <strong>{itemsPerWlVal} items per 1 WL</strong> ({itemsPerWlVal}/1 WL)
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Lock Tersimpan Di Slot Saat Ini (Maks 1.000.000 WL)</label>
                <input
                  type="number"
                  step="0.01"
                  max={VEND_CONSTANTS.MAX_LOCK_CAPACITY}
                  className="form-input mono"
                  placeholder="0"
                  value={formData.wlEarned}
                  onChange={(e) => setFormData({ ...formData, wlEarned: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Catatan Tambahan (Opsional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Catatan lokasi atau tanggal isi stok"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan & Broadcast Harga
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Quick Restock & Stock Management */}
      {restockModalItem && (
        <div className="modal-overlay" onClick={() => setRestockModalItem(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <RefreshCw size={18} color="var(--color-success)" />
                <div>
                  <h3 style={{ color: '#fff', margin: 0 }}>
                    Restock Stok: {restockModalItem.itemName}
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {restockModalItem.location} &bull; World: {restockModalItem.world || 'KGGGM'}
                  </span>
                </div>
              </div>
              <button className="btn-close" onClick={() => setRestockModalItem(null)}>✕</button>
            </div>

            <form onSubmit={handleRestockSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">
                    Jumlah Stok Barang (Maks 5.199 Unit)
                  </label>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                    Stok saat ini: <strong style={{ color: '#fff' }}>{restockModalItem.stock}</strong> unit
                  </span>
                </div>

                <input
                  type="number"
                  min="0"
                  max={VEND_CONSTANTS.MAX_ITEM_CAPACITY}
                  className="form-input mono"
                  style={{ fontSize: '1.25rem', fontWeight: 700 }}
                  placeholder="0"
                  required
                  autoFocus
                  value={restockQty}
                  onChange={(e) => setRestockQty(e.target.value)}
                />

                {/* Quick Stock Action Buttons */}
                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
                    onClick={() => setRestockQty('0')}
                  >
                    0 (Kosongkan)
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    onClick={() => setRestockQty(String(Math.min(5199, (parseInt(restockQty) || 0) + 100)))}
                  >
                    +100
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    onClick={() => setRestockQty(String(Math.min(5199, (parseInt(restockQty) || 0) + 500)))}
                  >
                    +500
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
                    onClick={() => setRestockQty(String(Math.min(5199, (parseInt(restockQty) || 0) + 1000)))}
                  >
                    +1000
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', color: 'var(--color-dl-light)' }}
                    onClick={() => setRestockQty('5199')}
                  >
                    MAX (5.199)
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', background: 'rgba(10, 14, 23, 0.5)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                {parseInt(restockQty) === 0 ? (
                  <span style={{ color: 'var(--color-danger)', fontWeight: 700 }}>
                    ⚠️ Stok akan menjadi 0 unit (Menampilkan tanda OUT OF ORDER).
                  </span>
                ) : (
                  <span>
                    Stok baru: <strong style={{ color: 'var(--color-success)' }}>{parseInt(restockQty) || 0} unit</strong> (Maks: 5.199 unit)
                    {(parseInt(restockQty) || 0) > (parseInt(restockModalItem.stock) || 0) && ' • Akan memicu 15s Warm-up'}
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                  onClick={() => handleEmptyStock(restockModalItem.id)}
                  title="Kosongkan stok langsung menjadi 0 (OUT OF ORDER)"
                >
                  <Trash2 size={14} />
                  <span>Kosongkan Stok</span>
                </button>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setRestockModalItem(null)}>
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Simpan Stok
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Purchase Interactive Modal */}
      <VendPurchaseModal
        isOpen={Boolean(purchaseModalItem)}
        onClose={() => setPurchaseModalItem(null)}
        vendItem={purchaseModalItem}
        onCompletePurchase={handleCompletePurchase}
        buyerWlBalance={buyerWalletWl}
      />

      {/* DigiVend Upgrade Modal */}
      <DigiVendUpgradeModal
        isOpen={Boolean(upgradeModalItem)}
        onClose={() => setUpgradeModalItem(null)}
        vendItem={upgradeModalItem}
        onConfirmUpgrade={handleConfirmDigiVendUpgrade}
      />

      {/* Custom Smash Confirmation Modal */}
      {confirmSmashItem && (
        <div className="gt-dialog-overlay" onClick={() => setConfirmSmashItem(null)}>
          <div className="gt-dialog-box" style={{ borderColor: '#ef4444' }} onClick={(e) => e.stopPropagation()}>
            <div className="gt-dialog-header" style={{ background: 'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%)', borderBottomColor: '#ef4444' }}>
              <div className="gt-dialog-title">
                <Trash2 size={16} />
                <span>Smash Vending Machine</span>
              </div>
              <button className="gt-dialog-close" onClick={() => setConfirmSmashItem(null)}>✕</button>
            </div>
            <div className="gt-dialog-body">
              <div className="gt-dialog-content">
                <div className="gt-message-bubble">
                  <p className="gt-message-text" style={{ color: '#fff' }}>
                    Apakah Anda yakin ingin menghancurkan / smash <strong>{confirmSmashItem.location || confirmSmashItem.itemName}</strong>?
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                    Mesin vending ini sudah kosong dan memenuhi syarat untuk dihancurkan.
                  </p>
                </div>
              </div>
            </div>
            <div className="gt-dialog-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button className="btn btn-secondary" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }} onClick={() => setConfirmSmashItem(null)}>
                Batal
              </button>
              <button
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', padding: '0.4rem 1.1rem', fontSize: '0.85rem' }}
                onClick={() => {
                  onSaveInventory(inventory.filter(i => i.id !== confirmSmashItem.id));
                  setConfirmSmashItem(null);
                }}
              >
                Hancurkan (Smash)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Growtopia Alert / Warning Modal */}
      <GrowtopiaDialogModal
        isOpen={Boolean(growtopiaDialog?.isOpen)}
        title={growtopiaDialog?.title || "Vending Machine"}
        message={growtopiaDialog?.message}
        type={growtopiaDialog?.type || "warning"}
        onClose={() => setGrowtopiaDialog(null)}
      />

    </div>
  );
}

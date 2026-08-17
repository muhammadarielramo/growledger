import React, { useState, useEffect } from 'react';
import { PlusCircle, Edit3, Calculator, ArrowRight, Banknote, Coins } from 'lucide-react';
import { parseSellRate } from '../utils/vendingConstants';
import { wlToBreakdown, formatRupiah } from '../utils/currency';
import ItemSelectDropdown from './ItemSelectDropdown';
import { getJakartaDateString } from '../utils/date';

export default function AddTransactionModal({ isOpen, onClose, onSave, worlds, editTx, activeWorld }) {
  // Currency mode: 'WL' or 'IDR'
  const [currency, setCurrency] = useState('WL');

  const defaultWorldName = (activeWorld && activeWorld !== 'ALL') ? activeWorld : (worlds[0]?.name || 'KGGGM');

  const [formData, setFormData] = useState({
    world: defaultWorldName,
    itemName: '',
    type: 'BUY',
    quantity: '',
    unitRate: '',
    buyCostWl: '',
    sellRevenueWl: '',
    buyCostIdr: '',
    sellRevenueIdr: '',
    notes: '',
    date: getJakartaDateString()
  });

  // Pricing Mode States for WL: 'ITEMS_PER_WL' vs 'WL_PER_ITEM'
  const [pricingMode, setPricingMode] = useState('WL_PER_ITEM');
  const [wlPerItemVal, setWlPerItemVal] = useState('');
  const [itemsPerWlVal, setItemsPerWlVal] = useState('');
  
  // Pricing State for IDR
  const [pricePerItemIdr, setPricePerItemIdr] = useState('');

  useEffect(() => {
    if (editTx) {
      const isIdr = editTx.currency === 'IDR' || Boolean(editTx.buyCostIdr || editTx.sellRevenueIdr);
      setCurrency(isIdr ? 'IDR' : 'WL');
      setFormData({
        ...editTx,
        world: editTx.world || defaultWorldName,
        type: editTx.type || 'BUY',
        quantity: editTx.quantity !== undefined ? editTx.quantity : '',
        buyCostWl: editTx.buyCostWl !== undefined ? editTx.buyCostWl : '',
        sellRevenueWl: editTx.sellRevenueWl !== undefined ? editTx.sellRevenueWl : '',
        buyCostIdr: editTx.buyCostIdr !== undefined ? editTx.buyCostIdr : '',
        sellRevenueIdr: editTx.sellRevenueIdr !== undefined ? editTx.sellRevenueIdr : '',
        date: editTx.date || getJakartaDateString()
      });

      if (isIdr) {
        const qty = parseFloat(editTx.quantity) || 1;
        const total = editTx.type === 'BUY' ? (parseFloat(editTx.buyCostIdr) || 0) : (parseFloat(editTx.sellRevenueIdr) || 0);
        if (qty > 0 && total > 0) {
          setPricePerItemIdr(String(Math.round(total / qty)));
        } else {
          setPricePerItemIdr('');
        }
      } else {
        const parsed = parseSellRate(editTx.unitRate || '');
        if (parsed.mode === 'WL_PER_ITEM') {
          setPricingMode('WL_PER_ITEM');
          setWlPerItemVal(String(parsed.wlPerBatch || ''));
          setItemsPerWlVal('');
        } else {
          setPricingMode('ITEMS_PER_WL');
          setItemsPerWlVal(String(parsed.itemsPerBatch || ''));
          setWlPerItemVal('');
        }
      }
    } else {
      setCurrency('WL');
      setFormData({
        world: defaultWorldName,
        itemName: '',
        type: 'BUY',
        quantity: '',
        unitRate: '',
        buyCostWl: '',
        sellRevenueWl: '',
        buyCostIdr: '',
        sellRevenueIdr: '',
        notes: '',
        date: getJakartaDateString()
      });
      setPricingMode('WL_PER_ITEM');
      setItemsPerWlVal('');
      setWlPerItemVal('');
      setPricePerItemIdr('');
    }
  }, [editTx, isOpen, worlds, activeWorld]);

  if (!isOpen) return null;

  // Auto-calculate suggested total WL when quantity or rate changes
  const calculateAutoWl = (qty, mode, wlPerItem, itemsPerWl) => {
    const q = Math.max(0, parseInt(qty) || 0);
    if (q === 0) return '';
    if (mode === 'WL_PER_ITEM') {
      const wl = Math.max(0, parseFloat(wlPerItem) || 0);
      return wl > 0 ? Math.round(q * wl) : '';
    } else {
      const items = Math.max(1, parseInt(itemsPerWl) || 0);
      return items > 0 ? Math.round(q / items) : '';
    }
  };

  // Auto-calculate suggested total IDR
  const calculateAutoIdr = (qty, pricePerItem) => {
    const q = Math.max(0, parseInt(qty) || 0);
    const p = Math.max(0, parseFloat(pricePerItem) || 0);
    if (q === 0 || p === 0) return '';
    return Math.round(q * p);
  };

  const handleCurrencyChange = (newCurrency) => {
    setCurrency(newCurrency);
  };

  const handleQtyChange = (val) => {
    const newQty = val;
    if (currency === 'WL') {
      const autoWl = calculateAutoWl(newQty, pricingMode, wlPerItemVal, itemsPerWlVal);
      setFormData(prev => ({
        ...prev,
        quantity: newQty,
        sellRevenueWl: prev.type === 'SELL' ? autoWl : 0,
        buyCostWl: prev.type === 'BUY' ? autoWl : 0
      }));
    } else {
      const autoIdr = calculateAutoIdr(newQty, pricePerItemIdr);
      setFormData(prev => ({
        ...prev,
        quantity: newQty,
        sellRevenueIdr: prev.type === 'SELL' ? autoIdr : 0,
        buyCostIdr: prev.type === 'BUY' ? autoIdr : 0
      }));
    }
  };

  const handlePricingModeChange = (newMode) => {
    setPricingMode(newMode);
    const autoWl = calculateAutoWl(formData.quantity, newMode, wlPerItemVal, itemsPerWlVal);
    if (formData.type === 'SELL') {
      setFormData(prev => ({ ...prev, sellRevenueWl: autoWl }));
    } else {
      setFormData(prev => ({ ...prev, buyCostWl: autoWl }));
    }
  };

  const handleWlPerItemChange = (val) => {
    setWlPerItemVal(val);
    const autoWl = calculateAutoWl(formData.quantity, 'WL_PER_ITEM', val, itemsPerWlVal);
    if (formData.type === 'SELL') {
      setFormData(prev => ({ ...prev, sellRevenueWl: autoWl }));
    } else {
      setFormData(prev => ({ ...prev, buyCostWl: autoWl }));
    }
  };

  const handleItemsPerWlChange = (val) => {
    setItemsPerWlVal(val);
    const autoWl = calculateAutoWl(formData.quantity, 'ITEMS_PER_WL', wlPerItemVal, val);
    if (formData.type === 'SELL') {
      setFormData(prev => ({ ...prev, sellRevenueWl: autoWl }));
    } else {
      setFormData(prev => ({ ...prev, buyCostWl: autoWl }));
    }
  };

  const handlePricePerItemIdrChange = (val) => {
    setPricePerItemIdr(val);
    const autoIdr = calculateAutoIdr(formData.quantity, val);
    if (formData.type === 'SELL') {
      setFormData(prev => ({ ...prev, sellRevenueIdr: autoIdr }));
    } else {
      setFormData(prev => ({ ...prev, buyCostIdr: autoIdr }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.itemName.trim()) return;

    const isIdr = currency === 'IDR';
    const qty = Math.max(0, parseInt(formData.quantity) || 1);

    let generatedRate = '';
    let buyCostWl = 0;
    let sellRevWl = 0;
    let netProfitWl = 0;
    let buyCostIdr = 0;
    let sellRevIdr = 0;
    let netProfitIdr = 0;

    if (isIdr) {
      const costIdr = Math.max(0, Math.round(parseFloat(formData.buyCostIdr) || 0));
      const revIdr = Math.max(0, Math.round(parseFloat(formData.sellRevenueIdr) || 0));
      const pIdr = parseFloat(pricePerItemIdr) || (qty > 0 ? (formData.type === 'BUY' ? costIdr / qty : revIdr / qty) : 0);
      
      generatedRate = pIdr > 0 ? `Rp ${Math.round(pIdr).toLocaleString('id-ID')} / item` : `Rp ${(formData.type === 'BUY' ? costIdr : revIdr).toLocaleString('id-ID')}`;
      buyCostIdr = formData.type === 'BUY' ? costIdr : 0;
      sellRevIdr = formData.type === 'SELL' ? revIdr : 0;
      netProfitIdr = sellRevIdr - buyCostIdr;
    } else {
      if (pricingMode === 'WL_PER_ITEM') {
        const wl = parseFloat(wlPerItemVal) || 0;
        generatedRate = wl > 0 ? `${wl} WL / item` : '';
      } else {
        const items = parseInt(itemsPerWlVal) || 0;
        generatedRate = items > 0 ? `${items}/1 WL` : '';
      }

      const buyCost = Math.max(0, Math.round(parseFloat(formData.buyCostWl) || 0));
      const sellRev = Math.max(0, Math.round(parseFloat(formData.sellRevenueWl) || 0));
      buyCostWl = formData.type === 'BUY' ? buyCost : 0;
      sellRevWl = formData.type === 'SELL' ? sellRev : 0;
      netProfitWl = sellRevWl - buyCostWl;
    }

    const txToSave = {
      ...formData,
      id: editTx ? editTx.id : 'tx-' + Date.now(),
      currency: isIdr ? 'IDR' : 'WL',
      quantity: qty,
      unitRate: generatedRate,
      buyCostWl: buyCostWl,
      sellRevenueWl: sellRevWl,
      netProfitWl: netProfitWl,
      buyCostIdr: buyCostIdr,
      sellRevenueIdr: sellRevIdr,
      netProfitIdr: netProfitIdr
    };

    onSave(txToSave);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {editTx ? <Edit3 size={18} /> : <PlusCircle size={18} />}
            <span>{editTx ? 'Edit Transaksi Ledger' : 'Catat Transaksi Baru'}</span>
          </h3>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          {/* Transaction Type & Date */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Tipe Transaksi</label>
              <select
                className="form-select"
                value={formData.type}
                onChange={(e) => {
                  const newType = e.target.value;
                  if (currency === 'WL') {
                    const autoWl = calculateAutoWl(formData.quantity, pricingMode, wlPerItemVal, itemsPerWlVal);
                    setFormData(prev => ({
                      ...prev,
                      type: newType,
                      sellRevenueWl: newType === 'SELL' ? autoWl : 0,
                      buyCostWl: newType === 'BUY' ? autoWl : 0
                    }));
                  } else {
                    const autoIdr = calculateAutoIdr(formData.quantity, pricePerItemIdr);
                    setFormData(prev => ({
                      ...prev,
                      type: newType,
                      sellRevenueIdr: newType === 'SELL' ? autoIdr : 0,
                      buyCostIdr: newType === 'BUY' ? autoIdr : 0
                    }));
                  }
                }}
              >
                <option value="BUY">Pembelian (BUY)</option>
                <option value="SELL">Penjualan (SELL)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tanggal Transaksi</label>
              <input
                type="date"
                className="form-input"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </div>

          {/* Currency Mode Switcher */}
          <div className="form-group">
            <label className="form-label">Mata Uang Transaksi</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <button
                type="button"
                className={`gt-mode-select-card ${currency === 'WL' ? 'selected' : ''}`}
                style={{ textAlign: 'left' }}
                onClick={() => handleCurrencyChange('WL')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="txCurrency"
                    checked={currency === 'WL'}
                    onChange={() => handleCurrencyChange('WL')}
                  />
                  <Coins size={16} style={{ color: 'var(--color-wl-light)' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>World Lock (WL)</span>
                </div>
              </button>

              <button
                type="button"
                className={`gt-mode-select-card ${currency === 'IDR' ? 'selected' : ''}`}
                style={{ textAlign: 'left' }}
                onClick={() => handleCurrencyChange('IDR')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="radio"
                    name="txCurrency"
                    checked={currency === 'IDR'}
                    onChange={() => handleCurrencyChange('IDR')}
                  />
                  <Banknote size={16} style={{ color: 'var(--color-success)' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Rupiah (IDR)</span>
                </div>
              </button>
            </div>
          </div>

          {/* World Store Selection */}
          <div className="form-group">
            <label className="form-label">World Store</label>
            <select
              className="form-select"
              value={formData.world}
              onChange={(e) => setFormData({ ...formData, world: e.target.value })}
            >
              {worlds.map(w => (
                <option key={w.id} value={w.name}>{w.name}</option>
              ))}
            </select>
          </div>

          {/* Item Name Dropdown */}
          <div className="form-group">
            <label className="form-label">Nama Barang</label>
            <ItemSelectDropdown
              value={formData.itemName}
              onChange={(name) => setFormData({ ...formData, itemName: name })}
            />
          </div>

          {/* Pricing Settings: Conditional by Currency */}
          {currency === 'WL' ? (
            <div className="gt-pricing-mode-box">
              <label className="form-label" style={{ marginBottom: '0.6rem', color: '#fff' }}>
                Metode Penetapan Rate Harga (Growtopia Rate Mode)
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.85rem' }}>
                <div
                  className={`gt-mode-select-card ${pricingMode === 'WL_PER_ITEM' ? 'selected' : ''}`}
                  onClick={() => handlePricingModeChange('WL_PER_ITEM')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="radio"
                      name="txPricingMode"
                      checked={pricingMode === 'WL_PER_ITEM'}
                      onChange={() => handlePricingModeChange('WL_PER_ITEM')}
                    />
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>World Locks per Item</span>
                  </div>
                </div>

                <div
                  className={`gt-mode-select-card ${pricingMode === 'ITEMS_PER_WL' ? 'selected' : ''}`}
                  onClick={() => handlePricingModeChange('ITEMS_PER_WL')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="radio"
                      name="txPricingMode"
                      checked={pricingMode === 'ITEMS_PER_WL'}
                      onChange={() => handlePricingModeChange('ITEMS_PER_WL')}
                    />
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#fff' }}>Items per World Lock</span>
                  </div>
                </div>
              </div>

              {/* Mode Dynamic Inputs */}
              {pricingMode === 'WL_PER_ITEM' ? (
                <div className="form-group">
                  <label className="form-label">Harga World Lock per 1 Item</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      className="form-input mono"
                      style={{ fontSize: '1.1rem', fontWeight: 700 }}
                      value={wlPerItemVal}
                      onChange={(e) => handleWlPerItemChange(e.target.value)}
                      placeholder="0"
                    />
                    <span style={{ fontSize: '0.9rem', color: 'var(--color-wl-light)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                      WL / Item
                    </span>
                  </div>
                  {wlPerItemVal && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', marginTop: '0.35rem', display: 'block' }}>
                      💡 Rate: <strong>{wlPerItemVal} WL per 1 Item</strong>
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
                      step="1"
                      className="form-input mono"
                      style={{ fontSize: '1.1rem', fontWeight: 700 }}
                      value={itemsPerWlVal}
                      onChange={(e) => handleItemsPerWlChange(e.target.value)}
                      placeholder="0"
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
          ) : (
            <div className="gt-pricing-mode-box">
              <label className="form-label" style={{ marginBottom: '0.6rem', color: '#fff' }}>
                Penetapan Harga Rupiah (IDR)
              </label>
              <div className="form-group">
                <label className="form-label">Harga Satuan Rupiah (Opsional)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.9rem', color: 'var(--color-success)', fontWeight: 700 }}>Rp</span>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    className="form-input mono"
                    style={{ fontSize: '1.1rem', fontWeight: 700 }}
                    value={pricePerItemIdr}
                    onChange={(e) => handlePricePerItemIdrChange(e.target.value)}
                    placeholder="0"
                  />
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>/ item</span>
                </div>
              </div>
            </div>
          )}

          {/* Quantity and Suggested Total */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Jumlah Unit Barang / Seeds</label>
              <input
                type="number"
                min="1"
                step="1"
                className="form-input mono"
                style={{ fontSize: '1.15rem', fontWeight: 700 }}
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => handleQtyChange(e.target.value)}
                required
              />
            </div>

            {currency === 'WL' ? (
              <div className="form-group">
                <label className="form-label">
                  {formData.type === 'SELL' ? 'Total Omzet Penjualan (WL)' : 'Total Modal Pembelian (WL)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="form-input mono"
                  style={{ fontSize: '1.15rem', fontWeight: 700, color: formData.type === 'SELL' ? 'var(--color-success)' : 'var(--color-danger)' }}
                  placeholder="0"
                  value={formData.type === 'SELL' ? formData.sellRevenueWl : formData.buyCostWl}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (formData.type === 'SELL') {
                      setFormData({ ...formData, sellRevenueWl: val });
                    } else {
                      setFormData({ ...formData, buyCostWl: val });
                    }
                  }}
                  required
                />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">
                  {formData.type === 'SELL' ? 'Total Omzet Penjualan (Rp)' : 'Total Modal Pembelian (Rp)'}
                </label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  className="form-input mono"
                  style={{ fontSize: '1.15rem', fontWeight: 700, color: formData.type === 'SELL' ? 'var(--color-success)' : 'var(--color-danger)' }}
                  placeholder="0"
                  value={formData.type === 'SELL' ? formData.sellRevenueIdr : formData.buyCostIdr}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (formData.type === 'SELL') {
                      setFormData({ ...formData, sellRevenueIdr: val });
                    } else {
                      setFormData({ ...formData, buyCostIdr: val });
                    }
                  }}
                  required
                />
              </div>
            )}
          </div>

          {/* Profit / Value Calculation Summary Preview */}
          <div className="calc-result-box" style={{ background: 'rgba(9, 13, 22, 0.85)', padding: '0.75rem 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {currency === 'WL' ? 'Rincian Nilai Lock:' : 'Rincian Nilai Rupiah:'}
              </span>
              <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: currency === 'WL' ? 'var(--color-wl-light)' : 'var(--color-success)' }}>
                {currency === 'WL' ? (
                  formData.type === 'SELL' 
                    ? `${Math.max(0, parseInt(formData.sellRevenueWl) || 0)} WL (Omzet)` 
                    : `${Math.max(0, parseInt(formData.buyCostWl) || 0)} WL (Modal)`
                ) : (
                  formData.type === 'SELL'
                    ? `${formatRupiah(parseFloat(formData.sellRevenueIdr) || 0)} (Omzet)`
                    : `${formatRupiah(parseFloat(formData.buyCostIdr) || 0)} (Modal)`
                )}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Catatan Tambahan (Opsional)</label>
            <input
              type="text"
              className="form-input"
              placeholder="Catatan kecil (opsional)"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button type="submit" className="btn btn-primary">
              {editTx ? 'Simpan Perubahan' : 'Catat Transaksi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


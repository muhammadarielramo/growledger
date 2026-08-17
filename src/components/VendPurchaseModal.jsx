import React, { useState, useEffect } from 'react';
import { ShoppingBag, ShieldCheck, AlertCircle, ArrowRight, Lock, CheckCircle2, MapPin, Coins } from 'lucide-react';
import { parseSellRate, validatePurchase, VEND_CONSTANTS } from '../utils/vendingConstants';
import { wlToBreakdown, formatNum } from '../utils/currency';
import GrowtopiaDialogModal from './GrowtopiaDialogModal';

export default function VendPurchaseModal({
  isOpen,
  onClose,
  vendItem,
  onCompletePurchase,
  buyerWlBalance = 500 // simulated buyer balance in WL
}) {
  const [step, setStep] = useState(1); // 1 = Input amount, 2 = Trade Confirmation Screen
  const [isInFront, setIsInFront] = useState(true);
  const [dialogError, setDialogError] = useState(null);

  // Rate information (mode: 'ITEMS_PER_WL' vs 'WL_PER_ITEM')
  const rateInfo = vendItem ? parseSellRate(vendItem.targetSellRate) : { mode: 'ITEMS_PER_WL', itemsPerBatch: 149, wlPerBatch: 1 };
  const isItemsPerWlMode = rateInfo.mode === 'ITEMS_PER_WL';

  // Input states (Strictly whole integers, default: 0)
  const [wlAmountInput, setWlAmountInput] = useState(0); // For ITEMS_PER_WL mode
  const [itemAmountInput, setItemAmountInput] = useState(0); // For WL_PER_ITEM mode

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setDialogError(null);
      setIsInFront(true);
      setWlAmountInput(0); // Default must be 0
      setItemAmountInput(0); // Default must be 0
    }
  }, [isOpen, vendItem]);

  if (!isOpen || !vendItem) return null;

  const currentStock = parseInt(vendItem.stock) || 0;
  const currentWlInVend = parseInt(vendItem.wlEarned) || 0;

  // Compute exact integer buy quantity and integer total WL cost
  let buyQty = 0;
  let totalCostWl = 0;

  if (isItemsPerWlMode) {
    const wl = Math.max(0, parseInt(wlAmountInput) || 0);
    buyQty = wl * rateInfo.itemsPerBatch;
    totalCostWl = wl; // Strict whole integer WL (no decimals / koma)
  } else {
    const units = Math.max(0, parseInt(itemAmountInput) || 0);
    buyQty = units;
    totalCostWl = units * Math.round(rateInfo.wlPerBatch); // Strict whole integer WL (no decimals / koma)
  }

  const costBreakdown = wlToBreakdown(totalCostWl);

  // Quick helper buttons for ITEMS_PER_WL mode (increment by WL)
  const handleWlDelta = (deltaWl) => {
    const nextWl = Math.max(0, (parseInt(wlAmountInput) || 0) + deltaWl);
    const calculatedQty = nextWl * rateInfo.itemsPerBatch;
    if (calculatedQty > currentStock && deltaWl > 0) {
      // Clamp to max possible by stock
      const maxWlByStock = Math.floor(currentStock / rateInfo.itemsPerBatch);
      setWlAmountInput(maxWlByStock);
    } else {
      setWlAmountInput(nextWl);
    }
  };

  // Quick helper buttons for WL_PER_ITEM mode (increment by item units)
  const handleItemDelta = (deltaUnits) => {
    const nextUnits = Math.max(0, Math.min(currentStock, (parseInt(itemAmountInput) || 0) + deltaUnits));
    setItemAmountInput(nextUnits);
  };

  const handleSetMax = () => {
    if (isItemsPerWlMode) {
      const maxWlByStock = Math.floor(currentStock / rateInfo.itemsPerBatch);
      const maxWlByWallet = Math.floor(buyerWlBalance);
      const maxWl = Math.max(0, Math.min(maxWlByStock, maxWlByWallet));
      setWlAmountInput(maxWl);
    } else {
      const maxUnitsByStock = currentStock;
      const maxUnitsByWallet = rateInfo.wlPerBatch > 0 ? Math.floor(buyerWlBalance / rateInfo.wlPerBatch) : currentStock;
      const maxUnits = Math.max(0, Math.min(maxUnitsByStock, maxUnitsByWallet));
      setItemAmountInput(maxUnits);
    }
  };

  const handleProceedToConfirmation = (e) => {
    e.preventDefault();

    const rawInputVal = isItemsPerWlMode ? parseInt(wlAmountInput) : parseInt(itemAmountInput);

    if (isNaN(rawInputVal) || rawInputVal < 0) {
      setDialogError(VEND_CONSTANTS.MESSAGES.NEGATIVE_QTY);
      return;
    }

    if (rawInputVal === 0 || buyQty === 0) {
      setDialogError("Default quantity is 0. Please specify how many items/WL to buy.");
      return;
    }

    const validation = validatePurchase({
      buyQty,
      stock: currentStock,
      totalCostWl,
      buyerWlBalance,
      currentWlInVend,
      isPublicArea: vendItem.isPublicArea,
      isWarmingUp: false,
      isInFront
    });

    if (!validation.isValid) {
      setDialogError(validation.error);
      return;
    }

    // Move to Step 2: Trade Confirmation Screen
    setStep(2);
  };

  const handleFinalConfirmPurchase = () => {
    onCompletePurchase({
      vendId: vendItem.id,
      itemName: vendItem.itemName,
      quantity: buyQty,
      unitRate: vendItem.targetSellRate,
      totalCostWl: totalCostWl, // Strictly integer World Locks
      world: vendItem.world || 'KGGGM'
    });
    onClose();
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content gt-vending-modal" onClick={(e) => e.stopPropagation()}>
          
          {/* Modal Header */}
          <div className="modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div className="gt-vend-icon-badge">
                <ShoppingBag size={18} />
              </div>
              <div>
                <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: 0 }}>
                  {vendItem.isDigiVend ? 'DigiVend Machine™' : 'Vending Machine'}
                </h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  World: <strong>{vendItem.world || 'KGGGM'}</strong> &bull; {vendItem.location || 'Slot'}
                </span>
              </div>
            </div>
            <button className="btn-close" onClick={onClose}>✕</button>
          </div>

          {/* STEP 1: Buy Form with Exact Whole WL Integer Rule */}
          {step === 1 && (
            <form onSubmit={handleProceedToConfirmation} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              
              {/* Item Showcase Banner (Includes Smaller Image & Anti-Misreading preview) */}
              <div className="gt-vend-showcase">
                <div className="gt-vend-item-preview">
                  <div className="gt-vend-sprite-container">
                    <img
                      src={`/items/${vendItem.itemName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`}
                      alt={vendItem.itemName}
                      style={{ width: '36px', height: '36px', objectFit: 'contain' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        if (e.target.nextSibling) e.target.nextSibling.style.display = 'inline';
                      }}
                    />
                    <span style={{ fontSize: '2rem', display: 'none' }}>
                      {vendItem.category?.includes('Seed') ? '🌱' : '📦'}
                    </span>
                    <span className="gt-vend-verified-badge" title="Anti-Scam Verified">✓</span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-dl-light)', fontWeight: 700, textTransform: 'uppercase' }}>
                      Item Yang Dijual:
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>
                      {vendItem.itemName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Kategori: {vendItem.category || 'General'}
                    </div>
                  </div>
                </div>

                <div className="gt-vend-rate-box">
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rate Vending:</div>
                    <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--color-success)' }}>
                      {vendItem.targetSellRate || '1/1 WL'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Stok Tersedia:</div>
                    <div className="mono" style={{ fontWeight: 700, color: currentStock > 0 ? '#fff' : 'var(--color-danger)' }}>
                      {currentStock.toLocaleString()} unit
                    </div>
                  </div>
                </div>
              </div>

              {/* Proximity & Public Area Verification Bar */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div 
                  className={`gt-check-card ${isInFront ? 'active' : 'inactive'}`}
                  onClick={() => setIsInFront(!isInFront)}
                  title="Klik untuk simulasi posisi pemain di depan vending"
                >
                  <MapPin size={15} color={isInFront ? 'var(--color-success)' : 'var(--color-danger)'} />
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>Posisi Pembeli</div>
                    <div style={{ fontSize: '0.7rem', color: isInFront ? 'var(--color-success)' : 'var(--color-danger)' }}>
                      {isInFront ? 'Di Depan Vending ✓' : 'Terlalu Jauh ✕'}
                    </div>
                  </div>
                </div>

                <div className={`gt-check-card ${vendItem.isPublicArea ? 'warning' : 'safe'}`}>
                  <Lock size={15} color={vendItem.isPublicArea ? 'var(--color-danger)' : 'var(--color-dl-light)'} />
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>Status Area</div>
                    <div style={{ fontSize: '0.7rem', color: vendItem.isPublicArea ? 'var(--color-danger)' : 'var(--color-dl-light)' }}>
                      {vendItem.isPublicArea ? 'Public Locked Area (Blocked)' : 'Protected Private Store ✓'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Input Section according to Pricing Mode */}
              {isItemsPerWlMode ? (
                /* Mode A: Items per World Lock (e.g. 149/1 WL) -> Input whole integer WL */
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label">
                      Jumlah World Lock (WL) Yang Ingin Dibelanjakan (Bulat / Tanpa Koma)
                    </label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 700 }}>
                      1 WL = {rateInfo.itemsPerBatch} unit
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="form-input mono"
                      style={{ fontSize: '1.25rem', fontWeight: 700 }}
                      value={wlAmountInput}
                      onChange={(e) => setWlAmountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      placeholder="0"
                      autoFocus
                    />
                    <button type="button" className="btn btn-secondary" onClick={() => handleWlDelta(1)}>+1 WL</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleWlDelta(5)}>+5 WL</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleWlDelta(10)}>+10 WL</button>
                    <button type="button" className="btn btn-secondary" onClick={handleSetMax}>MAX</button>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--color-dl-light)', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.2)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', marginTop: '0.35rem' }}>
                    📦 Anda akan mendapatkan: <strong style={{ color: '#fff' }}>{buyQty.toLocaleString()} unit {vendItem.itemName}</strong> seharga <strong style={{ color: 'var(--color-wl-light)' }}>{totalCostWl} WL</strong> (Nilai absolut bulat).
                  </div>
                </div>
              ) : (
                /* Mode B: World Locks per Item (e.g. 2 WL / item) -> Input whole unit items */
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label">
                      Jumlah Unit Barang Yang Ingin Dibeli (Bulat / Tanpa Koma)
                    </label>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-wl-light)', fontWeight: 700 }}>
                      1 unit = {rateInfo.wlPerBatch} WL
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      className="form-input mono"
                      style={{ fontSize: '1.25rem', fontWeight: 700 }}
                      value={itemAmountInput}
                      onChange={(e) => setItemAmountInput(Math.max(0, parseInt(e.target.value) || 0))}
                      placeholder="0"
                      autoFocus
                    />
                    <button type="button" className="btn btn-secondary" onClick={() => handleItemDelta(1)}>+1</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleItemDelta(5)}>+5</button>
                    <button type="button" className="btn btn-secondary" onClick={() => handleItemDelta(10)}>+10</button>
                    <button type="button" className="btn btn-secondary" onClick={handleSetMax}>MAX</button>
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--color-dl-light)', background: 'rgba(6, 182, 212, 0.08)', border: '1px solid rgba(6, 182, 212, 0.2)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', marginTop: '0.35rem' }}>
                    📦 Membeli: <strong style={{ color: '#fff' }}>{buyQty.toLocaleString()} unit {vendItem.itemName}</strong> seharga <strong style={{ color: 'var(--color-wl-light)' }}>{totalCostWl} WL</strong> (Nilai absolut bulat).
                  </div>
                </div>
              )}

              {/* Calculated Total Price Card (Strictly Whole Integer WL, no decimals) */}
              <div className="calc-result-box" style={{ background: 'rgba(9, 13, 22, 0.85)', borderColor: 'rgba(245, 158, 11, 0.3)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Pembayaran (WL):</span>
                  <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-wl-light)' }}>
                    {costBreakdown.formatted} ({totalCostWl} WL)
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)', paddingTop: '0.35rem', borderTop: '1px dashed var(--border-subtle)' }}>
                  <span>Saldo WL Pembeli: <strong style={{ color: '#fff' }}>{buyerWlBalance} WL</strong></span>
                  <span>Sisa Saldo: <strong style={{ color: (buyerWlBalance - totalCostWl) >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>{Math.max(0, buyerWlBalance - totalCostWl)} WL</strong></span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={onClose}>
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn btn-gold"
                  disabled={buyQty <= 0 || totalCostWl <= 0 || currentStock <= 0}
                >
                  <span>Lanjut Ke Trade Confirmation</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Growtopia Official Trade Confirmation Screen */}
          {step === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="gt-confirm-banner">
                <ShieldCheck size={28} color="var(--color-success)" />
                <div>
                  <h4 style={{ color: '#fff', fontSize: '1.1rem', margin: 0 }}>
                    Trade Confirmation Screen
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                    Periksa kembali rincian transaksi sebelum konfirmasi pembelian.
                  </p>
                </div>
              </div>

              <div className="gt-confirm-summary-table">
                <div className="gt-confirm-row">
                  <span className="gt-confirm-label">Nama Barang:</span>
                  <span className="gt-confirm-val" style={{ color: 'var(--color-dl-light)', fontWeight: 700 }}>
                    {vendItem.itemName}
                  </span>
                </div>
                <div className="gt-confirm-row">
                  <span className="gt-confirm-label">Jumlah Yang Didapatkan:</span>
                  <span className="gt-confirm-val mono" style={{ color: '#fff', fontWeight: 800, fontSize: '1.05rem' }}>
                    {buyQty.toLocaleString()} unit
                  </span>
                </div>
                <div className="gt-confirm-row">
                  <span className="gt-confirm-label">Rate Vending:</span>
                  <span className="gt-confirm-val mono">{vendItem.targetSellRate}</span>
                </div>
                <div className="gt-confirm-row highlight">
                  <span className="gt-confirm-label" style={{ color: 'var(--color-wl-light)', fontWeight: 700 }}>
                    TOTAL PEMBAYARAN:
                  </span>
                  <span className="gt-confirm-val mono" style={{ color: 'var(--color-wl-light)', fontWeight: 800, fontSize: '1.25rem' }}>
                    {costBreakdown.formatted} ({totalCostWl} WL)
                  </span>
                </div>
              </div>

              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.75rem', color: '#fca5a5' }}>
                ⚠️ <strong>Anti-Scam Confirmation:</strong> Pastikan nama barang, jumlah unit, dan lock yang dibayarkan sudah sesuai sebelum menekan tombol Beli.
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                  Kembali
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                  onClick={handleFinalConfirmPurchase}
                >
                  <CheckCircle2 size={16} />
                  <span>Konfirmasi Pembelian ({totalCostWl} WL)</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* In-Game Growtopia Dialog for Errors */}
      <GrowtopiaDialogModal
        isOpen={Boolean(dialogError)}
        message={dialogError}
        onClose={() => setDialogError(null)}
        type="warning"
      />
    </>
  );
}

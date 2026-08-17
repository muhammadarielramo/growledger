import React, { useState } from 'react';
import { Sparkles, Calculator, Plus, Gem, ArrowRight, ShieldCheck } from 'lucide-react';
import { calculateSspProfit, wlToBreakdown, formatNum } from '../utils/currency';
import { getJakartaDateString } from '../utils/date';

export default function SspQuickCalculator({ onAddTransaction, settings, worlds }) {
  // Input states tailored for Small Seed Pack (149 seeds)
  const [packCount, setPackCount] = useState(1);
  const [seedsPerPack, setSeedsPerPack] = useState(149);
  const [gemCostPerPack, setGemCostPerPack] = useState(settings?.sspPriceGems || 500);
  const [gemRate, setGemRate] = useState(settings?.gemToWlRate || 1500);
  const [seedRatePerWl, setSeedRatePerWl] = useState(149); // 149 seed per 1 WL
  const [selectedWorld, setSelectedWorld] = useState('KGGGM');
  const [buyMode, setBuyMode] = useState('gems'); // 'gems' or 'direct_wl'
  const [directBuyCostWl, setDirectBuyCostWl] = useState(0.33);

  // Compute live profit stats
  const stats = calculateSspProfit({
    packCount: parseFloat(packCount) || 1,
    gemCostPerPack: parseFloat(gemCostPerPack) || 500,
    gemRate: parseFloat(gemRate) || 1500,
    seedsPerPack: parseFloat(seedsPerPack) || 149,
    seedRatePerWl: parseFloat(seedRatePerWl) || 149,
    directBuyCostWl: buyMode === 'direct_wl' ? (parseFloat(directBuyCostWl) || 0) : 0
  });

  const handleSaveToLedger = () => {
    const newTx = {
      id: 'tx-ssp-' + Date.now(),
      date: getJakartaDateString(),
      world: selectedWorld,
      itemName: `Small Seed Pack (${stats.totalSeeds} Seed)`,
      type: 'SELL',
      quantity: stats.totalSeeds,
      unitRate: `${seedRatePerWl} seed/1 WL`,
      seedsPerWl: seedRatePerWl,
      buyCostWl: stats.costInWl,
      sellRevenueWl: stats.revenueInWl,
      netProfitWl: stats.netProfitWl,
      notes: `Penjualan ${stats.totalSeeds} seed SSP (${packCount} pack @ ${gemCostPerPack} Gems). Rate: ${seedRatePerWl}/1 WL`,
      status: 'COMPLETED'
    };

    onAddTransaction(newTx);
  };

  return (
    <div className="ssp-box">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="ssp-badge">
            <Sparkles size={13} />
            <span>Kalkulator & Logger Otomatis SSP</span>
          </div>
          <h2 style={{ fontSize: '1.35rem', color: '#fff' }}>
            Beli Small Seed Pack (SSP) & Jual 149 Seed
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Hitung profit modal Gems/WL vs hasil penjualan seed dengan tepat.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={handleSaveToLedger}
          style={{ whiteSpace: 'nowrap' }}
        >
          <Plus size={16} />
          <span>Simpan Ke Ledger</span>
        </button>
      </div>

      <div className="ssp-grid">
        {/* Form Column 1: Jumlah Pack & Target Seed */}
        <div className="form-group">
          <label className="form-label">Jumlah SSP Pack (Beli)</label>
          <input
            type="number"
            min="1"
            className="form-input mono"
            value={packCount}
            onChange={(e) => setPackCount(e.target.value)}
            placeholder="1"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Hasil Seed per Pack</label>
          <input
            type="number"
            min="1"
            className="form-input mono"
            value={seedsPerPack}
            onChange={(e) => setSeedsPerPack(e.target.value)}
            placeholder="149"
          />
        </div>

        {/* Form Column 2: Rate Penjualan */}
        <div className="form-group">
          <label className="form-label">Rate Jual Seed (per 1 WL)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input
              type="number"
              min="1"
              className="form-input mono"
              value={seedRatePerWl}
              onChange={(e) => setSeedRatePerWl(e.target.value)}
              placeholder="149"
            />
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
              seed / WL
            </span>
          </div>
        </div>

        {/* Form Column 3: World & Modal Type */}
        <div className="form-group">
          <label className="form-label">World Tempat Jual</label>
          <select
            className="form-select"
            value={selectedWorld}
            onChange={(e) => setSelectedWorld(e.target.value)}
          >
            {worlds.map((w) => (
              <option key={w.id} value={w.name}>
                {w.name} ({w.type})
              </option>
            ))}
          </select>
        </div>

        {/* Form Column 4: Modal Calculation */}
        <div className="form-group">
          <label className="form-label">Metode Pembelian Modal</label>
          <select
            className="form-select"
            value={buyMode}
            onChange={(e) => setBuyMode(e.target.value)}
          >
            <option value="gems">Gems Store (500 Gems/pack)</option>
            <option value="direct_wl">Beli WL Langsung (Player)</option>
          </select>
        </div>

        {buyMode === 'gems' ? (
          <div className="form-group">
            <label className="form-label">Rate Gems (Gems per 1 WL)</label>
            <input
              type="number"
              className="form-input mono"
              value={gemRate}
              onChange={(e) => setGemRate(e.target.value)}
              placeholder="1500"
            />
          </div>
        ) : (
          <div className="form-group">
            <label className="form-label">Total Modal WL</label>
            <input
              type="number"
              step="0.01"
              className="form-input mono"
              value={directBuyCostWl}
              onChange={(e) => setDirectBuyCostWl(e.target.value)}
              placeholder="0.33"
            />
          </div>
        )}
      </div>

      {/* Live Calculation Results Box */}
      <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div className="calc-result-box">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            SUMMARY STOK SEED
          </span>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#fff' }}>
            {stats.totalSeeds} Seed
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Dari {packCount} Small Seed Pack ({stats.totalGems.toLocaleString()} Gems)
          </span>
        </div>

        <div className="calc-result-box">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            ESTIMASI MODAL
          </span>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-bgl-light)' }}>
            {stats.costBreakdown.formatted}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            {formatNum(stats.costInWl, 2)} WL total modal
          </span>
        </div>

        <div className="calc-result-box">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            ESTIMASI OMZET (PENJUALAN)
          </span>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-dl-light)' }}>
            {stats.revenueBreakdown.formatted}
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            @ Rate {seedRatePerWl} seed per 1 WL
          </span>
        </div>

        <div className="calc-result-box" style={{ borderColor: 'rgba(16, 185, 129, 0.4)', background: 'rgba(16, 185, 129, 0.08)' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 700 }}>
            ESTIMASI PROFIT BERSIH
          </span>
          <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-success)' }}>
            +{stats.profitBreakdown.formatted}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              +{formatNum(stats.netProfitWl, 2)} WL
            </span>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-success)' }}>
              Margin: {stats.marginPercent}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

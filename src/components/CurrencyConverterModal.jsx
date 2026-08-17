import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, Gem, Banknote } from 'lucide-react';
import { wlToBreakdown, formatNum, formatRupiah, WL_PER_DL, WL_PER_BGL } from '../utils/currency';

export default function CurrencyConverterModal({ isOpen, onClose }) {
  // Single source of truth: total WL
  const [totalWl, setTotalWl] = useState(100);

  // Market Rate Configs
  const [gemRate, setGemRate] = useState('1500'); // 1500 Gems = 1 WL
  const [idrPerDl, setIdrPerDl] = useState('4000'); // Rp 4.000 per 1 DL (Rp 40 / WL)

  // Local string inputs for smooth typing
  const [bglInput, setBglInput] = useState('0.01');
  const [dlInput, setDlInput] = useState('1');
  const [wlInput, setWlInput] = useState('100');
  const [idrInput, setIdrInput] = useState('4000');

  useEffect(() => {
    if (isOpen) {
      // Sync on open
      const rate = Math.max(1, parseFloat(idrPerDl) || 4000);
      const wl = Math.max(0, parseFloat(wlInput) || 100);
      setTotalWl(wl);
      setDlInput((wl / 100).toString());
      setBglInput((wl / 10000).toString());
      setIdrInput(Math.round((wl / 100) * rate).toString());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentIdrRatePerDl = Math.max(1, parseFloat(idrPerDl) || 4000);
  const idrPerWl = currentIdrRatePerDl / 100;
  const idrPerBgl = currentIdrRatePerDl * 100;

  // Single quantity calculations
  const currentTotalWl = Math.max(0, totalWl || 0);
  const totalDl = currentTotalWl / 100;
  const totalBgl = currentTotalWl / 10000;
  const breakdown = wlToBreakdown(currentTotalWl);
  const totalGems = currentTotalWl * (parseFloat(gemRate) || 1500);
  const totalRupiah = totalDl * currentIdrRatePerDl;

  // Handlers for bidirectional input syncing
  const handleWlChange = (val) => {
    setWlInput(val);
    const wlVal = Math.max(0, parseFloat(val) || 0);
    setTotalWl(wlVal);
    const dlVal = wlVal / 100;
    setDlInput(val === '' ? '' : dlVal.toString());
    setBglInput(val === '' ? '' : (wlVal / 10000).toString());
    setIdrInput(val === '' ? '' : Math.round(dlVal * currentIdrRatePerDl).toString());
  };

  const handleDlChange = (val) => {
    setDlInput(val);
    const dlVal = Math.max(0, parseFloat(val) || 0);
    const wlVal = dlVal * 100;
    setTotalWl(wlVal);
    setWlInput(val === '' ? '' : wlVal.toString());
    setBglInput(val === '' ? '' : (dlVal / 100).toString());
    setIdrInput(val === '' ? '' : Math.round(dlVal * currentIdrRatePerDl).toString());
  };

  const handleBglChange = (val) => {
    setBglInput(val);
    const bglVal = Math.max(0, parseFloat(val) || 0);
    const wlVal = bglVal * 10000;
    setTotalWl(wlVal);
    setDlInput(val === '' ? '' : (bglVal * 100).toString());
    setWlInput(val === '' ? '' : wlVal.toString());
    setIdrInput(val === '' ? '' : Math.round(bglVal * 100 * currentIdrRatePerDl).toString());
  };

  const handleIdrChange = (val) => {
    setIdrInput(val);
    const idrVal = Math.max(0, parseFloat(val) || 0);
    const dlVal = idrVal / currentIdrRatePerDl;
    const wlVal = dlVal * 100;
    setTotalWl(wlVal);
    setDlInput(val === '' ? '' : dlVal.toString());
    setWlInput(val === '' ? '' : wlVal.toString());
    setBglInput(val === '' ? '' : (dlVal / 100).toString());
  };

  const handleRateDlChange = (newRateDl) => {
    const rate = Math.max(1, parseFloat(newRateDl) || 4000);
    setIdrPerDl(newRateDl);
    setIdrInput(Math.round(totalDl * rate).toString());
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="gt-vend-icon-badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--color-success)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
              <ArrowLeftRight size={18} />
            </div>
            <div>
              <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2rem' }}>
                Kalkulator & Konverter Lock Growtopia
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Konversi otomatis antara BGL, DL, WL, Gems & Rupiah (IDR)
              </span>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          
          {/* Rate Setup Panel (Gems & IDR Market Rate) */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', background: 'rgba(10, 14, 23, 0.6)', padding: '0.9rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
            
            {/* IDR Rate Setup */}
            <div>
              <label className="form-label" style={{ marginBottom: '0.35rem', color: 'var(--color-success)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Banknote size={14} />
                <span>Rate Rupiah per 1 DL:</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input
                  type="number"
                  min="1"
                  className="form-input mono"
                  style={{ fontWeight: 700 }}
                  value={idrPerDl}
                  onChange={(e) => handleRateDlChange(e.target.value)}
                  placeholder="4000"
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Rp / DL</span>
              </div>
              
              {/* Preset Rate Badges */}
              <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.4rem', flexWrap: 'wrap' }}>
                {[3500, 4000, 4500, 5000].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    className="tag-badge"
                    style={{
                      fontSize: '0.65rem',
                      cursor: 'pointer',
                      background: currentIdrRatePerDl === rate ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                      color: currentIdrRatePerDl === rate ? 'var(--color-success)' : 'var(--text-muted)',
                      border: currentIdrRatePerDl === rate ? '1px solid var(--color-success)' : '1px solid var(--border-subtle)',
                      padding: '0.15rem 0.45rem'
                    }}
                    onClick={() => handleRateDlChange(rate.toString())}
                  >
                    Rp {rate.toLocaleString('id-ID')}
                  </button>
                ))}
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'block', marginTop: '0.25rem' }}>
                (≈ Rp {formatNum(idrPerWl, 0)}/WL &bull; Rp {formatNum(idrPerBgl, 0)}/BGL)
              </span>
            </div>

            {/* Gems Rate Setup */}
            <div>
              <label className="form-label" style={{ marginBottom: '0.35rem', color: '#f472b6', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Gem size={14} />
                <span>Rate Gems per 1 WL:</span>
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <input
                  type="number"
                  min="1"
                  className="form-input mono"
                  style={{ fontWeight: 700 }}
                  value={gemRate}
                  onChange={(e) => setGemRate(e.target.value)}
                  placeholder="1500"
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>Gems/WL</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', display: 'block', marginTop: '0.4rem' }}>
                Standar SSP / Pack Shop (1.500 Gems = 1 WL)
              </span>
            </div>
          </div>

          {/* Inputs Grid (BGL, DL, WL & Rupiah) */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem' }}>
            
            {/* BGL */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--color-bgl-light)', fontSize: '0.8rem', fontWeight: 700 }}>
                🌐 BGL (Blue Gem Lock)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                className="form-input mono"
                style={{ fontSize: '1.1rem', fontWeight: 700 }}
                placeholder="0"
                value={bglInput}
                onChange={(e) => handleBglChange(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>1 BGL = 100 DL</span>
            </div>

            {/* DL */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--color-dl-light)', fontSize: '0.8rem', fontWeight: 700 }}>
                🔷 DL (Diamond Lock)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                className="form-input mono"
                style={{ fontSize: '1.1rem', fontWeight: 700 }}
                placeholder="0"
                value={dlInput}
                onChange={(e) => handleDlChange(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>1 DL = 100 WL</span>
            </div>

            {/* WL */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--color-wl-light)', fontSize: '0.8rem', fontWeight: 700 }}>
                🪙 WL (World Lock)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                className="form-input mono"
                style={{ fontSize: '1.1rem', fontWeight: 700 }}
                placeholder="0"
                value={wlInput}
                onChange={(e) => handleWlChange(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Unit Dasar</span>
            </div>

            {/* Rupiah (IDR) */}
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--color-success)', fontSize: '0.8rem', fontWeight: 700 }}>
                💵 Rupiah (IDR)
              </label>
              <input
                type="number"
                min="0"
                step="100"
                className="form-input mono"
                style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-success)' }}
                placeholder="4000"
                value={idrInput}
                onChange={(e) => handleIdrChange(e.target.value)}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Rate Pasar IDN</span>
            </div>
          </div>

          {/* Highlighted Rupiah Value Card */}
          <div style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.08) 100%)', border: '1px solid rgba(16, 185, 129, 0.35)', borderRadius: 'var(--radius-md)', padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <span>ESTIMASI NILAI RUPIAH (IDR)</span>
              </div>
              <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-success)', marginTop: '0.2rem' }}>
                {formatRupiah(totalRupiah)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Berdasarkan Rate:</div>
              <div className="mono" style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 700 }}>
                Rp {formatNum(currentIdrRatePerDl, 0)} / 1 DL
              </div>
            </div>
          </div>

          {/* Detailed Conversion Results */}
          <div className="calc-result-box" style={{ gap: '0.65rem' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              RINCIAN KONVERSI LENGKAP
            </div>

            <div className="calc-row">
              <span style={{ color: 'var(--text-muted)' }}>Format Mata Uang Lock:</span>
              <span className="mono" style={{ fontWeight: 800, color: 'var(--color-wl-light)', fontSize: '1.1rem' }}>
                {breakdown.formatted}
              </span>
            </div>

            <div className="calc-row">
              <span style={{ color: 'var(--text-muted)' }}>Total World Lock (WL):</span>
              <span className="mono" style={{ fontWeight: 700, color: '#fff' }}>
                {formatNum(currentTotalWl, 2)} WL
              </span>
            </div>

            <div className="calc-row">
              <span style={{ color: 'var(--text-muted)' }}>Total Diamond Lock (DL):</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--color-dl-light)' }}>
                {formatNum(totalDl, 2)} DL
              </span>
            </div>

            <div className="calc-row">
              <span style={{ color: 'var(--text-muted)' }}>Total Blue Gem Lock (BGL):</span>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--color-bgl-light)' }}>
                {formatNum(totalBgl, 4)} BGL
              </span>
            </div>

            <div className="calc-row">
              <span style={{ color: 'var(--text-muted)' }}>Setara Jumlah Gems:</span>
              <span className="mono" style={{ fontWeight: 700, color: '#f472b6' }}>
                💎 {formatNum(totalGems, 0)} Gems
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
          <button className="btn btn-primary" onClick={onClose}>
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
}

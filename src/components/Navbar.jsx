import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ReceiptText, Store, Calculator, ArrowLeftRight, Download, Upload, PlusCircle, Clock, Globe, Settings2 } from 'lucide-react';
import { getJakartaLiveDateTimeString } from '../utils/date';

export default function Navbar({
  activeTab,
  setActiveTab,
  worlds = [],
  activeWorld = 'KGGGM',
  onSelectWorld,
  onOpenWorldManager,
  onOpenConverter,
  onOpenAddTx,
  onExportData,
  onImportData
}) {
  const [liveDateTime, setLiveDateTime] = useState(getJakartaLiveDateTimeString);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveDateTime(getJakartaLiveDateTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <nav className="navbar">
      <div className="brand-logo">
        <div className="brand-icon">💎</div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="brand-title">GrowLedger</span>
            <span className="brand-badge">PRO</span>
          </div>
          <div
            className="mono"
            style={{
              fontSize: '0.72rem',
              color: 'var(--color-success)',
              marginTop: '0.15rem',
              whiteSpace: 'nowrap',
              fontWeight: 600,
              letterSpacing: '0.2px',
              opacity: 0.9
            }}
          >
            {liveDateTime}
          </div>
        </div>
      </div>

      <div className="nav-tabs">
        <button
          className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={17} />
          <span>Dashboard</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'ledger' ? 'active' : ''}`}
          onClick={() => setActiveTab('ledger')}
        >
          <ReceiptText size={17} />
          <span>Ledger</span>
        </button>

        <button
          className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
          onClick={() => setActiveTab('inventory')}
        >
          <Store size={17} />
          <span>Vending</span>
        </button>
      </div>

      <div className="nav-actions">
        {/* World Quick Switcher & Manager */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Globe size={14} style={{ position: 'absolute', left: '10px', color: 'var(--color-dl-light)', pointerEvents: 'none' }} />
            <select
              className="form-select mono"
              style={{
                paddingLeft: '2rem',
                paddingRight: '1.5rem',
                fontSize: '0.85rem',
                fontWeight: 700,
                borderColor: 'rgba(56, 189, 248, 0.4)',
                background: 'rgba(15, 23, 42, 0.85)',
                color: '#fff',
                cursor: 'pointer',
                width: 'auto',
                minWidth: '135px'
              }}
              value={activeWorld}
              onChange={(e) => onSelectWorld(e.target.value)}
              title="Pilih World Aktif"
            >
              <option value="ALL">Semua World</option>
              {worlds.map(w => (
                <option key={w.id} value={w.name}>{w.name}</option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-secondary btn-icon-only"
            onClick={onOpenWorldManager}
            title="Kelola & Tambah World"
            style={{ padding: '0.45rem', borderColor: 'rgba(56, 189, 248, 0.3)' }}
          >
            <Settings2 size={15} style={{ color: 'var(--color-dl-light)' }} />
          </button>
        </div>

        <button
          className="btn btn-secondary"
          onClick={onOpenConverter}
          title="Kalkulator Mata Uang (BGL / DL / WL / Gems)"
        >
          <ArrowLeftRight size={16} />
          <span>Konverter</span>
        </button>

        <button
          className="btn btn-primary"
          onClick={onOpenAddTx}
        >
          <PlusCircle size={16} />
          <span>Catat Transaksi</span>
        </button>

        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <button
            className="btn btn-secondary btn-icon-only"
            onClick={onExportData}
            title="Export Backup JSON"
          >
            <Download size={16} />
          </button>
          <label
            className="btn btn-secondary btn-icon-only"
            style={{ cursor: 'pointer' }}
            title="Import Backup JSON"
          >
            <Upload size={16} />
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={onImportData}
            />
          </label>
        </div>
      </div>
    </nav>
  );
}


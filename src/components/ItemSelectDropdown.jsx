import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Check, Package, Sparkles } from 'lucide-react';
import { getItemsCatalog, saveCustomItem } from '../utils/itemsDatabase';

export default function ItemSelectDropdown({ value, onChange, onSelectExtraInfo }) {
  const [catalog, setCatalog] = useState(getItemsCatalog);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddCustomModal, setShowAddCustomModal] = useState(false);
  const [newCustomItemName, setNewCustomItemName] = useState('');
  const [newCustomCategory, setNewCustomCategory] = useState('Farmable Seed');

  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredItems = catalog.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelectItem = (item) => {
    onChange(item.name);
    if (onSelectExtraInfo) {
      onSelectExtraInfo(item);
    }
    setIsOpen(false);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!newCustomItemName.trim()) return;

    const newItem = {
      id: 'custom-' + Date.now(),
      name: newCustomItemName.trim(),
      category: newCustomCategory,
      rarity: 50,
      iconText: newCustomCategory.includes('Seed') ? '🌱' : '📦'
    };

    const updatedCatalog = saveCustomItem(newItem);
    setCatalog(updatedCatalog);
    onChange(newItem.name);
    if (onSelectExtraInfo) onSelectExtraInfo(newItem);

    setNewCustomItemName('');
    setShowAddCustomModal(false);
    setIsOpen(false);
  };

  return (
    <div style={{ position: 'relative', width: '100%' }} ref={wrapperRef}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
        <input
          type="text"
          className="form-input"
          style={{ flex: 1, minWidth: 0 }}
          placeholder="Ketik / Pilih nama item Growtopia..."
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          required
        />
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: '0.65rem 0.75rem', fontSize: '0.8rem', whiteSpace: 'nowrap', flexShrink: 0 }}
          onClick={() => setIsOpen(!isOpen)}
        >
          <Package size={15} />
          <span>Catalog ({catalog.length})</span>
        </button>
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            background: 'var(--bg-surface-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-glass)',
            zIndex: 500,
            maxHeight: '320px',
            overflowY: 'auto',
            padding: '0.5rem'
          }}
        >
          {/* Quick Search inside Dropdown */}
          <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2rem', fontSize: '0.8rem', height: '34px' }}
              placeholder="Cari item (mis. SSP, Dirt Seed, Chandelier)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {filteredItems.length === 0 ? (
              <div style={{ padding: '0.75rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Item "{searchTerm}" tidak ditemukan di database.
                <button
                  type="button"
                  style={{
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    color: 'var(--color-success)',
                    padding: '0.4rem 0.8rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem'
                  }}
                  onClick={() => {
                    setNewCustomItemName(searchTerm);
                    setShowAddCustomModal(true);
                  }}
                >
                  <Plus size={13} />
                  <span>Tambahkan "{searchTerm}" ke Database</span>
                </button>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    background: value === item.name ? 'rgba(16, 185, 129, 0.15)' : 'transparent',
                    transition: 'background 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (value !== item.name) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  }}
                  onMouseLeave={(e) => {
                    if (value !== item.name) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    {item.iconUrl ? (
                      <img
                        src={item.iconUrl}
                        alt={item.name}
                        style={{ width: '24px', height: '24px', objectFit: 'contain', borderRadius: '4px' }}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <span style={{ fontSize: '1.2rem' }}>{item.iconText || '📦'}</span>
                    )}
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#fff' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {item.category} {item.defaultSeedYield ? `• ~${item.defaultSeedYield} seeds/pack` : ''}
                      </div>
                    </div>
                  </div>

                  {value === item.name && (
                    <Check size={14} style={{ color: 'var(--color-success)' }} />
                  )}
                </div>
              ))
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '0.5rem', paddingTop: '0.4rem', textAlign: 'center' }}>
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-dl-light)',
                fontSize: '0.75rem',
                cursor: 'pointer',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
              onClick={() => setShowAddCustomModal(true)}
            >
              <Plus size={13} />
              <span>Tambah Item kustom ke Database</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal Add Custom Item to Database */}
      {showAddCustomModal && (
        <div className="modal-overlay" onClick={() => setShowAddCustomModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={16} style={{ color: 'var(--color-success)' }} />
                <span>Tambah Item Baru Ke Database GrowLedger</span>
              </h3>
              <button className="btn-close" onClick={() => setShowAddCustomModal(false)}>✕</button>
            </div>

            <form onSubmit={handleAddCustom} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nama Item Growtopia</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="misal: Laser Grid Seed"
                  required
                  value={newCustomItemName}
                  onChange={(e) => setNewCustomItemName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Kategori Item</label>
                <select
                  className="form-select"
                  value={newCustomCategory}
                  onChange={(e) => setNewCustomCategory(e.target.value)}
                >
                  <option value="Farmable Seed">Farmable Seed</option>
                  <option value="Seed Pack">Seed Pack</option>
                  <option value="Block">Block / Material</option>
                  <option value="Lock & Currency">Lock & Currency</option>
                  <option value="Equipment">Equipment / Vending</option>
                  <option value="Consumable">Consumable</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddCustomModal(false)}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary">
                  Simpan Ke Database Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

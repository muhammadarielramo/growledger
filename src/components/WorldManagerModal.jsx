import React, { useState } from 'react';
import { Globe, Plus, Trash2, Edit3, Check, Store, ShieldCheck, X, AlertTriangle, ArrowRight } from 'lucide-react';

export default function WorldManagerModal({
  isOpen,
  onClose,
  worlds,
  activeWorld,
  onSelectWorld,
  onAddWorld,
  onEditWorld,
  onDeleteWorld
}) {
  const [editingWorldId, setEditingWorldId] = useState(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteConfirmWorld, setDeleteConfirmWorld] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'Vending World Store',
    lockType: 'World Lock',
    owner: 'Self'
  });

  if (!isOpen) return null;

  const handleStartCreate = () => {
    setEditingWorldId(null);
    setFormData({
      name: '',
      type: 'Vending World Store',
      lockType: 'World Lock',
      owner: 'Self'
    });
    setIsCreating(true);
  };

  const handleStartEdit = (world) => {
    setIsCreating(false);
    setEditingWorldId(world.id);
    setFormData({
      name: world.name,
      type: world.type || 'Vending World Store',
      lockType: world.lockType || 'World Lock',
      owner: world.owner || 'Self'
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = formData.name.trim().toUpperCase();
    if (!cleanName) return;

    if (isCreating) {
      // Check duplicate
      if (worlds.some(w => w.name.toUpperCase() === cleanName)) {
        alert(`World dengan nama "${cleanName}" sudah ada!`);
        return;
      }

      const newWorld = {
        id: 'w-' + cleanName.toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + Date.now(),
        name: cleanName,
        type: formData.type,
        lockType: formData.lockType,
        owner: formData.owner || 'Self'
      };

      onAddWorld(newWorld);
      onSelectWorld(newWorld.name);
      setIsCreating(false);
    } else if (editingWorldId) {
      const oldWorld = worlds.find(w => w.id === editingWorldId);
      const updatedWorld = {
        ...oldWorld,
        name: cleanName,
        type: formData.type,
        lockType: formData.lockType,
        owner: formData.owner || 'Self'
      };

      onEditWorld(updatedWorld, oldWorld?.name);
      setEditingWorldId(null);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="gt-vend-icon-badge" style={{ background: 'rgba(56, 189, 248, 0.15)', color: 'var(--color-dl-light)', borderColor: 'rgba(56, 189, 248, 0.3)' }}>
              <Globe size={18} />
            </div>
            <div>
              <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2rem' }}>
                Kelola Multi-World GrowLedger
              </h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Tambah dan pilih world toko/farm/storage Anda
              </span>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Header Action: Add World Button */}
          {!isCreating && !editingWorldId && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Daftar World Terdaftar ({worlds.length})
              </span>
              <button
                type="button"
                className="btn btn-primary"
                style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}
                onClick={handleStartCreate}
              >
                <Plus size={14} />
                <span>Tambah World Baru</span>
              </button>
            </div>
          )}

          {/* Form for Creating or Editing World */}
          {(isCreating || editingWorldId) && (
            <form onSubmit={handleSubmit} className="glass-card" style={{ padding: '1.25rem', border: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0, color: 'var(--color-dl-light)', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {isCreating ? <Plus size={16} /> : <Edit3 size={16} />}
                  <span>{isCreating ? 'Tambah World Baru' : 'Edit Detail World'}</span>
                </h4>
                <button
                  type="button"
                  className="btn-close"
                  style={{ fontSize: '0.85rem' }}
                  onClick={() => {
                    setIsCreating(false);
                    setEditingWorldId(null);
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="form-group">
                  <label className="form-label">Nama World (Huruf Kapital)</label>
                  <input
                    type="text"
                    className="form-input mono"
                    style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}
                    placeholder="CONTOH: BUYGEMS"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value.toUpperCase() })}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Tipe / Kategori World</label>
                    <select
                      className="form-select"
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    >
                      <option value="Vending World Store">Toko Vending (Store)</option>
                      <option value="Farm World">Farm World (Pertanian)</option>
                      <option value="Storage World">Storage / Gudang</option>
                      <option value="Trade World">Trade / Perdagangan</option>
                      <option value="Main World">World Utama</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Jenis Kunci (Lock Type)</label>
                    <select
                      className="form-select"
                      value={formData.lockType}
                      onChange={(e) => setFormData({ ...formData, lockType: e.target.value })}
                    >
                      <option value="World Lock">World Lock (WL)</option>
                      <option value="Diamond Lock">Diamond Lock (DL)</option>
                      <option value="Blue Gem Lock">Blue Gem Lock (BGL)</option>
                      <option value="Royal Lock">Royal Lock</option>
                      <option value="Builder's Lock">Builder's Lock</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Owner / Pemilik World</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Nama akun pemilik (misal: Self atau nama player)"
                    value={formData.owner}
                    onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setIsCreating(false);
                      setEditingWorldId(null);
                    }}
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {isCreating ? 'Simpan World' : 'Update World'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* List of Worlds */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '340px', overflowY: 'auto', paddingRight: '0.25rem' }}>
            {worlds.map((world) => {
              const isActive = activeWorld === world.name;

              return (
                <div
                  key={world.id}
                  className={`gt-mode-select-card ${isActive ? 'selected' : ''}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.85rem 1rem'
                  }}
                  onClick={() => onSelectWorld(world.name)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: isActive ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        border: isActive ? '1px solid var(--color-success)' : '1px solid var(--border-subtle)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: isActive ? 'var(--color-success)' : 'var(--text-muted)'
                      }}
                    >
                      <Store size={18} />
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span className="mono" style={{ fontWeight: 800, fontSize: '1rem', color: '#fff', letterSpacing: '0.5px' }}>
                          {world.name}
                        </span>
                        {isActive && (
                          <span className="tag-badge tag-sell" style={{ fontSize: '0.65rem', padding: '0.1rem 0.4rem' }}>
                            <Check size={10} />
                            <span>AKTIF</span>
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                        {world.type || 'Vending World'} &bull; {world.lockType || 'World Lock'}
                      </div>
                    </div>
                  </div>

                  {/* Actions for this world */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon-only"
                      style={{ padding: '0.35rem' }}
                      onClick={() => handleStartEdit(world)}
                      title="Edit World"
                    >
                      <Edit3 size={13} />
                    </button>
                    {worlds.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-icon-only"
                        style={{ padding: '0.35rem', color: 'var(--color-danger)' }}
                        onClick={() => setDeleteConfirmWorld(world)}
                        title="Hapus World"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            💡 Setiap world memiliki catatan Ledger & Inventaris Vending terpisah.
          </span>
          <button className="btn btn-secondary" onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>

      {/* Delete World Confirmation Dialog */}
      {deleteConfirmWorld && (
        <div className="gt-dialog-overlay" onClick={() => setDeleteConfirmWorld(null)}>
          <div className="gt-dialog-box" style={{ borderColor: '#ef4444' }} onClick={(e) => e.stopPropagation()}>
            <div className="gt-dialog-header" style={{ background: 'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%)', borderBottomColor: '#ef4444' }}>
              <div className="gt-dialog-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
                <Trash2 size={16} />
                <span>Hapus World {deleteConfirmWorld.name}</span>
              </div>
              <button className="gt-dialog-close" onClick={() => setDeleteConfirmWorld(null)}>✕</button>
            </div>
            <div className="gt-dialog-body">
              <div className="gt-dialog-content">
                <div className="gt-message-bubble">
                  <p className="gt-message-text" style={{ color: '#fff' }}>
                    Apakah Anda yakin ingin menghapus world <strong>{deleteConfirmWorld.name}</strong>?
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
                    ⚠️ Semua transaksi dan vending machine yang terdaftar di world ini akan ikut terhapus dari Ledger.
                  </p>
                </div>
              </div>
            </div>
            <div className="gt-dialog-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmWorld(null)}>
                Batal
              </button>
              <button
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' }}
                onClick={() => {
                  onDeleteWorld(deleteConfirmWorld.id, deleteConfirmWorld.name);
                  setDeleteConfirmWorld(null);
                }}
              >
                Ya, Hapus World
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

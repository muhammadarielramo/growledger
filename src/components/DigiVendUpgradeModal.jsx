import React from 'react';
import { Sparkles, Gem, ArrowUpCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { VEND_CONSTANTS } from '../utils/vendingConstants';

export default function DigiVendUpgradeModal({
  isOpen,
  onClose,
  vendItem,
  onConfirmUpgrade
}) {
  if (!isOpen || !vendItem) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content gt-digivend-upgrade-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div className="gt-digivend-badge-icon">
              <Sparkles size={18} />
            </div>
            <div>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', margin: 0 }}>
                Upgrade to DigiVend Machine™
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#c084fc' }}>
                Player Appreciation Week 2020 Feature
              </span>
            </div>
          </div>
          <button className="btn-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Visual Showcase */}
          <div className="gt-digivend-showcase-box">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', margin: '0.5rem 0' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '0.25rem' }}>🎰</div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Vending Standar</span>
              </div>

              <div style={{ color: '#c084fc', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <ArrowUpCircle size={24} />
                <span style={{ fontSize: '0.75rem', fontWeight: 700, marginTop: '0.2rem' }}>4,000 Gems</span>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.2rem', marginBottom: '0.25rem' }}>⚡🤖</div>
                <span style={{ fontSize: '0.8rem', color: '#a855f7', fontWeight: 700 }}>DigiVend Machine</span>
              </div>
            </div>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginTop: '0.75rem', borderTop: '1px solid rgba(168, 85, 247, 0.2)', paddingTop: '0.75rem' }}>
              Meng-upgrade <strong>{vendItem.location || vendItem.itemName}</strong> menjadi <strong>DigiVend Machine</strong> akan membuka interface digital futuristik, tampilan status digital, dan identitas toko premium.
            </div>
          </div>

          {/* PAW 2020 Confirmation Notice */}
          <div style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '0.85rem', borderRadius: 'var(--radius-md)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
            <Gem size={20} color="#ec4899" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
            <div style={{ fontSize: '0.8rem', color: '#f3e8ff' }}>
              <strong>Konfirmasi Upgrade:</strong> Apakah Anda yakin ingin membelanjakan <strong>4.000 Gems</strong> untuk meng-upgrade Vending Machine ini?
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Batal
            </button>
            <button
              type="button"
              className="btn btn-primary"
              style={{ background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)', boxShadow: '0 4px 15px rgba(168, 85, 247, 0.4)' }}
              onClick={() => {
                onConfirmUpgrade(vendItem.id);
                onClose();
              }}
            >
              <CheckCircle size={16} />
              <span>Ya, Upgrade (4.000 Gems)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

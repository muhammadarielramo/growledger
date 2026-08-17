import React, { useState } from 'react';
import { Search, Trash2, Edit3, ArrowUpRight, ArrowDownLeft, Store, Calendar, FileSpreadsheet, FileText, RotateCcw, X, TrendingUp, Filter, Banknote, Download, ChevronDown } from 'lucide-react';
import { wlToBreakdown, formatNum, formatRupiah } from '../utils/currency';
import { getDateRangeBounds, isDateWithinRange, formatDateRangeLabel, formatToJakartaDate } from '../utils/date';
import { exportTransactionsToCsv, exportTransactionsToExcel } from '../utils/exportCsv';
import DateRangeFilter from './DateRangeFilter';

export default function LedgerTable({ transactions, onDeleteTransaction, onEditTransaction, activeWorld = 'ALL' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorld, setSelectedWorld] = useState('ALL');
  const [selectedType, setSelectedType] = useState('ALL');
  const [datePreset, setDatePreset] = useState('ALL');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [confirmDeleteTx, setConfirmDeleteTx] = useState(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Extract date range bounds
  const { startDate, endDate } = getDateRangeBounds(datePreset, customStartDate, customEndDate);

  // Filtering
  const filtered = transactions.filter(t => {
    const matchesSearch = !searchTerm.trim() ||
                          t.itemName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.world?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWorld = selectedWorld === 'ALL' || t.world === selectedWorld;
    const matchesType = selectedType === 'ALL' || t.type === selectedType;
    const matchesDate = isDateWithinRange(t.date, startDate, endDate);

    return matchesSearch && matchesWorld && matchesType && matchesDate;
  });

  // Calculate filtered totals for live summary (WL & IDR)
  const filteredRevenueWl = filtered.filter(t => t.currency !== 'IDR' && !t.sellRevenueIdr).reduce((acc, t) => acc + (parseFloat(t.sellRevenueWl) || 0), 0);
  const filteredCostWl = filtered.filter(t => t.currency !== 'IDR' && !t.buyCostIdr).reduce((acc, t) => acc + (parseFloat(t.buyCostWl) || 0), 0);
  const filteredProfitWl = filteredRevenueWl - filteredCostWl;

  const filteredRevenueIdr = filtered.reduce((acc, t) => acc + (parseFloat(t.sellRevenueIdr) || 0), 0);
  const filteredCostIdr = filtered.reduce((acc, t) => acc + (parseFloat(t.buyCostIdr) || 0), 0);
  const filteredProfitIdr = filteredRevenueIdr - filteredCostIdr;

  // Extract unique world names for dropdown filter
  const uniqueWorlds = Array.from(new Set(transactions.map(t => t.world).filter(Boolean)));

  // Check if any filter is active
  const hasActiveFilters = Boolean(
    searchTerm.trim() ||
    selectedWorld !== 'ALL' ||
    selectedType !== 'ALL' ||
    datePreset !== 'ALL' ||
    customStartDate ||
    customEndDate
  );

  const handleResetAllFilters = () => {
    setSearchTerm('');
    setSelectedWorld('ALL');
    setSelectedType('ALL');
    setDatePreset('ALL');
    setCustomStartDate('');
    setCustomEndDate('');
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      {/* Top Header & Search Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileSpreadsheet size={20} style={{ color: 'var(--color-success)' }} />
            <span>Riwayat Transaksi Ledger</span>
            {activeWorld !== 'ALL' && (
              <span className="tag-badge tag-world" style={{ fontSize: '0.75rem', marginLeft: '0.25rem' }}>
                <Store size={11} />
                <span>{activeWorld}</span>
              </span>
            )}
          </h2>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Menampilkan {filtered.length} dari {transactions.length} total transaksi {activeWorld !== 'ALL' ? `di World ${activeWorld}` : ''}
          </span>
        </div>

        {/* Filter Controls Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: '210px' }}>
            <Search size={15} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '2rem', fontSize: '0.85rem' }}
              placeholder="Cari item / world / note..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px'
                }}
                title="Hapus pencarian"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* World Filter */}
          <select
            className={`form-select ${selectedWorld !== 'ALL' ? 'active-filter-highlight' : ''}`}
            style={{ width: 'auto', fontSize: '0.85rem' }}
            value={selectedWorld}
            onChange={(e) => setSelectedWorld(e.target.value)}
          >
            <option value="ALL">Semua World</option>
            {uniqueWorlds.map(w => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            className={`form-select ${selectedType !== 'ALL' ? 'active-filter-highlight' : ''}`}
            style={{ width: 'auto', fontSize: '0.85rem' }}
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
          >
            <option value="ALL">Semua Tipe</option>
            <option value="BUY">Pembelian (BUY)</option>
            <option value="SELL">Penjualan (SELL)</option>
          </select>

          {/* Date Range Filter */}
          <DateRangeFilter
            preset={datePreset}
            onPresetChange={setDatePreset}
            customStartDate={customStartDate}
            customEndDate={customEndDate}
            onCustomStartDateChange={setCustomStartDate}
            onCustomEndDateChange={setCustomEndDate}
            onReset={() => {
              setDatePreset('ALL');
              setCustomStartDate('');
              setCustomEndDate('');
            }}
            showSummary={false}
          />

          {/* Unified Export Button with Dropdown (.xlsx & .csv) */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{
                padding: '0.45rem 0.85rem',
                fontSize: '0.82rem',
                borderColor: showExportMenu ? 'var(--color-success)' : 'rgba(16, 185, 129, 0.3)',
                background: showExportMenu ? 'rgba(16, 185, 129, 0.15)' : undefined
              }}
              onClick={() => setShowExportMenu(!showExportMenu)}
              title="Download rekap transaksi ke file Excel (.xlsx) atau CSV (.csv)"
            >
              <Download size={14} style={{ color: 'var(--color-success)' }} />
              <span>Ekspor Data</span>
              <ChevronDown size={13} style={{ opacity: 0.7, transform: showExportMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>

            {showExportMenu && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 110 }}
                  onClick={() => setShowExportMenu(false)}
                />
                <div
                  className="glass-card animate-fade-in"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    zIndex: 120,
                    width: '235px',
                    padding: '0.5rem',
                    background: 'rgba(15, 23, 42, 0.95)',
                    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
                    border: '1px solid rgba(16, 185, 129, 0.3)'
                  }}
                >
                  <button
                    type="button"
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.6rem 0.75rem',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      color: '#fff',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(16, 185, 129, 0.15)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    onClick={() => {
                      exportTransactionsToExcel(filtered, activeWorld);
                      setShowExportMenu(false);
                    }}
                  >
                    <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-success)', flexShrink: 0 }}>
                      <FileSpreadsheet size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Excel Spreadsheet</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Format resmi .xlsx</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.6rem 0.75rem',
                      background: 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-sm)',
                      color: '#fff',
                      cursor: 'pointer',
                      textAlign: 'left',
                      marginTop: '0.25rem',
                      transition: 'background 0.15s ease'
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(56, 189, 248, 0.15)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    onClick={() => {
                      exportTransactionsToCsv(filtered, activeWorld);
                      setShowExportMenu(false);
                    }}
                  >
                    <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-dl-light)', flexShrink: 0 }}>
                      <FileText size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>File CSV</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Format teks .csv (UTF-8)</div>
                    </div>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Active Filter Chips & Live Summary Bar */}
      {hasActiveFilters && (
        <div className="active-filters-panel animate-fade-in" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Filter size={13} /> Filter Aktif:
              </span>

              {/* Date Filter Chip */}
              {datePreset !== 'ALL' && (
                <span className="filter-chip">
                  <Calendar size={12} style={{ color: 'var(--color-wl-light)' }} />
                  <span>{formatDateRangeLabel(datePreset, customStartDate, customEndDate)}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDatePreset('ALL');
                      setCustomStartDate('');
                      setCustomEndDate('');
                    }}
                    title="Hapus filter rentang waktu"
                  >
                    <X size={12} />
                  </button>
                </span>
              )}

              {/* World Chip */}
              {selectedWorld !== 'ALL' && (
                <span className="filter-chip">
                  <Store size={12} style={{ color: 'var(--color-dl-light)' }} />
                  <span>World: {selectedWorld}</span>
                  <button type="button" onClick={() => setSelectedWorld('ALL')} title="Hapus filter world">
                    <X size={12} />
                  </button>
                </span>
              )}

              {/* Type Chip */}
              {selectedType !== 'ALL' && (
                <span className="filter-chip">
                  <span>Tipe: {selectedType === 'BUY' ? 'Beli (BUY)' : 'Jual (SELL)'}</span>
                  <button type="button" onClick={() => setSelectedType('ALL')} title="Hapus filter tipe">
                    <X size={12} />
                  </button>
                </span>
              )}

              {/* Search Chip */}
              {searchTerm.trim() && (
                <span className="filter-chip">
                  <Search size={12} />
                  <span>"{searchTerm}"</span>
                  <button type="button" onClick={() => setSearchTerm('')} title="Hapus kata kunci">
                    <X size={12} />
                  </button>
                </span>
              )}

              {/* Reset All Button */}
              <button
                type="button"
                className="btn-link-reset"
                onClick={handleResetAllFilters}
                title="Reset semua filter ke kondisi awal"
              >
                <RotateCcw size={12} />
                <span>Reset Semua</span>
              </button>
            </div>

            {/* Filtered Subset Quick Stats */}
            <div className="filtered-quick-stats">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Hasil Filter: <strong>{filtered.length} Transaksi</strong>
              </span>
              <span className="dot-divider">•</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-dl-light)' }}>
                Omzet: <strong>{wlToBreakdown(filteredRevenueWl).formatted}</strong>
                {filteredRevenueIdr > 0 && <span style={{ color: 'var(--color-success)', marginLeft: '0.35rem' }}>+ {formatRupiah(filteredRevenueIdr)}</span>}
              </span>
              <span className="dot-divider">•</span>
              <span style={{ fontSize: '0.75rem', color: filteredProfitWl >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                Profit: <strong>{filteredProfitWl >= 0 ? '+' : ''}{wlToBreakdown(filteredProfitWl).formatted}</strong>
                {filteredProfitIdr !== 0 && (
                  <span style={{ color: filteredProfitIdr >= 0 ? 'var(--color-success)' : 'var(--color-danger)', marginLeft: '0.35rem' }}>
                    {filteredProfitIdr >= 0 ? '+' : ''}{formatRupiah(filteredProfitIdr)}
                  </span>
                )}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>World</th>
              <th>Nama Barang</th>
              <th>Tipe</th>
              <th>Jumlah / Rate</th>
              <th>Modal</th>
              <th>Omzet</th>
              <th>Profit Bersih</th>
              <th style={{ textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--text-muted)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                    <Calendar size={36} style={{ color: 'var(--text-dim)', opacity: 0.6 }} />
                    <div style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: 600 }}>
                      Tidak ada transaksi ditemukan
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '400px' }}>
                      {hasActiveFilters 
                        ? 'Tidak ada data transaksi yang cocok dengan kombinasi filter atau rentang waktu yang dipilih.'
                        : 'Belum ada catatan riwayat transaksi di Ledger.'}
                    </div>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}
                        onClick={handleResetAllFilters}
                      >
                        <RotateCcw size={14} />
                        <span>Kembalikan Semua Filter</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const isIdr = tx.currency === 'IDR' || Boolean(tx.buyCostIdr || tx.sellRevenueIdr);
                const profitInfo = wlToBreakdown(tx.netProfitWl);
                const isProfit = isIdr 
                  ? ((tx.netProfitIdr !== undefined ? tx.netProfitIdr : ((parseFloat(tx.sellRevenueIdr) || 0) - (parseFloat(tx.buyCostIdr) || 0))) >= 0)
                  : ((tx.netProfitWl || 0) >= 0);

                const profitIdr = tx.netProfitIdr !== undefined ? tx.netProfitIdr : ((parseFloat(tx.sellRevenueIdr) || 0) - (parseFloat(tx.buyCostIdr) || 0));

                return (
                  <tr key={tx.id}>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={13} style={{ color: 'var(--color-wl-light)' }} />
                        <span>{formatToJakartaDate(tx.date) || tx.date}</span>
                      </div>
                    </td>

                    <td>
                      <span className="tag-badge tag-world">
                        <Store size={12} />
                        <span>{tx.world}</span>
                      </span>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600, color: '#fff' }}>{tx.itemName}</div>
                      {tx.notes && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                          {tx.notes}
                        </div>
                      )}
                    </td>

                    <td>
                      {tx.type === 'SELL' ? (
                        <span className="tag-badge tag-sell">
                          <ArrowUpRight size={12} />
                          <span>JUAL</span>
                        </span>
                      ) : (
                        <span className="tag-badge tag-buy">
                          <ArrowDownLeft size={12} />
                          <span>BELI</span>
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {tx.quantity} unit
                      </div>
                      {tx.unitRate && (
                        <div style={{ fontSize: '0.75rem', color: isIdr ? 'var(--color-success)' : 'var(--text-muted)' }}>
                          {tx.unitRate}
                        </div>
                      )}
                    </td>

                    <td className="mono" style={{ color: 'var(--text-muted)' }}>
                      {isIdr ? (
                        tx.type === 'BUY' ? formatRupiah(tx.buyCostIdr || 0) : (tx.buyCostIdr > 0 ? formatRupiah(tx.buyCostIdr) : '-')
                      ) : (
                        tx.type === 'BUY' ? wlToBreakdown(tx.buyCostWl).formatted : (tx.buyCostWl > 0 ? wlToBreakdown(tx.buyCostWl).formatted : '-')
                      )}
                    </td>

                    <td className="mono" style={{ color: isIdr ? 'var(--color-success)' : 'var(--color-dl-light)', fontWeight: 600 }}>
                      {isIdr ? (
                        tx.type === 'SELL' ? formatRupiah(tx.sellRevenueIdr || 0) : (tx.sellRevenueIdr > 0 ? formatRupiah(tx.sellRevenueIdr) : '-')
                      ) : (
                        tx.type === 'SELL' ? wlToBreakdown(tx.sellRevenueWl).formatted : (tx.sellRevenueWl > 0 ? wlToBreakdown(tx.sellRevenueWl).formatted : '-')
                      )}
                    </td>

                    <td>
                      {isIdr ? (
                        <div>
                          <div
                            className="mono"
                            style={{
                              fontWeight: 700,
                              color: isProfit ? 'var(--color-success)' : 'var(--color-danger)'
                            }}
                          >
                            {isProfit ? '+' : ''}{formatRupiah(profitIdr)}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                            IDR
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div
                            className="mono"
                            style={{
                              fontWeight: 700,
                              color: isProfit ? 'var(--color-success)' : 'var(--color-danger)'
                            }}
                          >
                            {isProfit ? '+' : ''}{profitInfo.formatted}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                            ({formatNum(tx.netProfitWl, 2)} WL)
                          </div>
                        </div>
                      )}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.35rem' }}>
                        <button
                          className="btn btn-secondary btn-icon-only"
                          style={{ padding: '0.4rem' }}
                          onClick={() => onEditTransaction(tx)}
                          title="Edit Transaksi"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          className="btn btn-secondary btn-icon-only"
                          style={{ padding: '0.4rem', color: 'var(--color-danger)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setConfirmDeleteTx(tx);
                          }}
                          title="Hapus Transaksi"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal for Delete Transaction */}
      {confirmDeleteTx && (
        <div className="gt-dialog-overlay" onClick={() => setConfirmDeleteTx(null)}>
          <div className="gt-dialog-box" style={{ borderColor: 'rgba(239, 68, 68, 0.6)' }} onClick={(e) => e.stopPropagation()}>
            <div className="gt-dialog-header" style={{ background: 'linear-gradient(135deg, #b91c1c 0%, #7f1d1d 100%)', borderBottomColor: 'rgba(239, 68, 68, 0.4)' }}>
              <div className="gt-dialog-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
                <Trash2 size={16} />
                <span>Konfirmasi Hapus Transaksi</span>
              </div>
              <button className="gt-dialog-close" onClick={() => setConfirmDeleteTx(null)}>✕</button>
            </div>

            <div className="gt-dialog-body">
              <div className="gt-dialog-content">
                <div className="gt-message-bubble" style={{ background: 'rgba(17, 24, 39, 0.8)', border: '1px solid rgba(239, 68, 68, 0.25)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <p className="gt-message-text" style={{ color: '#fff', fontSize: '0.95rem', lineHeight: '1.5', margin: 0 }}>
                    Apakah Anda yakin ingin menghapus catatan transaksi <strong>{confirmDeleteTx.itemName || 'item ini'}</strong> ({confirmDeleteTx.quantity} unit) pada world <strong>{confirmDeleteTx.world}</strong>?
                  </p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.65rem', marginBottom: 0 }}>
                    ⚠️ Tindakan ini akan menghapus riwayat transaksi secara permanen dari Ledger.
                  </p>
                </div>
              </div>
            </div>

            <div className="gt-dialog-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', padding: '0.75rem 1rem' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
                onClick={() => setConfirmDeleteTx(null)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)', padding: '0.45rem 1.15rem', fontSize: '0.85rem', fontWeight: 700 }}
                onClick={() => {
                  onDeleteTransaction(confirmDeleteTx.id);
                  setConfirmDeleteTx(null);
                }}
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


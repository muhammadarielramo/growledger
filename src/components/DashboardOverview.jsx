import React, { useState } from 'react';
import { TrendingUp, Coins, ShoppingBag, Receipt, Calendar, CalendarDays, Filter, RotateCcw, Banknote } from 'lucide-react';
import { wlToBreakdown, formatNum, formatRupiah } from '../utils/currency';
import { getDateRangeBounds, isDateWithinRange, formatDateRangeLabel, DATE_RANGE_PRESETS } from '../utils/date';
import DateRangeFilter from './DateRangeFilter';

export default function DashboardOverview({ transactions, activeWorld = 'ALL' }) {
  const [datePreset, setDatePreset] = useState('ALL');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Calculate bounds
  const { startDate, endDate } = getDateRangeBounds(datePreset, customStartDate, customEndDate);

  // Filter transactions for metrics
  const filteredTxs = transactions.filter(t => isDateWithinRange(t.date, startDate, endDate));

  // Calculate WL metrics
  const totalRevenueWl = filteredTxs.filter(t => t.currency !== 'IDR' && !t.sellRevenueIdr).reduce((acc, tx) => acc + (parseFloat(tx.sellRevenueWl) || 0), 0);
  const totalExpenseWl = filteredTxs.filter(t => t.currency !== 'IDR' && !t.buyCostIdr).reduce((acc, tx) => acc + (parseFloat(tx.buyCostWl) || 0), 0);
  const totalNetProfitWl = totalRevenueWl - totalExpenseWl;

  // Calculate IDR metrics
  const totalRevenueIdr = filteredTxs.reduce((acc, tx) => acc + (parseFloat(tx.sellRevenueIdr) || 0), 0);
  const totalExpenseIdr = filteredTxs.reduce((acc, tx) => acc + (parseFloat(tx.buyCostIdr) || 0), 0);
  const totalNetProfitIdr = totalRevenueIdr - totalExpenseIdr;
  const hasIdr = totalRevenueIdr > 0 || totalExpenseIdr > 0;

  const profitBreakdown = wlToBreakdown(totalNetProfitWl);
  const revenueBreakdown = wlToBreakdown(totalRevenueWl);
  const expenseBreakdown = wlToBreakdown(totalExpenseWl);

  const totalSalesCount = filteredTxs.filter(t => t.type === 'SELL').length;
  const avgProfitPerSaleWl = totalSalesCount > 0 ? totalNetProfitWl / totalSalesCount : 0;

  const isFiltered = datePreset !== 'ALL' || customStartDate || customEndDate;
  const currentRangeLabel = formatDateRangeLabel(datePreset, customStartDate, customEndDate);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Dashboard Filter Bar Header */}
      <div className="dashboard-filter-bar glass-card" style={{ padding: '1rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} style={{ color: 'var(--color-wl-light)' }} />
              <h3 style={{ fontSize: '1.1rem', color: '#fff', margin: 0 }}>
                Metrik & Performa Finansial
              </h3>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              <span>
                World: <strong style={{ color: 'var(--color-dl-light)' }}>{activeWorld === 'ALL' ? 'Semua World (Global)' : activeWorld}</strong> &bull;{' '}
                {isFiltered ? (
                  <span>Rentang waktu: <strong style={{ color: 'var(--color-wl-light)' }}>{currentRangeLabel}</strong> ({filteredTxs.length} transaksi)</span>
                ) : (
                  <span>Akumulasi ({transactions.length} total transaksi)</span>
                )}
              </span>
            </div>
          </div>

          {/* Quick Filter Control */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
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
              compact={true}
            />
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-grid" style={{ marginBottom: 0 }}>
        {/* Total Net Profit */}
        <div className={`glass-card kpi-card ${totalNetProfitWl >= 0 ? 'wl-accent' : 'kpi-card'}`}>
          <div className="kpi-header">
            <span className="kpi-title">Total Profit Bersih</span>
            <div className="kpi-icon" style={{ color: 'var(--color-wl)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: totalNetProfitWl >= 0 ? 'var(--color-wl-light)' : 'var(--color-danger)' }}>
            {profitBreakdown.formatted}
          </div>
          <div className="kpi-subtitle" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span>Setara {formatNum(totalNetProfitWl, 2)} WL</span>
            {hasIdr && (
              <span style={{ color: totalNetProfitIdr >= 0 ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: 700 }}>
                {totalNetProfitIdr >= 0 ? '+' : ''}{formatRupiah(totalNetProfitIdr)} (IDR)
              </span>
            )}
          </div>
        </div>

        {/* Total Revenue */}
        <div className="glass-card kpi-card dl-accent">
          <div className="kpi-header">
            <span className="kpi-title">Total Pendapatan (Omzet)</span>
            <div className="kpi-icon" style={{ color: 'var(--color-dl)' }}>
              <Coins size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--color-dl-light)' }}>
            {revenueBreakdown.formatted}
          </div>
          <div className="kpi-subtitle" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span>Total dari {totalSalesCount} Penjualan</span>
            {totalRevenueIdr > 0 && (
              <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>
                +{formatRupiah(totalRevenueIdr)} (IDR)
              </span>
            )}
          </div>
        </div>

        {/* Total Expense */}
        <div className="glass-card kpi-card bgl-accent">
          <div className="kpi-header">
            <span className="kpi-title">Total Modal / Pengeluaran</span>
            <div className="kpi-icon" style={{ color: 'var(--color-bgl)' }}>
              <ShoppingBag size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--color-bgl-light)' }}>
            {expenseBreakdown.formatted}
          </div>
          <div className="kpi-subtitle" style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <span>Setara {formatNum(totalExpenseWl, 2)} WL</span>
            {totalExpenseIdr > 0 && (
              <span style={{ color: 'var(--color-bgl-light)', fontWeight: 700 }}>
                {formatRupiah(totalExpenseIdr)} (IDR)
              </span>
            )}
          </div>
        </div>

        {/* Average Profit Per Transaction */}
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span className="kpi-title">Rata-Rata Profit / Penjualan</span>
            <div className="kpi-icon" style={{ color: 'var(--color-success)' }}>
              <Receipt size={20} />
            </div>
          </div>
          <div className="kpi-value" style={{ color: 'var(--color-success)' }}>
            {wlToBreakdown(avgProfitPerSaleWl).formatted}
          </div>
          <div className="kpi-subtitle">
            <span>Dari {filteredTxs.length} riwayat dalam periode ini</span>
          </div>
        </div>
      </div>
    </div>
  );
}


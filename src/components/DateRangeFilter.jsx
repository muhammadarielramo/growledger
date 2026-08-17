import React from 'react';
import { Calendar, CalendarDays, X, RotateCcw } from 'lucide-react';
import { DATE_RANGE_PRESETS, formatDateRangeLabel, getDateRangeBounds } from '../utils/date';

export default function DateRangeFilter({
  preset = 'ALL',
  onPresetChange,
  customStartDate = '',
  customEndDate = '',
  onCustomStartDateChange,
  onCustomEndDateChange,
  onReset,
  showSummary = true,
  compact = false
}) {
  const isFiltered = preset !== 'ALL' || customStartDate || customEndDate;
  const currentRangeLabel = formatDateRangeLabel(preset, customStartDate, customEndDate);

  return (
    <div className={`date-range-filter-wrapper ${compact ? 'compact' : ''}`}>
      <div className="date-range-filter-row">
        {/* Preset Selector Dropdown */}
        <div className="date-select-group">
          <div className="input-icon-prefix">
            <Calendar size={15} style={{ color: isFiltered ? 'var(--color-wl-light)' : 'var(--text-muted)' }} />
          </div>
          <select
            className={`form-select date-preset-select ${isFiltered ? 'active-filter-highlight' : ''}`}
            value={preset}
            onChange={(e) => onPresetChange(e.target.value)}
          >
            {DATE_RANGE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.icon} {p.label}
              </option>
            ))}
          </select>
        </div>

        {/* Custom Start & End Date Inputs */}
        {preset === 'CUSTOM' && (
          <div className="date-custom-inputs animate-fade-in">
            <div className="date-input-field">
              <span className="date-field-label">Dari:</span>
              <input
                type="date"
                className="form-input date-input-control"
                value={customStartDate}
                onChange={(e) => onCustomStartDateChange(e.target.value)}
                placeholder="YYYY-MM-DD"
              />
            </div>
            <span className="date-separator">—</span>
            <div className="date-input-field">
              <span className="date-field-label">Sampai:</span>
              <input
                type="date"
                className="form-input date-input-control"
                value={customEndDate}
                onChange={(e) => onCustomEndDateChange(e.target.value)}
                placeholder="YYYY-MM-DD"
              />
            </div>
          </div>
        )}

        {/* Reset Filter Button */}
        {isFiltered && onReset && (
          <button
            type="button"
            className="btn btn-secondary date-reset-btn"
            onClick={onReset}
            title="Reset Filter Tanggal"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Date Range Subtitle / Active Info Badge */}
      {showSummary && isFiltered && (
        <div className="date-active-summary animate-fade-in">
          <CalendarDays size={13} style={{ color: 'var(--color-wl-light)' }} />
          <span>Rentang Aktif: <strong>{currentRangeLabel}</strong></span>
        </div>
      )}
    </div>
  );
}

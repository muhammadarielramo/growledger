/**
 * Date & Time Utility for GMT+7 (WIB / Jakarta Timezone)
 */

export const DATE_RANGE_PRESETS = [
  { id: 'ALL', label: 'Semua Waktu', icon: '🌐' },
  { id: 'TODAY', label: 'Hari Ini', icon: '⚡' },
  { id: 'YESTERDAY', label: 'Kemarin', icon: '⏳' },
  { id: 'LAST_7_DAYS', label: '7 Hari Terakhir', icon: '📅' },
  { id: 'LAST_30_DAYS', label: '30 Hari Terakhir', icon: '📆' },
  { id: 'THIS_MONTH', label: 'Bulan Ini', icon: '🗓️' },
  { id: 'LAST_MONTH', label: 'Bulan Lalu', icon: '📜' },
  { id: 'CUSTOM', label: 'Rentang Kustom', icon: '⚙️' }
];

/**
 * Formats a Date object to YYYY-MM-DD in Asia/Jakarta timezone
 */
export function formatJakartaDate(dateObj) {
  if (!dateObj || isNaN(dateObj.getTime())) return '';
  const options = { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' };
  return new Intl.DateTimeFormat('en-CA', options).format(dateObj); // en-CA returns YYYY-MM-DD
}

/**
 * Gets current date formatted as YYYY-MM-DD in Asia/Jakarta timezone
 */
export function getJakartaDateString(offsetDays = 0) {
  const now = new Date();
  if (offsetDays !== 0) {
    now.setDate(now.getDate() + offsetDays);
  }
  return formatJakartaDate(now);
}

/**
 * Gets full live formatted date & time string in Jakarta WIB (GMT+7)
 * Example: "Senin, 17 Agu 2026 • 06:03 WIB"
 */
export function getJakartaLiveDateTimeString() {
  const now = new Date();
  const optionsDate = {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  };
  const optionsTime = {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  };

  const dateStr = new Intl.DateTimeFormat('id-ID', optionsDate).format(now);
  const timeStr = new Intl.DateTimeFormat('id-ID', optionsTime).format(now);

  return `${dateStr} • ${timeStr} WIB`;
}

/**
 * Formats any ISO/date string to Indonesian Jakarta date format
 */
export function formatToJakartaDate(dateInput) {
  if (!dateInput) return '';
  try {
    const clean = String(dateInput).includes('T') ? String(dateInput).split('T')[0] : String(dateInput).trim();
    const parts = clean.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      if (!isNaN(d.getTime())) {
        return new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        }).format(d);
      }
    }
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return dateInput;
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch (e) {
    return dateInput;
  }
}

/**
 * Calculates start and end dates (YYYY-MM-DD) for a preset key
 */
export function getDateRangeBounds(presetKey, customStart = '', customEnd = '') {
  const today = new Date();
  const todayStr = formatJakartaDate(today);

  switch (presetKey) {
    case 'TODAY':
      return { startDate: todayStr, endDate: todayStr, label: 'Hari Ini' };

    case 'YESTERDAY': {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = formatJakartaDate(yesterday);
      return { startDate: yStr, endDate: yStr, label: 'Kemarin' };
    }

    case 'LAST_7_DAYS': {
      const past7 = new Date(today);
      past7.setDate(past7.getDate() - 6);
      return { startDate: formatJakartaDate(past7), endDate: todayStr, label: '7 Hari Terakhir' };
    }

    case 'LAST_30_DAYS': {
      const past30 = new Date(today);
      past30.setDate(past30.getDate() - 29);
      return { startDate: formatJakartaDate(past30), endDate: todayStr, label: '30 Hari Terakhir' };
    }

    case 'THIS_MONTH': {
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return {
        startDate: formatJakartaDate(startOfMonth),
        endDate: formatJakartaDate(endOfMonth),
        label: 'Bulan Ini'
      };
    }

    case 'LAST_MONTH': {
      const startOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return {
        startDate: formatJakartaDate(startOfLastMonth),
        endDate: formatJakartaDate(endOfLastMonth),
        label: 'Bulan Lalu'
      };
    }

    case 'CUSTOM':
      return {
        startDate: customStart || '',
        endDate: customEnd || '',
        label: 'Rentang Kustom'
      };

    case 'ALL':
    default:
      return { startDate: '', endDate: '', label: 'Semua Waktu' };
  }
}

/**
 * Checks if a transaction date string (YYYY-MM-DD) falls within [startDate, endDate]
 */
export function isDateWithinRange(txDate, startDate, endDate) {
  if (!txDate) return false;
  const cleanDate = String(txDate).includes('T') ? String(txDate).split('T')[0] : String(txDate).trim();

  if (startDate && cleanDate < startDate) {
    return false;
  }
  if (endDate && cleanDate > endDate) {
    return false;
  }
  return true;
}

/**
 * Formats a descriptive label for a date range
 */
export function formatDateRangeLabel(presetKey, customStart = '', customEnd = '') {
  const bounds = getDateRangeBounds(presetKey, customStart, customEnd);
  
  if (presetKey === 'ALL') {
    return 'Semua Waktu';
  }
  if (presetKey === 'TODAY') {
    return `Hari Ini (${formatToJakartaDate(bounds.startDate)})`;
  }
  if (presetKey === 'YESTERDAY') {
    return `Kemarin (${formatToJakartaDate(bounds.startDate)})`;
  }
  if (bounds.startDate && bounds.endDate) {
    if (bounds.startDate === bounds.endDate) {
      return formatToJakartaDate(bounds.startDate);
    }
    return `${formatToJakartaDate(bounds.startDate)} – ${formatToJakartaDate(bounds.endDate)}`;
  }
  if (bounds.startDate) {
    return `Mulai ${formatToJakartaDate(bounds.startDate)}`;
  }
  if (bounds.endDate) {
    return `Sampai ${formatToJakartaDate(bounds.endDate)}`;
  }
  return 'Rentang Waktu';
}

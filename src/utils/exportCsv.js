import * as XLSX from 'xlsx';

/**
 * Export Transactions to RFC 4180 CSV format with UTF-8 BOM
 */
export function exportTransactionsToCsv(transactions = [], activeWorld = 'ALL') {
  if (!transactions || transactions.length === 0) {
    alert('Tidak ada transaksi untuk diekspor.');
    return;
  }

  const headers = [
    'No',
    'Tanggal',
    'World',
    'Nama Barang',
    'Tipe Transaksi',
    'Jumlah',
    'Rate Satuan',
    'Mata Uang',
    'Modal (WL)',
    'Omzet (WL)',
    'Profit Bersih (WL)',
    'Modal (IDR)',
    'Omzet (IDR)',
    'Profit Bersih (IDR)',
    'Catatan'
  ];

  const escapeCsv = (str) => {
    if (str === null || str === undefined) return '""';
    const val = String(str).replace(/"/g, '""');
    return `"${val}"`;
  };

  const rows = transactions.map((tx, idx) => {
    const isIdr = tx.currency === 'IDR' || Boolean(tx.buyCostIdr || tx.sellRevenueIdr);
    const currency = isIdr ? 'IDR' : 'WL';

    const buyCostWl = tx.buyCostWl !== undefined && tx.buyCostWl !== '' ? parseFloat(tx.buyCostWl) : 0;
    const sellRevWl = tx.sellRevenueWl !== undefined && tx.sellRevenueWl !== '' ? parseFloat(tx.sellRevenueWl) : 0;
    const netProfitWl = tx.netProfitWl !== undefined && tx.netProfitWl !== '' ? parseFloat(tx.netProfitWl) : (sellRevWl - buyCostWl);

    const buyCostIdr = tx.buyCostIdr !== undefined && tx.buyCostIdr !== '' ? parseFloat(tx.buyCostIdr) : 0;
    const sellRevIdr = tx.sellRevenueIdr !== undefined && tx.sellRevenueIdr !== '' ? parseFloat(tx.sellRevenueIdr) : 0;
    const netProfitIdr = tx.netProfitIdr !== undefined && tx.netProfitIdr !== '' ? parseFloat(tx.netProfitIdr) : (sellRevIdr - buyCostIdr);

    return [
      idx + 1,
      escapeCsv(tx.date || ''),
      escapeCsv(tx.world || 'KGGGM'),
      escapeCsv(tx.itemName || ''),
      escapeCsv(tx.type === 'SELL' ? 'Penjualan (SELL)' : 'Pembelian (BUY)'),
      tx.quantity || 0,
      escapeCsv(tx.unitRate || ''),
      escapeCsv(currency),
      isIdr ? 0 : buyCostWl,
      isIdr ? 0 : sellRevWl,
      isIdr ? 0 : netProfitWl,
      isIdr ? buyCostIdr : 0,
      isIdr ? sellRevIdr : 0,
      isIdr ? netProfitIdr : 0,
      escapeCsv(tx.notes || '')
    ].join(',');
  });

  // UTF-8 BOM (\uFEFF) ensures Excel displays Indonesian characters & UTF-8 formatting properly
  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');

  const worldSuffix = activeWorld && activeWorld !== 'ALL' ? `_${activeWorld.toLowerCase()}` : '_semua_world';
  const dateStr = new Date().toISOString().split('T')[0];

  downloadLink.href = url;
  downloadLink.setAttribute('download', `growledger_transaksi${worldSuffix}_${dateStr}.csv`);
  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);
  URL.revokeObjectURL(url);
}

/**
 * Export Transactions to Genuine Microsoft Excel (.xlsx) file
 */
export function exportTransactionsToExcel(transactions = [], activeWorld = 'ALL') {
  if (!transactions || transactions.length === 0) {
    alert('Tidak ada transaksi untuk diekspor.');
    return;
  }

  const headers = [
    'No',
    'Tanggal',
    'World',
    'Nama Barang',
    'Tipe Transaksi',
    'Jumlah',
    'Rate Satuan',
    'Mata Uang',
    'Modal (WL)',
    'Omzet (WL)',
    'Profit Bersih (WL)',
    'Modal (IDR)',
    'Omzet (IDR)',
    'Profit Bersih (IDR)',
    'Catatan'
  ];

  const dataRows = transactions.map((tx, idx) => {
    const isIdr = tx.currency === 'IDR' || Boolean(tx.buyCostIdr || tx.sellRevenueIdr);
    const currency = isIdr ? 'IDR' : 'WL';

    const buyCostWl = tx.buyCostWl !== undefined && tx.buyCostWl !== '' ? parseFloat(tx.buyCostWl) : 0;
    const sellRevWl = tx.sellRevenueWl !== undefined && tx.sellRevenueWl !== '' ? parseFloat(tx.sellRevenueWl) : 0;
    const netProfitWl = tx.netProfitWl !== undefined && tx.netProfitWl !== '' ? parseFloat(tx.netProfitWl) : (sellRevWl - buyCostWl);

    const buyCostIdr = tx.buyCostIdr !== undefined && tx.buyCostIdr !== '' ? parseFloat(tx.buyCostIdr) : 0;
    const sellRevIdr = tx.sellRevenueIdr !== undefined && tx.sellRevenueIdr !== '' ? parseFloat(tx.sellRevenueIdr) : 0;
    const netProfitIdr = tx.netProfitIdr !== undefined && tx.netProfitIdr !== '' ? parseFloat(tx.netProfitIdr) : (sellRevIdr - buyCostIdr);

    return [
      idx + 1,
      tx.date || '',
      tx.world || 'KGGGM',
      tx.itemName || '',
      tx.type === 'SELL' ? 'Penjualan (SELL)' : 'Pembelian (BUY)',
      parseInt(tx.quantity) || 0,
      tx.unitRate || '',
      currency,
      isIdr ? 0 : buyCostWl,
      isIdr ? 0 : sellRevWl,
      isIdr ? 0 : netProfitWl,
      isIdr ? buyCostIdr : 0,
      isIdr ? sellRevIdr : 0,
      isIdr ? netProfitIdr : 0,
      tx.notes || ''
    ];
  });

  const ws = XLSX.utils.aoa_to_sheet([headers, ...dataRows]);

  // Set explicit column widths for Excel
  ws['!cols'] = [
    { wch: 6 },  // No
    { wch: 14 }, // Tanggal
    { wch: 12 }, // World
    { wch: 28 }, // Nama Barang
    { wch: 18 }, // Tipe Transaksi
    { wch: 10 }, // Jumlah
    { wch: 16 }, // Rate Satuan
    { wch: 12 }, // Mata Uang
    { wch: 14 }, // Modal (WL)
    { wch: 14 }, // Omzet (WL)
    { wch: 18 }, // Profit Bersih (WL)
    { wch: 16 }, // Modal (IDR)
    { wch: 16 }, // Omzet (IDR)
    { wch: 18 }, // Profit Bersih (IDR)
    { wch: 28 }  // Catatan
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Ledger Transaksi');

  const worldSuffix = activeWorld && activeWorld !== 'ALL' ? `_${activeWorld.toLowerCase()}` : '_semua_world';
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `growledger_transaksi${worldSuffix}_${dateStr}.xlsx`;

  XLSX.writeFile(wb, filename);
}

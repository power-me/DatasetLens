import Papa from 'papaparse';

export function exportToCSV(data: Record<string, any>[], filename: string): void {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const csv = Papa.unparse(data, {
    quotes: true,
    skipEmptyLines: true
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  const cleanName = filename.toLowerCase().endsWith('.csv')
    ? filename.replace(/\.csv$/, '_cleaned.csv')
    : `${filename}_cleaned.csv`;

  link.setAttribute('href', url);
  link.setAttribute('download', cleanName);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

import Papa from 'papaparse';
import api from './api';
import toast from 'react-hot-toast';

export async function exportToCsv(data, filename = 'export.csv') {
  if (!data || !Array.isArray(data) || data.length === 0) {
    toast.error('No data available to export');
    return;
  }

  try {
    const csvString = Papa.unparse(data);
    const result = await api.invoke('export:csv', filename, csvString);
    if (result && result.success) {
      toast.success(`Exported to ${result.filePath}`);
    }
  } catch (err) {
    console.error('CSV export failed:', err);
    toast.error('Failed to export CSV: ' + err.message);
  }
}

import Papa from 'papaparse';
import { DatasetState } from '../types/dataset';
import { analyzeDataset } from './statistics';
import { generateMLRecommendations } from './mlRecommender';

export interface ParseResult {
  success: boolean;
  state?: DatasetState;
  error?: string;
}

export function parseCSVString(csvContent: string, fileName: string, fileSize: number): Promise<ParseResult> {
  return new Promise((resolve) => {
    if (!csvContent || csvContent.trim().length === 0) {
      resolve({ success: false, error: 'The uploaded CSV file is empty. Please provide a valid CSV file.' });
      return;
    }

    Papa.parse<Record<string, any>>(csvContent, {
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: false,
      transformHeader: (header: string) => header.trim(),
      complete: (results) => {
        if (results.errors && results.errors.length > 0) {
          // If all rows failed
          if (results.data.length === 0) {
            resolve({
              success: false,
              error: `Failed to parse CSV: ${results.errors[0].message} (Row ${results.errors[0].row})`
            });
            return;
          }
        }

        const data = results.data.filter(row => {
          // Filter out rows that are entirely empty or undefined
          if (!row || typeof row !== 'object') return false;
          return Object.values(row).some(v => v !== null && v !== undefined && String(v).trim() !== '');
        });

        if (data.length === 0) {
          resolve({
            success: false,
            error: 'No data rows found in the CSV file. Please ensure there is at least one data row.'
          });
          return;
        }

        const columns = results.meta.fields ? results.meta.fields.filter(f => f && f.length > 0) : [];
        if (columns.length === 0) {
          // Fallback: extract keys from first row
          const firstRowKeys = Object.keys(data[0] || {});
          if (firstRowKeys.length === 0) {
            resolve({ success: false, error: 'No column headers could be identified in the CSV file.' });
            return;
          }
          columns.push(...firstRowKeys);
        }

        try {
          const { overview, columnSummaries } = analyzeDataset(data, columns);
          const recommendations = generateMLRecommendations(overview, columnSummaries);

          resolve({
            success: true,
            state: {
              fileName,
              fileSize,
              rawData: data,
              columns,
              overview,
              columnSummaries,
              recommendations
            }
          });
        } catch (err: any) {
          resolve({
            success: false,
            error: `An error occurred while analyzing dataset statistics: ${err?.message || 'Unknown error'}`
          });
        }
      },
      error: (error: Error) => {
        resolve({
          success: false,
          error: `CSV Parsing error: ${error.message}`
        });
      }
    });
  });
}

export function parseCSVFile(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv' && file.type !== 'application/vnd.ms-excel') {
      // Still attempt to parse, but warn if clearly binary
      if (file.name.endsWith('.xlsx') || file.name.endsWith('.pdf')) {
        resolve({
          success: false,
          error: 'Unsupported file format. Please upload a valid .csv file.'
        });
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      parseCSVString(content, file.name, file.size).then(resolve);
    };
    reader.onerror = () => {
      resolve({
        success: false,
        error: 'Failed to read the file. Please check permissions and try again.'
      });
    };
    reader.readAsText(file);
  });
}

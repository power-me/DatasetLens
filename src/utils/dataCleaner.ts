import {
  CleaningOptions,
  ColumnSummary,
  NumericStats,
  CategoricalStats
} from '../types/dataset';
import { isMissingValue, parseNumberIfValid } from './statistics';

export interface CleaningResult {
  cleanedRows: Record<string, any>[];
  cleanedColumns: string[];
  appliedActions: string[];
  rowsRemoved: number;
  columnsRemoved: number;
  cellsImputed: number;
}

export function cleanDataset(
  rawRows: Record<string, any>[],
  allColumns: string[],
  columnSummaries: Record<string, ColumnSummary>,
  options: CleaningOptions
): CleaningResult {
  let rows = rawRows.map(r => ({ ...r }));
  const initialRowCount = rows.length;
  const appliedActions: string[] = [];
  let cellsImputed = 0;

  // 1. Column Selection / Dropping
  let currentColumns = [...allColumns];
  if (options.selectedColumns && options.selectedColumns.length > 0) {
    const droppedCols = currentColumns.filter(c => !options.selectedColumns.includes(c));
    if (droppedCols.length > 0) {
      currentColumns = currentColumns.filter(c => options.selectedColumns.includes(c));
      rows = rows.map(row => {
        const newRow: Record<string, any> = {};
        for (const col of currentColumns) {
          newRow[col] = row[col];
        }
        return newRow;
      });
      appliedActions.push(`Dropped ${droppedCols.length} column(s): [${droppedCols.join(', ')}]`);
    }
  }

  // 2. Remove Duplicate Rows
  let duplicatesRemoved = 0;
  if (options.removeDuplicates) {
    const seen = new Set<string>();
    const deduplicated: Record<string, any>[] = [];
    for (const row of rows) {
      const key = currentColumns.map(c => String(row[c] ?? '')).join('|~|');
      if (!seen.has(key)) {
        seen.add(key);
        deduplicated.push(row);
      } else {
        duplicatesRemoved++;
      }
    }
    rows = deduplicated;
    if (duplicatesRemoved > 0) {
      appliedActions.push(`Removed ${duplicatesRemoved} duplicate row(s)`);
    }
  }

  // 3. Handle Missing Values
  // First check if any column has 'drop_rows'
  const dropRowCols = Object.entries(options.missingStrategies)
    .filter(([col, config]) => currentColumns.includes(col) && config.strategy === 'drop_rows')
    .map(([col]) => col);

  if (dropRowCols.length > 0) {
    const prevCount = rows.length;
    rows = rows.filter(row => {
      return !dropRowCols.some(col => isMissingValue(row[col]));
    });
    const droppedCount = prevCount - rows.length;
    if (droppedCount > 0) {
      appliedActions.push(`Dropped ${droppedCount} row(s) with missing values in [${dropRowCols.join(', ')}]`);
    }
  }

  // Now handle imputation for columns that have imputation strategy
  for (const [col, config] of Object.entries(options.missingStrategies)) {
    if (!currentColumns.includes(col)) continue;
    if (config.strategy === 'none' || config.strategy === 'drop_rows') continue;

    const summary = columnSummaries[col];
    let fillValue: any = null;

    if (config.strategy === 'median') {
      if (summary && summary.inferredType === 'numeric') {
        fillValue = (summary.stats as NumericStats).median;
      }
    } else if (config.strategy === 'mean') {
      if (summary && summary.inferredType === 'numeric') {
        fillValue = (summary.stats as NumericStats).mean;
      }
    } else if (config.strategy === 'mode') {
      if (summary && (summary.inferredType === 'categorical' || summary.inferredType === 'numeric')) {
        fillValue = (summary.stats as CategoricalStats).mode;
      }
    } else if (config.strategy === 'custom_val') {
      if (config.customValue !== undefined) {
        fillValue = config.customValue;
      }
    }

    if (fillValue !== null && fillValue !== undefined) {
      let colImputed = 0;
      rows = rows.map(row => {
        if (isMissingValue(row[col])) {
          colImputed++;
          cellsImputed++;
          // Preserve numeric type if target is numeric
          const finalVal = summary?.inferredType === 'numeric' && parseNumberIfValid(fillValue) !== null
            ? parseNumberIfValid(fillValue)
            : fillValue;
          return { ...row, [col]: finalVal };
        }
        return row;
      });

      if (colImputed > 0) {
        appliedActions.push(
          `Imputed ${colImputed} missing value(s) in "${col}" using ${config.strategy} (${fillValue})`
        );
      }
    }
  }

  const rowsRemoved = initialRowCount - rows.length;
  const columnsRemoved = allColumns.length - currentColumns.length;

  if (appliedActions.length === 0) {
    appliedActions.push('No transformations were applied.');
  }

  return {
    cleanedRows: rows,
    cleanedColumns: currentColumns,
    appliedActions,
    rowsRemoved,
    columnsRemoved,
    cellsImputed
  };
}

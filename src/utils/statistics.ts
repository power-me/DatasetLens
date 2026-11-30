import {
  ColumnSummary,
  ColumnType,
  DatasetOverview,
  NumericStats,
  CategoricalStats,
  BooleanStats,
  NumericHistogramBin,
  CategoryFrequency
} from '../types/dataset';

// Values commonly treated as missing in real-world CSV files
const MISSING_STRINGS = new Set([
  '',
  'na',
  'n/a',
  'null',
  'none',
  'nan',
  'undefined',
  '?',
  '-',
  'missing'
]);

export function isMissingValue(val: any): boolean {
  if (val === null || val === undefined) return true;
  if (typeof val === 'number') return isNaN(val);
  const str = String(val).trim().toLowerCase();
  return MISSING_STRINGS.has(str);
}

export function parseNumberIfValid(val: any): number | null {
  if (isMissingValue(val)) return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const str = String(val).trim();
  // Remove commas in numbers like "1,000" or currency symbols "$100" if standard
  const cleaned = str.replace(/^[$,€£¥]/, '').replace(/,/g, '');
  if (!/^[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?$/.test(cleaned)) {
    return null;
  }
  const num = Number(cleaned);
  return isNaN(num) ? null : num;
}

export function inferColumnType(values: any[]): ColumnType {
  let validCount = 0;
  let numericCount = 0;
  let booleanCount = 0;

  for (const v of values) {
    if (isMissingValue(v)) continue;
    validCount++;
    const num = parseNumberIfValid(v);
    if (num !== null) {
      numericCount++;
    }
    const str = String(v).trim().toLowerCase();
    if (['true', 'false', '0', '1', 'yes', 'no', 'y', 'n'].includes(str)) {
      booleanCount++;
    }
  }

  if (validCount === 0) return 'empty';
  // If > 90% are strictly boolean (true/false) and not mixed numbers
  if (validCount > 3 && booleanCount === validCount) {
    // Check if values are just '0' and '1' or actual true/false/yes/no
    const actualBools = values.filter(v => !isMissingValue(v)).map(v => String(v).trim().toLowerCase());
    const hasTrueFalse = actualBools.some(v => ['true', 'false', 'yes', 'no'].includes(v));
    if (hasTrueFalse) return 'boolean';
  }

  // If >= 85% of non-missing values parse cleanly as numbers, consider it numeric
  if (numericCount / validCount >= 0.85) {
    return 'numeric';
  }

  return 'categorical';
}

export function calculateNumericStats(values: any[]): NumericStats {
  const nums: number[] = [];
  let missingCount = 0;
  let zerosCount = 0;

  for (const v of values) {
    if (isMissingValue(v)) {
      missingCount++;
    } else {
      const parsed = parseNumberIfValid(v);
      if (parsed !== null) {
        nums.push(parsed);
        if (parsed === 0) zerosCount++;
      } else {
        missingCount++;
      }
    }
  }

  const count = values.length;
  const validCount = nums.length;
  const missingPct = count > 0 ? (missingCount / count) * 100 : 0;
  const zerosPct = validCount > 0 ? (zerosCount / validCount) * 100 : 0;

  if (validCount === 0) {
    return {
      type: 'numeric',
      count,
      missingCount,
      missingPct,
      uniqueCount: 0,
      mean: 0,
      median: 0,
      min: 0,
      max: 0,
      stdDev: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      zerosCount: 0,
      zerosPct: 0,
      outliersCount: 0,
      histogram: []
    };
  }

  nums.sort((a, b) => a - b);
  const min = nums[0];
  const max = nums[nums.length - 1];
  const uniqueCount = new Set(nums).size;

  const sum = nums.reduce((acc, val) => acc + val, 0);
  const mean = sum / validCount;

  // Median
  const mid = Math.floor(validCount / 2);
  const median = validCount % 2 === 0 ? (nums[mid - 1] + nums[mid]) / 2 : nums[mid];

  // Standard Deviation
  const variance = nums.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / validCount;
  const stdDev = Math.sqrt(variance);

  // Quartiles
  const q1Index = Math.floor(validCount * 0.25);
  const q3Index = Math.floor(validCount * 0.75);
  const q1 = nums[q1Index];
  const q3 = nums[q3Index];
  const iqr = q3 - q1;

  // Outlier detection using 1.5 * IQR
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  let outliersCount = 0;
  for (const n of nums) {
    if (n < lowerBound || n > upperBound) {
      outliersCount++;
    }
  }

  // Create Histogram
  const histogram: NumericHistogramBin[] = [];
  const binCount = Math.min(10, Math.max(5, Math.ceil(Math.sqrt(validCount))));
  const range = max - min;

  if (range === 0 || binCount <= 1) {
    histogram.push({
      binStart: min,
      binEnd: max,
      label: `${min}`,
      count: validCount
    });
  } else {
    const step = range / binCount;
    for (let i = 0; i < binCount; i++) {
      const binStart = min + i * step;
      const binEnd = i === binCount - 1 ? max : min + (i + 1) * step;
      const isLast = i === binCount - 1;
      const binCountItems = nums.filter(n => isLast ? (n >= binStart && n <= binEnd) : (n >= binStart && n < binEnd)).length;
      histogram.push({
        binStart: Number(binStart.toFixed(2)),
        binEnd: Number(binEnd.toFixed(2)),
        label: `${binStart.toFixed(1)} - ${binEnd.toFixed(1)}`,
        count: binCountItems
      });
    }
  }

  return {
    type: 'numeric',
    count,
    missingCount,
    missingPct: Number(missingPct.toFixed(2)),
    uniqueCount,
    mean: Number(mean.toFixed(2)),
    median: Number(median.toFixed(2)),
    min: Number(min.toFixed(2)),
    max: Number(max.toFixed(2)),
    stdDev: Number(stdDev.toFixed(2)),
    q1: Number(q1.toFixed(2)),
    q3: Number(q3.toFixed(2)),
    iqr: Number(iqr.toFixed(2)),
    zerosCount,
    zerosPct: Number(zerosPct.toFixed(2)),
    outliersCount,
    histogram
  };
}

export function calculateCategoricalStats(values: any[]): CategoricalStats {
  const count = values.length;
  let missingCount = 0;
  const freqMap = new Map<string, number>();

  for (const v of values) {
    if (isMissingValue(v)) {
      missingCount++;
    } else {
      const str = String(v).trim();
      freqMap.set(str, (freqMap.get(str) || 0) + 1);
    }
  }

  const validCount = count - missingCount;
  const missingPct = count > 0 ? (missingCount / count) * 100 : 0;
  const uniqueCount = freqMap.size;

  let mode = 'N/A';
  let modeCount = 0;

  const sortedPairs = Array.from(freqMap.entries()).sort((a, b) => b[1] - a[1]);
  if (sortedPairs.length > 0) {
    mode = sortedPairs[0][0];
    modeCount = sortedPairs[0][1];
  }

  const modePct = validCount > 0 ? (modeCount / validCount) * 100 : 0;
  const cardinalityPct = validCount > 0 ? (uniqueCount / validCount) * 100 : 0;

  // Top 10 categories
  const topValues: CategoryFrequency[] = sortedPairs.slice(0, 8).map(([value, valCount]) => ({
    value: value.length > 18 ? value.slice(0, 16) + '…' : value,
    count: valCount,
    pct: validCount > 0 ? Number(((valCount / validCount) * 100).toFixed(1)) : 0
  }));

  return {
    type: 'categorical',
    count,
    missingCount,
    missingPct: Number(missingPct.toFixed(2)),
    uniqueCount,
    mode,
    modeCount,
    modePct: Number(modePct.toFixed(1)),
    cardinalityPct: Number(cardinalityPct.toFixed(1)),
    topValues
  };
}

export function calculateBooleanStats(values: any[]): BooleanStats {
  const count = values.length;
  let missingCount = 0;
  let trueCount = 0;
  let falseCount = 0;

  for (const v of values) {
    if (isMissingValue(v)) {
      missingCount++;
    } else {
      const str = String(v).trim().toLowerCase();
      if (['true', '1', 'yes', 'y'].includes(str)) {
        trueCount++;
      } else {
        falseCount++;
      }
    }
  }

  const validCount = count - missingCount;
  const missingPct = count > 0 ? (missingCount / count) * 100 : 0;
  const truePct = validCount > 0 ? (trueCount / validCount) * 100 : 0;
  const falsePct = validCount > 0 ? (falseCount / validCount) * 100 : 0;

  const uniqueCount = (trueCount > 0 ? 1 : 0) + (falseCount > 0 ? 1 : 0);

  return {
    type: 'boolean',
    count,
    missingCount,
    missingPct: Number(missingPct.toFixed(2)),
    uniqueCount,
    trueCount,
    falseCount,
    truePct: Number(truePct.toFixed(1)),
    falsePct: Number(falsePct.toFixed(1))
  };
}

export function detectDuplicates(rows: Record<string, any>[], columns: string[]): number {
  if (rows.length <= 1) return 0;
  const seen = new Set<string>();
  let duplicates = 0;

  for (const row of rows) {
    // Generate a hash key using stringified values of the row
    const key = columns.map(c => String(row[c] ?? '')).join('|~|');
    if (seen.has(key)) {
      duplicates++;
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

export function analyzeDataset(rows: Record<string, any>[], columns: string[]): {
  overview: DatasetOverview;
  columnSummaries: Record<string, ColumnSummary>;
} {
  const totalRows = rows.length;
  const totalCols = columns.length;
  const totalCells = totalRows * totalCols;

  let totalMissingCells = 0;
  let numericColCount = 0;
  let categoricalColCount = 0;
  let booleanColCount = 0;
  let emptyColCount = 0;

  const columnSummaries: Record<string, ColumnSummary> = {};

  columns.forEach((col, index) => {
    const colValues = rows.map(r => r[col]);
    const inferredType = inferColumnType(colValues);

    let stats: ColumnSummary['stats'];
    let isConstant = false;

    if (inferredType === 'numeric') {
      numericColCount++;
      const numStats = calculateNumericStats(colValues);
      stats = numStats;
      totalMissingCells += numStats.missingCount;
      isConstant = numStats.uniqueCount <= 1 && numStats.count > numStats.missingCount;
    } else if (inferredType === 'boolean') {
      booleanColCount++;
      const boolStats = calculateBooleanStats(colValues);
      stats = boolStats;
      totalMissingCells += boolStats.missingCount;
      isConstant = (boolStats.trueCount === 0 || boolStats.falseCount === 0) && (boolStats.trueCount + boolStats.falseCount > 0);
    } else if (inferredType === 'empty') {
      emptyColCount++;
      stats = {
        type: 'empty',
        count: totalRows,
        missingCount: totalRows,
        missingPct: 100,
        uniqueCount: 0
      };
      totalMissingCells += totalRows;
      isConstant = true;
    } else {
      categoricalColCount++;
      const catStats = calculateCategoricalStats(colValues);
      stats = catStats;
      totalMissingCells += catStats.missingCount;
      isConstant = catStats.uniqueCount <= 1 && catStats.count > catStats.missingCount;
    }

    const sampleValues = colValues.slice(0, 5);

    columnSummaries[col] = {
      name: col,
      index,
      inferredType,
      stats,
      sampleValues,
      hasMissing: stats.missingCount > 0,
      isConstant
    };
  });

  const duplicateRowCount = detectDuplicates(rows, columns);
  const duplicateRowPct = totalRows > 0 ? (duplicateRowCount / totalRows) * 100 : 0;
  const missingCellPct = totalCells > 0 ? (totalMissingCells / totalCells) * 100 : 0;

  // Approximate memory calculation (rough bytes estimation)
  const approxBytes = totalRows > 0 ? JSON.stringify(rows.slice(0, 20)).length * (totalRows / 20) : 0;
  const memoryEstimateKb = Math.max(1, Math.round(approxBytes / 1024));

  // Compute Health Score (100 is pristine, penalized for missing cells, duplicates, constant columns)
  let healthScore = 100;
  healthScore -= Math.min(40, missingCellPct * 1.5);
  healthScore -= Math.min(25, duplicateRowPct * 1.2);
  const constantColCount = Object.values(columnSummaries).filter(c => c.isConstant).length;
  healthScore -= Math.min(20, (constantColCount / Math.max(1, totalCols)) * 30);
  healthScore = Math.max(0, Math.min(100, Math.round(healthScore)));

  const overview: DatasetOverview = {
    totalRows,
    totalCols,
    numericColCount,
    categoricalColCount,
    booleanColCount,
    emptyColCount,
    totalCells,
    totalMissingCells,
    missingCellPct: Number(missingCellPct.toFixed(2)),
    duplicateRowCount,
    duplicateRowPct: Number(duplicateRowPct.toFixed(2)),
    memoryEstimateKb,
    healthScore
  };

  return { overview, columnSummaries };
}

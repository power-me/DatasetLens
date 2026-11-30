export type ColumnType = 'numeric' | 'categorical' | 'boolean' | 'datetime' | 'empty';

export interface NumericHistogramBin {
  binStart: number;
  binEnd: number;
  label: string;
  count: number;
}

export interface NumericStats {
  type: 'numeric';
  count: number;
  missingCount: number;
  missingPct: number;
  uniqueCount: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  stdDev: number;
  q1: number;
  q3: number;
  iqr: number;
  zerosCount: number;
  zerosPct: number;
  outliersCount: number;
  histogram: NumericHistogramBin[];
}

export interface CategoryFrequency {
  value: string;
  count: number;
  pct: number;
}

export interface CategoricalStats {
  type: 'categorical';
  count: number;
  missingCount: number;
  missingPct: number;
  uniqueCount: number;
  mode: string;
  modeCount: number;
  modePct: number;
  cardinalityPct: number; // uniqueCount / count * 100
  topValues: CategoryFrequency[];
}

export interface BooleanStats {
  type: 'boolean';
  count: number;
  missingCount: number;
  missingPct: number;
  uniqueCount: number;
  trueCount: number;
  falseCount: number;
  truePct: number;
  falsePct: number;
}

export interface EmptyStats {
  type: 'empty';
  count: number;
  missingCount: number;
  missingPct: number;
  uniqueCount: number;
}

export type ColumnStats = NumericStats | CategoricalStats | BooleanStats | EmptyStats;

export interface ColumnSummary {
  name: string;
  index: number;
  inferredType: ColumnType;
  stats: ColumnStats;
  sampleValues: (string | number | boolean | null)[];
  hasMissing: boolean;
  isConstant: boolean;
}

export interface DatasetOverview {
  totalRows: number;
  totalCols: number;
  numericColCount: number;
  categoricalColCount: number;
  booleanColCount: number;
  emptyColCount: number;
  totalCells: number;
  totalMissingCells: number;
  missingCellPct: number;
  duplicateRowCount: number;
  duplicateRowPct: number;
  memoryEstimateKb: number;
  healthScore: number; // 0 to 100 quality score
}

export type RecommendationCategory =
  | 'missing'
  | 'duplicates'
  | 'imbalance'
  | 'scaling'
  | 'cardinality'
  | 'constant'
  | 'outliers';

export type RecommendationSeverity = 'critical' | 'warning' | 'info';

export interface MLRecommendation {
  id: string;
  category: RecommendationCategory;
  severity: RecommendationSeverity;
  column?: string;
  title: string;
  description: string;
  rationale: string;
  suggestedAction: string;
  codeSnippet?: string;
}

export interface DatasetState {
  fileName: string;
  fileSize: number;
  rawData: Record<string, any>[];
  columns: string[];
  overview: DatasetOverview;
  columnSummaries: Record<string, ColumnSummary>;
  recommendations: MLRecommendation[];
}

export type MissingValueStrategy = 'drop_rows' | 'mean' | 'median' | 'mode' | 'custom_val' | 'none';

export interface CleaningOptions {
  removeDuplicates: boolean;
  selectedColumns: string[];
  missingStrategies: Record<string, {
    strategy: MissingValueStrategy;
    customValue?: string;
  }>;
}

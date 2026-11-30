import React, { useState } from 'react';
import {
  Wand2,
  Download,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Copy,
  Columns3,
  Sparkles
} from 'lucide-react';
import {
  CleaningOptions,
  DatasetState,
  MissingValueStrategy,
  NumericStats,
  CategoricalStats
} from '../../types/dataset';
import { cleanDataset, CleaningResult } from '../../utils/dataCleaner';
import { exportToCSV } from '../../utils/csvExporter';
import { analyzeDataset } from '../../utils/statistics';
import { generateMLRecommendations } from '../../utils/mlRecommender';

interface CleaningStudioViewProps {
  dataset: DatasetState;
  onDatasetUpdated: (updatedDataset: DatasetState) => void;
}

export const CleaningStudioView: React.FC<CleaningStudioViewProps> = ({
  dataset,
  onDatasetUpdated
}) => {
  const [removeDuplicates, setRemoveDuplicates] = useState(dataset.overview.duplicateRowCount > 0);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([...dataset.columns]);
  const [missingStrategies, setMissingStrategies] = useState<
    Record<string, { strategy: MissingValueStrategy; customValue?: string }>
  >(() => {
    const initial: Record<string, { strategy: MissingValueStrategy; customValue?: string }> = {};
    for (const col of dataset.columns) {
      const summary = dataset.columnSummaries[col];
      if (summary && summary.hasMissing) {
        if (summary.inferredType === 'numeric') {
          // Default to median for numeric with missing
          initial[col] = { strategy: 'median' };
        } else {
          // Default to mode for categorical
          initial[col] = { strategy: 'mode' };
        }
      } else {
        initial[col] = { strategy: 'none' };
      }
    }
    return initial;
  });

  const [cleaningResult, setCleaningResult] = useState<CleaningResult | null>(null);
  const [isApplied, setIsApplied] = useState(false);

  // Toggle single column selection
  const handleToggleColumn = (col: string) => {
    setSelectedColumns(prev => {
      if (prev.includes(col)) {
        if (prev.length <= 1) return prev; // Keep at least one column
        return prev.filter(c => c !== col);
      } else {
        return [...prev, col];
      }
    });
  };

  const handleSelectAllColumns = () => {
    setSelectedColumns([...dataset.columns]);
  };

  const handleDeselectNonNumeric = () => {
    const numerics = dataset.columns.filter(
      col => dataset.columnSummaries[col]?.inferredType === 'numeric'
    );
    if (numerics.length > 0) {
      setSelectedColumns(numerics);
    }
  };

  // Set missing strategy for a column
  const handleStrategyChange = (col: string, strategy: MissingValueStrategy, customValue?: string) => {
    setMissingStrategies(prev => ({
      ...prev,
      [col]: {
        strategy,
        customValue: customValue !== undefined ? customValue : prev[col]?.customValue || ''
      }
    }));
  };

  // Preview / Run Cleaning
  const handleRunCleaning = () => {
    const options: CleaningOptions = {
      removeDuplicates,
      selectedColumns,
      missingStrategies
    };

    const result = cleanDataset(
      dataset.rawData,
      dataset.columns,
      dataset.columnSummaries,
      options
    );

    setCleaningResult(result);
    setIsApplied(false);
  };

  // Apply changes to the active dataset state
  const handleApplyToState = () => {
    if (!cleaningResult) return;

    try {
      const { overview, columnSummaries } = analyzeDataset(
        cleaningResult.cleanedRows,
        cleaningResult.cleanedColumns
      );
      const recommendations = generateMLRecommendations(overview, columnSummaries);

      const updatedState: DatasetState = {
        fileName: dataset.fileName.replace(/\.csv$/, '_cleaned.csv'),
        fileSize: dataset.fileSize,
        rawData: cleaningResult.cleanedRows,
        columns: cleaningResult.cleanedColumns,
        overview,
        columnSummaries,
        recommendations
      };

      onDatasetUpdated(updatedState);
      setIsApplied(true);
    } catch (e) {
      alert('Error updating dataset state. Check logs.');
    }
  };

  const columnsWithMissing = dataset.columns.filter(
    c => dataset.columnSummaries[c]?.hasMissing
  );

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Wand2 className="h-4 w-4 text-purple-400" />
            Interactive Data Cleaning & Preprocessing Studio
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Configure deduplication, filter features, and select imputation strategies.
            Execute changes in-memory and download the cleansed dataset ready for modeling.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRunCleaning}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-900/30 transition"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Process & Preview Changes</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: Duplicate Row Removal */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Copy className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Step 1: Deduplication</h3>
                  <p className="text-xs text-slate-400">Remove identical rows matching across all selected columns</p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeDuplicates}
                  onChange={(e) => setRemoveDuplicates(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>

            <div className="text-xs font-mono text-slate-400 pt-1">
              Detected duplicates in current data:{' '}
              <span className={dataset.overview.duplicateRowCount > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                {dataset.overview.duplicateRowCount} rows ({dataset.overview.duplicateRowPct}%)
              </span>
            </div>
          </div>

          {/* Step 2: Feature Selection (Columns to Keep) */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <Columns3 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Step 2: Feature Selection</h3>
                  <p className="text-xs text-slate-400">
                    Retain or drop specific columns ({selectedColumns.length} of {dataset.columns.length} selected)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleSelectAllColumns}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleDeselectNonNumeric}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium transition"
                >
                  Keep Only Numeric
                </button>
              </div>
            </div>

            {/* Columns checklist grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 max-h-56 overflow-y-auto pr-1">
              {dataset.columns.map((col) => {
                const isSelected = selectedColumns.includes(col);
                const summary = dataset.columnSummaries[col];
                const type = summary?.inferredType || 'categorical';

                return (
                  <button
                    key={col}
                    type="button"
                    onClick={() => handleToggleColumn(col)}
                    className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition ${
                      isSelected
                        ? 'bg-purple-950/20 border-purple-500/40 text-slate-100'
                        : 'bg-slate-900/40 border-slate-800/80 text-slate-500 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-xs truncate" title={col}>
                        {col}
                      </span>
                    </div>

                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 shrink-0">
                      {type.slice(0, 3)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Missing Value Handling */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Step 3: Missing-Value Treatment</h3>
                <p className="text-xs text-slate-400">
                  Configure row dropping or imputation strategies for columns with nulls
                </p>
              </div>
            </div>

            {columnsWithMissing.length === 0 ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                <span>Zero missing values detected in the entire dataset!</span>
              </div>
            ) : (
              <div className="space-y-3">
                {columnsWithMissing.map((col) => {
                  const summary = dataset.columnSummaries[col];
                  const isNumeric = summary?.inferredType === 'numeric';
                  const currentConfig = missingStrategies[col] || { strategy: 'none' };

                  return (
                    <div
                      key={col}
                      className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-200">{col}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            {summary.stats.missingCount} missing ({summary.stats.missingPct}%)
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {isNumeric
                            ? `Mean: ${(summary.stats as NumericStats).mean} | Median: ${(summary.stats as NumericStats).median}`
                            : `Mode: "${(summary.stats as CategoricalStats).mode}"`}
                        </div>
                      </div>

                      {/* Dropdown for strategy */}
                      <div className="flex items-center gap-2">
                        <select
                          value={currentConfig.strategy}
                          onChange={(e) => handleStrategyChange(col, e.target.value as MissingValueStrategy)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                        >
                          <option value="none">Do Nothing (Keep NaN)</option>
                          <option value="drop_rows">Drop Rows With Missing</option>
                          {isNumeric && <option value="median">Impute with Median (Robust)</option>}
                          {isNumeric && <option value="mean">Impute with Mean</option>}
                          {!isNumeric && <option value="mode">Impute with Mode (Most Frequent)</option>}
                          <option value="custom_val">Fill Custom Constant</option>
                        </select>

                        {currentConfig.strategy === 'custom_val' && (
                          <input
                            type="text"
                            placeholder="Value..."
                            value={currentConfig.customValue || ''}
                            onChange={(e) => handleStrategyChange(col, 'custom_val', e.target.value)}
                            className="w-24 px-2 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Results & Actions */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-gradient-to-b from-slate-900 to-[#0d1424] border border-slate-800 space-y-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              Pipeline Summary & Actions
            </h3>

            {cleaningResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Rows Removed:</span>
                    <span className="font-mono text-rose-400 font-bold">-{cleaningResult.rowsRemoved}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Columns Dropped:</span>
                    <span className="font-mono text-amber-400 font-bold">-{cleaningResult.columnsRemoved}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Values Imputed:</span>
                    <span className="font-mono text-emerald-400 font-bold">+{cleaningResult.cellsImputed}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 flex justify-between font-bold text-white">
                    <span>Cleaned Dimensions:</span>
                    <span className="font-mono text-purple-300">
                      {cleaningResult.cleanedRows.length} × {cleaningResult.cleanedColumns.length}
                    </span>
                  </div>
                </div>

                {/* Applied action bullets */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    Operations Performed
                  </span>
                  <div className="space-y-1 text-[11px] text-slate-300 max-h-36 overflow-y-auto pr-1">
                    {cleaningResult.appliedActions.map((action, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{action}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Apply in app or Download */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={handleApplyToState}
                    disabled={isApplied}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition shadow-lg ${
                      isApplied
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/40'
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                        <span>Dataset Updated In-App</span>
                      </>
                    ) : (
                      <>
                        <RotateCcw className="h-4 w-4" />
                        <span>Apply & Refresh DatasetLens</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => exportToCSV(cleaningResult.cleanedRows, dataset.fileName)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Download className="h-4 w-4 text-purple-400" />
                    <span>Download Cleaned CSV</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <div className="h-10 w-10 mx-auto rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center">
                  <Wand2 className="h-5 w-5" />
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Configure your steps on the left and click "Process & Preview Changes" to execute the pipeline.
                </p>
                <button
                  onClick={handleRunCleaning}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition"
                >
                  Run Cleaning Engine
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

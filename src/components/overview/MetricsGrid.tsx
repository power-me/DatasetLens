import React from 'react';
import {
  Rows3,
  Columns3,
  AlertTriangle,
  Copy,
  Hash,
  Type,
  Activity,
  HardDrive
} from 'lucide-react';
import { DatasetOverview } from '../../types/dataset';

interface MetricsGridProps {
  overview: DatasetOverview;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ overview }) => {
  const getHealthBadge = (score: number) => {
    if (score >= 85) {
      return {
        label: 'Excellent Quality',
        color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      };
    }
    if (score >= 65) {
      return {
        label: 'Fair Quality',
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
      };
    }
    return {
      label: 'Needs Cleaning',
      color: 'text-rose-400 bg-rose-500/10 border-rose-500/30'
    };
  };

  const health = getHealthBadge(overview.healthScore);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Dimensions Card */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Rows3 className="h-4 w-4 text-purple-400" />
            Dataset Size
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
            {overview.totalCells.toLocaleString()} cells
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-extrabold text-white font-mono">
            {overview.totalRows.toLocaleString()}
          </span>
          <span className="text-xs text-slate-400">rows</span>
          <span className="text-slate-600">×</span>
          <span className="text-2xl font-extrabold text-white font-mono">
            {overview.totalCols}
          </span>
          <span className="text-xs text-slate-400">cols</span>
        </div>
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400">
          <HardDrive className="h-3 w-3 text-slate-500" />
          <span>Approx Memory: ~{overview.memoryEstimateKb} KB</span>
        </div>
      </div>

      {/* 2. Column Types Breakdown */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Columns3 className="h-4 w-4 text-blue-400" />
            Column Types
          </span>
          <span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-mono">
            {overview.totalCols} total
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-purple-500/10 text-purple-400 flex items-center justify-center font-mono text-xs">
              <Hash className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-100 font-mono">{overview.numericColCount}</span>
              <span className="text-[10px] text-slate-400 block -mt-0.5">Numeric</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-blue-500/10 text-blue-400 flex items-center justify-center font-mono text-xs">
              <Type className="h-3.5 w-3.5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-100 font-mono">{overview.categoricalColCount}</span>
              <span className="text-[10px] text-slate-400 block -mt-0.5">Categorical</span>
            </div>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <span>Boolean: {overview.booleanColCount}</span>
          <span>Empty: {overview.emptyColCount}</span>
        </div>
      </div>

      {/* 3. Missing Values & Duplicates */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Missing & Duplicates
          </span>
          <span className={`text-xs px-2 py-0.5 rounded font-mono ${
            overview.missingCellPct > 0 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400'
          }`}>
            {overview.missingCellPct}% missing
          </span>
        </div>
        <div className="flex items-baseline justify-between">
          <div>
            <div className="text-2xl font-extrabold text-white font-mono">
              {overview.totalMissingCells.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-400">missing cells</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-white font-mono flex items-center justify-end gap-1">
              <Copy className="h-4 w-4 text-slate-500" />
              {overview.duplicateRowCount}
            </div>
            <div className="text-[11px] text-slate-400">duplicate rows ({overview.duplicateRowPct}%)</div>
          </div>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
          <div
            className="bg-amber-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${Math.min(100, overview.missingCellPct * 2)}%` }}
          />
        </div>
      </div>

      {/* 4. Dataset Health Score */}
      <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-slate-700 transition">
        <div className="flex items-center justify-between text-slate-400 mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-purple-400" />
            Data Quality Score
          </span>
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border uppercase tracking-wider ${health.color}`}>
            {health.label}
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-black text-white font-mono">
            {overview.healthScore}
          </span>
          <span className="text-xs text-slate-400">/ 100</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
          <div
            className={`h-1.5 rounded-full transition-all duration-500 ${
              overview.healthScore > 80
                ? 'bg-emerald-400'
                : overview.healthScore > 50
                ? 'bg-amber-400'
                : 'bg-rose-400'
            }`}
            style={{ width: `${overview.healthScore}%` }}
          />
        </div>
        <div className="mt-2 text-[10px] text-slate-500">
          Penalized for missingness, redundant rows & zero-variance
        </div>
      </div>
    </div>
  );
};

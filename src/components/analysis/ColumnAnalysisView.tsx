import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Hash,
  Type,
  ToggleLeft,
  AlertTriangle,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import {
  ColumnSummary,
  NumericStats,
  CategoricalStats,
  BooleanStats
} from '../../types/dataset';

interface ColumnAnalysisViewProps {
  columnSummaries: Record<string, ColumnSummary>;
  columns: string[];
}

export const ColumnAnalysisView: React.FC<ColumnAnalysisViewProps> = ({
  columnSummaries,
  columns
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'numeric' | 'categorical' | 'missing'>('all');

  const filteredColumns = useMemo(() => {
    return columns.filter((col) => {
      const summary = columnSummaries[col];
      if (!summary) return false;

      const matchesSearch = col.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchesSearch) return false;

      if (typeFilter === 'numeric') return summary.inferredType === 'numeric';
      if (typeFilter === 'categorical') return summary.inferredType === 'categorical';
      if (typeFilter === 'missing') return summary.hasMissing;
      return true;
    });
  }, [columns, columnSummaries, searchTerm, typeFilter]);

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search column names..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs w-full sm:w-auto overflow-x-auto">
          <Filter className="h-3.5 w-3.5 text-slate-400 ml-1.5 shrink-0" />
          <button
            onClick={() => setTypeFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              typeFilter === 'all' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Columns ({columns.length})
          </button>
          <button
            onClick={() => setTypeFilter('numeric')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              typeFilter === 'numeric' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Numeric
          </button>
          <button
            onClick={() => setTypeFilter('categorical')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              typeFilter === 'categorical' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Categorical
          </button>
          <button
            onClick={() => setTypeFilter('missing')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              typeFilter === 'missing' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            With Missing
          </button>
        </div>
      </div>

      {/* Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredColumns.map((colName) => {
          const summary = columnSummaries[colName];
          const isNumeric = summary.inferredType === 'numeric';
          const isCategorical = summary.inferredType === 'categorical';
          const isBoolean = summary.inferredType === 'boolean';

          return (
            <div
              key={colName}
              className="rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700/90 transition shadow-lg flex flex-col justify-between overflow-hidden"
            >
              {/* Card Header */}
              <div className="p-5 border-b border-slate-800/80">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`p-1.5 rounded-lg ${
                        isNumeric
                          ? 'bg-purple-500/10 text-purple-400'
                          : isBoolean
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-blue-500/10 text-blue-400'
                      }`}
                    >
                      {isNumeric ? (
                        <Hash className="h-4 w-4" />
                      ) : isBoolean ? (
                        <ToggleLeft className="h-4 w-4" />
                      ) : (
                        <Type className="h-4 w-4" />
                      )}
                    </span>
                    <h3 className="font-mono text-sm font-bold text-slate-100 truncate" title={colName}>
                      {colName}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${
                        isNumeric
                          ? 'bg-purple-500/10 text-purple-300 border-purple-500/20'
                          : isBoolean
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                          : 'bg-blue-500/10 text-blue-300 border-blue-500/20'
                      }`}
                    >
                      {summary.inferredType}
                    </span>

                    {summary.hasMissing && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1">
                        <AlertTriangle className="h-2.5 w-2.5" />
                        {summary.stats.missingPct}% missing
                      </span>
                    )}
                  </div>
                </div>

                {/* Sample values strip */}
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-mono overflow-hidden text-ellipsis whitespace-nowrap pt-1">
                  <span className="text-slate-500">Samples:</span>
                  {summary.sampleValues.map((v, i) => (
                    <span
                      key={i}
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 max-w-[90px] truncate"
                    >
                      {v === null || v === undefined || v === '' ? 'null' : String(v)}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Body - Statistics */}
              <div className="p-5 flex-1 space-y-4">
                {isNumeric && (
                  <NumericDetails stats={summary.stats as NumericStats} />
                )}

                {isCategorical && (
                  <CategoricalDetails stats={summary.stats as CategoricalStats} />
                )}

                {isBoolean && (
                  <BooleanDetails stats={summary.stats as BooleanStats} />
                )}

                {/* Visualization Section */}
                <div className="pt-2">
                  <div className="text-xs font-semibold text-slate-400 mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <BarChart3 className="h-3.5 w-3.5 text-purple-400" />
                      {isNumeric ? 'Value Distribution (Histogram)' : 'Frequency Breakdown'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {isNumeric ? `${(summary.stats as NumericStats).histogram.length} bins` : 'Top values'}
                    </span>
                  </div>

                  <div className="h-44 w-full bg-slate-950/40 rounded-xl p-2 border border-slate-800/60">
                    {isNumeric ? (
                      <NumericHistogramChart histogram={(summary.stats as NumericStats).histogram} />
                    ) : isCategorical ? (
                      <CategoricalFrequencyChart topValues={(summary.stats as CategoricalStats).topValues} />
                    ) : (
                      <BooleanRatioChart stats={summary.stats as BooleanStats} />
                    )}
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-5 py-3 bg-slate-900 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Unique: {summary.stats.uniqueCount ?? 'N/A'}</span>
                <span>Missing: {summary.stats.missingCount} ({summary.stats.missingPct}%)</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Sub-component: Numeric Statistics Details
const NumericDetails: React.FC<{ stats: NumericStats }> = ({ stats }) => {
  return (
    <div className="grid grid-cols-4 gap-2 text-center font-mono">
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Mean</span>
        <span className="text-xs font-bold text-slate-100">{stats.mean}</span>
      </div>
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Median</span>
        <span className="text-xs font-bold text-purple-300">{stats.median}</span>
      </div>
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Min</span>
        <span className="text-xs font-bold text-slate-100">{stats.min}</span>
      </div>
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Max</span>
        <span className="text-xs font-bold text-slate-100">{stats.max}</span>
      </div>

      <div className="col-span-2 p-2 rounded-xl bg-slate-800/40 border border-slate-800 text-left px-3 flex justify-between items-center text-xs">
        <span className="text-[11px] text-slate-400">Std Deviation:</span>
        <span className="font-bold text-slate-200">{stats.stdDev}</span>
      </div>
      <div className="col-span-2 p-2 rounded-xl bg-slate-800/40 border border-slate-800 text-left px-3 flex justify-between items-center text-xs">
        <span className="text-[11px] text-slate-400">IQR (Q3 - Q1):</span>
        <span className="font-bold text-slate-200">{stats.iqr}</span>
      </div>
    </div>
  );
};

// Sub-component: Categorical Statistics Details
const CategoricalDetails: React.FC<{ stats: CategoricalStats }> = ({ stats }) => {
  return (
    <div className="grid grid-cols-3 gap-2 text-center font-mono">
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Distinct</span>
        <span className="text-xs font-bold text-blue-300">{stats.uniqueCount}</span>
      </div>
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Mode Class</span>
        <span className="text-xs font-bold text-slate-100 truncate block" title={stats.mode}>
          {stats.mode}
        </span>
      </div>
      <div className="p-2 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-500 block uppercase">Mode %</span>
        <span className="text-xs font-bold text-slate-100">{stats.modePct}%</span>
      </div>
    </div>
  );
};

// Sub-component: Boolean Statistics Details
const BooleanDetails: React.FC<{ stats: BooleanStats }> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 gap-2 text-center font-mono">
      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
        <span className="text-[10px] text-emerald-400 block uppercase font-semibold">True / Positive</span>
        <span className="text-sm font-bold text-white">{stats.trueCount} ({stats.truePct}%)</span>
      </div>
      <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-800">
        <span className="text-[10px] text-slate-400 block uppercase font-semibold">False / Negative</span>
        <span className="text-sm font-bold text-white">{stats.falseCount} ({stats.falsePct}%)</span>
      </div>
    </div>
  );
};

// Histogram Chart with Recharts
const NumericHistogramChart: React.FC<{ histogram: { label: string; count: number }[] }> = ({ histogram }) => {
  if (!histogram || histogram.length === 0) {
    return <div className="h-full flex items-center justify-center text-xs text-slate-500">No numeric data</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={histogram} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <XAxis
          dataKey="label"
          tick={{ fill: '#94A3B8', fontSize: 9 }}
          interval={0}
          stroke="#334155"
        />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 9 }} stroke="#334155" />
        <Tooltip
          contentStyle={{
            backgroundColor: '#0F172A',
            borderColor: '#334155',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#F8FAFC'
          }}
          formatter={(value: any) => [`${value} rows`, 'Count']}
        />
        <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]}>
          {histogram.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={index % 2 === 0 ? '#8B5CF6' : '#6366F1'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

// Categorical Frequency Chart with Recharts
const CategoricalFrequencyChart: React.FC<{ topValues: { value: string; count: number; pct: number }[] }> = ({ topValues }) => {
  if (!topValues || topValues.length === 0) {
    return <div className="h-full flex items-center justify-center text-xs text-slate-500">No categories</div>;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={topValues} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <XAxis
          dataKey="value"
          tick={{ fill: '#94A3B8', fontSize: 9 }}
          interval={0}
          stroke="#334155"
        />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 9 }} stroke="#334155" />
        <Tooltip
          contentStyle={{
            backgroundColor: '#0F172A',
            borderColor: '#334155',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#F8FAFC'
          }}
          formatter={(value: any, _, item: any) => [`${value} rows (${item.payload.pct}%)`, 'Frequency']}
        />
        <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// Boolean Ratio Chart
const BooleanRatioChart: React.FC<{ stats: BooleanStats }> = ({ stats }) => {
  const data = [
    { label: 'True', count: stats.trueCount, pct: stats.truePct },
    { label: 'False', count: stats.falseCount, pct: stats.falsePct }
  ];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 10 }} stroke="#334155" />
        <YAxis tick={{ fill: '#94A3B8', fontSize: 9 }} stroke="#334155" />
        <Tooltip
          contentStyle={{
            backgroundColor: '#0F172A',
            borderColor: '#334155',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#F8FAFC'
          }}
        />
        <Bar dataKey="count" fill="#10B981" radius={[4, 4, 0, 0]}>
          <Cell fill="#10B981" />
          <Cell fill="#64748B" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

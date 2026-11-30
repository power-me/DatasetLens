import React, { useState } from 'react';
import {
  Sparkles,
  AlertTriangle,
  Info,
  CheckCircle,
  Copy,
  Check,
  Code2,
  Wand2,
  Lightbulb,
  ArrowRight
} from 'lucide-react';
import { MLRecommendation, RecommendationCategory, RecommendationSeverity } from '../../types/dataset';

interface MLRecommendationsViewProps {
  recommendations: MLRecommendation[];
  onNavigateToCleaning: () => void;
}

export const MLRecommendationsView: React.FC<MLRecommendationsViewProps> = ({
  recommendations,
  onNavigateToCleaning
}) => {
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | RecommendationSeverity>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | RecommendationCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredRecs = recommendations.filter((rec) => {
    if (selectedSeverity !== 'all' && rec.severity !== selectedSeverity) return false;
    if (selectedCategory !== 'all' && rec.category !== selectedCategory) return false;
    return true;
  });

  const criticalCount = recommendations.filter(r => r.severity === 'critical').length;
  const warningCount = recommendations.filter(r => r.severity === 'warning').length;
  const infoCount = recommendations.filter(r => r.severity === 'info').length;

  const getSeverityBadge = (severity: RecommendationSeverity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-300 border border-rose-500/30 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-rose-400" />
            Critical Action
          </span>
        );
      case 'warning':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3 text-amber-400" />
            Important Warning
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-300 border border-blue-500/30 flex items-center gap-1">
            <Info className="h-3 w-3 text-blue-400" />
            Optimization Tip
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Advisory Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-slate-900 border border-purple-500/30 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30">
              <Sparkles className="h-4 w-4" />
            </div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Rule-Based ML Preprocessing Advisory
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            These checks evaluate statistical properties (null distributions, skewness, variance, and cardinality)
            and generate deterministic preprocessing best practices.
            <strong className="text-purple-300 ml-1">
              Note: These are rule-based recommendations to help guide ML pipelines, not black-box trained ML predictions.
            </strong>
          </p>
        </div>

        <button
          onClick={onNavigateToCleaning}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg shadow-purple-900/40 transition shrink-0"
        >
          <Wand2 className="h-3.5 w-3.5" />
          <span>Open Cleaning Studio</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter and Severity Counts Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Severity counts */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <button
            onClick={() => setSelectedSeverity('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
              selectedSeverity === 'all'
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Recommendations ({recommendations.length})
          </button>
          <button
            onClick={() => setSelectedSeverity('critical')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
              selectedSeverity === 'critical'
                ? 'bg-rose-600 text-white'
                : 'bg-slate-800 text-rose-400 hover:bg-slate-700/80'
            }`}
          >
            <span>Critical</span>
            <span className="px-1.5 py-0.2 rounded-full bg-rose-950/60 font-mono text-[10px]">
              {criticalCount}
            </span>
          </button>
          <button
            onClick={() => setSelectedSeverity('warning')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
              selectedSeverity === 'warning'
                ? 'bg-amber-600 text-white'
                : 'bg-slate-800 text-amber-400 hover:bg-slate-700/80'
            }`}
          >
            <span>Warning</span>
            <span className="px-1.5 py-0.2 rounded-full bg-amber-950/60 font-mono text-[10px]">
              {warningCount}
            </span>
          </button>
          <button
            onClick={() => setSelectedSeverity('info')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition flex items-center gap-1.5 ${
              selectedSeverity === 'info'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-800 text-blue-400 hover:bg-slate-700/80'
            }`}
          >
            <span>Info</span>
            <span className="px-1.5 py-0.2 rounded-full bg-blue-950/60 font-mono text-[10px]">
              {infoCount}
            </span>
          </button>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0 text-xs">
          {(['all', 'missing', 'duplicates', 'scaling', 'imbalance', 'cardinality', 'outliers'] as const).map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg capitalize font-medium transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-slate-700 text-white border border-slate-600'
                  : 'text-slate-400 hover:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Recommendations Cards List */}
      {filteredRecs.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
          <CheckCircle className="h-10 w-10 text-emerald-400 mx-auto" />
          <h3 className="text-sm font-bold text-slate-200">No issues matching this filter</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            All checks for this category passed without trigger warnings.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRecs.map((rec) => (
            <div
              key={rec.id}
              className={`rounded-2xl p-6 transition-all duration-200 border shadow-lg ${
                rec.severity === 'critical'
                  ? 'bg-gradient-to-r from-rose-950/20 to-slate-900 border-rose-900/40 hover:border-rose-700/60'
                  : rec.severity === 'warning'
                  ? 'bg-gradient-to-r from-amber-950/20 to-slate-900 border-amber-900/40 hover:border-amber-700/60'
                  : 'bg-gradient-to-r from-blue-950/20 to-slate-900 border-blue-900/40 hover:border-blue-700/60'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  {getSeverityBadge(rec.severity)}
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    Category: {rec.category}
                  </span>
                  {rec.column && (
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                      Column: {rec.column}
                    </span>
                  )}
                </div>

                <button
                  onClick={onNavigateToCleaning}
                  className="inline-flex items-center gap-1.5 text-xs text-purple-400 hover:text-purple-300 font-medium self-start transition"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>Fix in Cleaner</span>
                </button>
              </div>

              {/* Title & Description */}
              <h3 className="text-base font-bold text-white mb-1.5">{rec.title}</h3>
              <p className="text-xs text-slate-300 mb-4">{rec.description}</p>

              {/* Grid: Rationale & Suggested Action */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    <span>ML Impact & Rationale</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{rec.rationale}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
                  <div className="text-[10px] uppercase font-semibold text-slate-400 flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Suggested Action</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{rec.suggestedAction}</p>
                </div>
              </div>

              {/* Code Snippet if present */}
              {rec.codeSnippet && (
                <div className="rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden">
                  <div className="px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
                      <Code2 className="h-3 w-3 text-purple-400" />
                      Python / Scikit-Learn Solution
                    </span>
                    <button
                      onClick={() => handleCopyCode(rec.id, rec.codeSnippet!)}
                      className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white transition"
                    >
                      {copiedId === rec.id ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy Code</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    <code>{rec.codeSnippet}</code>
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

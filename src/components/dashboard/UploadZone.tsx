import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  ShieldCheck,
  Zap,
  BarChart2,
  Sliders,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Database
} from 'lucide-react';
import { SAMPLE_DATASETS, SampleDataset } from '../../utils/sampleDatasets';

interface UploadZoneProps {
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SampleDataset) => void;
  isLoading: boolean;
  errorMessage: string | null;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  onFileSelected,
  onSampleSelected,
  isLoading,
  errorMessage
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelected(e.target.files[0]);
    }
  };

  return (
    <div className="space-y-10 max-w-6xl mx-auto">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-[#0d1424] border border-purple-500/20 p-8 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold mb-4">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span>Smart In-Browser ML Preprocessing Assistant</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight mb-4">
            Inspect, Clean & Prepare Any CSV Dataset for Machine Learning
          </h2>
          <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
            Upload your CSV to instantly uncover missing values, detect duplicates, calculate column statistics,
            and receive intelligent rule-based ML preprocessing recommendations — with zero servers, no telemetry, and 100% privacy.
          </p>

          <div className="flex flex-wrap gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>100% Client-Side In-Memory</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>Instant PapaParse Engine</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-purple-400" />
              <span>Scikit-Learn Ready Guidance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Error Message if any */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm flex items-start gap-3 shadow-lg">
          <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-rose-300">File Processing Error</div>
            <div className="text-rose-200/90 text-xs mt-0.5">{errorMessage}</div>
          </div>
        </div>
      )}

      {/* Dropzone Card */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 sm:p-14 text-center transition-all duration-300 ${
          isDragOver
            ? 'border-purple-400 bg-purple-950/30 scale-[1.01] shadow-2xl shadow-purple-900/30'
            : 'border-slate-700/80 bg-slate-900/60 hover:border-purple-500/50 hover:bg-slate-900/90'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileInputChange}
        />

        <div className="max-w-md mx-auto space-y-4">
          <div className="h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-600 flex items-center justify-center text-white shadow-xl shadow-purple-900/40">
            {isLoading ? (
              <div className="h-8 w-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <UploadCloud className="h-8 w-8" />
            )}
          </div>

          <div>
            <p className="text-base font-semibold text-slate-100">
              {isLoading ? 'Parsing and analyzing dataset...' : 'Drop your CSV file here, or click to browse'}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Supports standard comma-separated and tab-separated CSV datasets up to millions of cells.
            </p>
          </div>

          <div className="pt-2">
            <button
              type="button"
              disabled={isLoading}
              className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs shadow-lg shadow-purple-900/30 transition pointer-events-none"
            >
              Select CSV File
            </button>
          </div>
        </div>
      </div>

      {/* Sample Datasets Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Database className="h-4 w-4 text-purple-400" />
              Or Try A Curated Sample Dataset
            </h3>
            <p className="text-xs text-slate-400">
              Pre-populated with real-world ML challenges like missing data, extreme scaling differences, duplicates, and class imbalance.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_DATASETS.map((sample) => (
            <div
              key={sample.id}
              className="group relative p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 hover:bg-slate-800/60 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                    {sample.badge}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {sample.records} rows • {sample.columns} cols
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-100 mb-1.5 group-hover:text-purple-300 transition">
                  {sample.name}
                </h4>

                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {sample.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSampleSelected(sample)}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 group-hover:bg-purple-600 text-slate-200 group-hover:text-white text-xs font-medium transition shadow-sm"
              >
                <span>Load Sample Dataset</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Features Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
          <div className="h-8 w-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <BarChart2 className="h-4 w-4" />
          </div>
          <div className="font-semibold text-xs text-slate-200">Descriptive Metrics</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Automatic Mean, Median, Min, Max, Standard Deviation, and IQR quartile calculations for every numerical column.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
          <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="font-semibold text-xs text-slate-200">ML Preprocessing Rules</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Rule-based intelligence warning you of class imbalance, high-cardinality explosion, scaling discrepancies, and outliers.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <CheckCircle className="h-4 w-4" />
          </div>
          <div className="font-semibold text-xs text-slate-200">Interactive Cleaning</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Deduplicate rows, select/drop target features, and impute missing values with median, mean, or mode on the fly.
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800/80 space-y-2">
          <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
            <FileText className="h-4 w-4" />
          </div>
          <div className="font-semibold text-xs text-slate-200">CSV Re-Export</div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            One-click download of your curated, cleaned, and standardized dataset ready for Scikit-Learn, PyTorch, or XGBoost.
          </p>
        </div>
      </div>
    </div>
  );
};

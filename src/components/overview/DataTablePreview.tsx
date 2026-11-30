import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Hash,
  Type,
  ToggleLeft,
  Filter,
  Download
} from 'lucide-react';
import { ColumnSummary } from '../../types/dataset';
import { isMissingValue } from '../../utils/statistics';
import { exportToCSV } from '../../utils/csvExporter';

interface DataTablePreviewProps {
  rows: Record<string, any>[];
  columns: string[];
  columnSummaries: Record<string, ColumnSummary>;
  fileName: string;
}

export const DataTablePreview: React.FC<DataTablePreviewProps> = ({
  rows,
  columns,
  columnSummaries,
  fileName
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(15);
  const [columnFilter, setColumnFilter] = useState<'all' | 'numeric' | 'categorical'>('all');

  const filteredColumns = useMemo(() => {
    if (columnFilter === 'all') return columns;
    return columns.filter(col => {
      const type = columnSummaries[col]?.inferredType;
      if (columnFilter === 'numeric') return type === 'numeric';
      if (columnFilter === 'categorical') return type === 'categorical' || type === 'boolean';
      return true;
    });
  }, [columns, columnSummaries, columnFilter]);

  const filteredRows = useMemo(() => {
    if (!searchTerm.trim()) return rows;
    const term = searchTerm.toLowerCase();
    return rows.filter(row => {
      return Object.values(row).some(v =>
        v !== null && v !== undefined && String(v).toLowerCase().includes(term)
      );
    });
  }, [rows, searchTerm]);

  const totalPages = Math.ceil(filteredRows.length / rowsPerPage) || 1;
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedRows = filteredRows.slice(startIndex, startIndex + rowsPerPage);

  const getColIcon = (type?: string) => {
    switch (type) {
      case 'numeric':
        return <Hash className="h-3 w-3 text-purple-400" />;
      case 'boolean':
        return <ToggleLeft className="h-3 w-3 text-emerald-400" />;
      default:
        return <Type className="h-3 w-3 text-blue-400" />;
    }
  };

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800/80 overflow-hidden shadow-xl">
      {/* Table Toolbar */}
      <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search dataset rows..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition"
            />
          </div>

          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
            <Filter className="h-3.5 w-3.5 text-slate-400 ml-1.5" />
            <button
              onClick={() => setColumnFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                columnFilter === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({columns.length})
            </button>
            <button
              onClick={() => setColumnFilter('numeric')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                columnFilter === 'numeric'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Numeric
            </button>
            <button
              onClick={() => setColumnFilter('categorical')}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                columnFilter === 'categorical'
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Categorical
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Rows:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-800 border border-slate-700 text-slate-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-purple-500"
            >
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <button
            onClick={() => exportToCSV(rows, fileName)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Scrollable Table */}
      <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="sticky top-0 z-20 bg-slate-900 border-b border-slate-800">
            <tr>
              <th className="py-3 px-3 w-12 font-mono text-[10px] text-slate-500 text-center uppercase tracking-wider bg-slate-900">
                #
              </th>
              {filteredColumns.map((col) => {
                const summary = columnSummaries[col];
                const type = summary?.inferredType || 'categorical';
                return (
                  <th
                    key={col}
                    className="py-3 px-4 text-slate-300 font-semibold tracking-wider whitespace-nowrap bg-slate-900 border-r border-slate-800/40 last:border-r-0"
                  >
                    <div className="flex items-center gap-1.5">
                      {getColIcon(type)}
                      <span className="font-mono text-slate-200">{col}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-slate-800/80 text-slate-400 border border-slate-700/50">
                        {type.slice(0, 3)}
                      </span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={filteredColumns.length + 1} className="py-8 text-center text-slate-500">
                  No records matching the filter criteria.
                </td>
              </tr>
            ) : (
              paginatedRows.map((row, rIdx) => {
                const actualIndex = startIndex + rIdx + 1;
                return (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2.5 px-3 text-center text-[10px] text-slate-600 border-r border-slate-800/40 bg-slate-900/30">
                      {actualIndex}
                    </td>
                    {filteredColumns.map((col) => {
                      const val = row[col];
                      const missing = isMissingValue(val);

                      return (
                        <td
                          key={col}
                          className="py-2.5 px-4 text-slate-300 whitespace-nowrap border-r border-slate-800/20 last:border-r-0"
                        >
                          {missing ? (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 text-[10px] font-semibold border border-rose-500/20">
                              null
                            </span>
                          ) : (
                            <span className="text-slate-200">{String(val)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Pagination Footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
        <div>
          Showing <span className="text-slate-200 font-mono">{filteredRows.length === 0 ? 0 : startIndex + 1}</span> to{' '}
          <span className="text-slate-200 font-mono">
            {Math.min(startIndex + rowsPerPage, filteredRows.length)}
          </span>{' '}
          of <span className="text-slate-200 font-mono">{filteredRows.length.toLocaleString()}</span> entries
          {searchTerm && <span> (filtered from {rows.length})</span>}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="px-3 py-1 rounded-lg bg-slate-800 font-mono text-slate-200 text-xs">
            {currentPage} / {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

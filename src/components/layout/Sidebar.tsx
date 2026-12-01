import React from 'react';
import {
  LayoutDashboard,
  TableProperties,
  BarChart3,
  Sparkles,
  Wand2,
  FileSpreadsheet,
  Database,
  RotateCcw,
  Crown,
  Shield
} from 'lucide-react';
import { DatasetState } from '../../types/dataset';

export type NavTab =
  | 'dashboard'
  | 'overview'
  | 'analysis'
  | 'ml-recommendations'
  | 'cleaning'
  | 'subscription'
  | 'admin';

interface SidebarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  dataset: DatasetState | null;
  onReset: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  cartCount?: number;
  usersCount?: number | null;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  dataset,
  onReset,
  isOpenMobile,
  onCloseMobile,
  cartCount = 0,
  usersCount = null
}) => {
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard & Upload',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'overview' as NavTab,
      label: 'Dataset Overview',
      icon: TableProperties,
      badge: dataset ? `${dataset.overview.totalRows} rows` : null,
      disabled: !dataset
    },
    {
      id: 'analysis' as NavTab,
      label: 'Column Analysis',
      icon: BarChart3,
      badge: dataset ? `${dataset.columns.length} cols` : null,
      disabled: !dataset
    },
    {
      id: 'ml-recommendations' as NavTab,
      label: 'ML Preprocessing',
      icon: Sparkles,
      badge: dataset ? dataset.recommendations.length : null,
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      disabled: !dataset
    },
    {
      id: 'cleaning' as NavTab,
      label: 'Data Cleaning',
      icon: Wand2,
      badge: null,
      disabled: !dataset
    }
  ];

  const platformItems = [
    {
      id: 'subscription' as NavTab,
      label: 'Upgrade to Pro (Cart)',
      icon: Crown,
      badge: cartCount > 0 ? `${cartCount}` : null,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
    },
    {
      id: 'admin' as NavTab,
      label: 'Admin Console',
      icon: Shield,
      badge: usersCount !== null ? `${usersCount} users` : null,
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-[#0d1322] border-r border-slate-800/80 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand / Logo */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
              <FileSpreadsheet className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  DatasetLens
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Smart CSV & ML Assistant</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Navigation
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isDisabled = item.disabled;

            return (
              <button
                key={item.id}
                disabled={isDisabled}
                onClick={() => {
                  if (!isDisabled) {
                    onTabChange(item.id);
                    onCloseMobile();
                  }
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/10 text-white border border-purple-500/30 shadow-md shadow-purple-950/20'
                    : isDisabled
                    ? 'text-slate-600 cursor-not-allowed opacity-60'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-purple-400' : isDisabled ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-mono border ${
                      item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="px-3 pt-5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Account & Backend
          </div>
          {platformItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onTabChange(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600/20 to-blue-600/10 text-white border border-purple-500/30 shadow-md shadow-purple-950/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-purple-400' : item.id === 'subscription' ? 'text-amber-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.badge !== null && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-mono border ${
                      item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Loaded Dataset Info Card in Sidebar */}
        {dataset && (
          <div className="p-4 mx-4 mb-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-3">
            <div className="flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                <Database className="h-3.5 w-3.5 text-blue-400" />
                Active Dataset
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                In-Memory
              </span>
            </div>

            <div className="font-mono text-slate-200 truncate font-medium" title={dataset.fileName}>
              {dataset.fileName}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              <div>
                <span className="text-slate-500 block">Rows</span>
                <span className="text-slate-200 font-semibold">{dataset.overview.totalRows.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Columns</span>
                <span className="text-slate-200 font-semibold">{dataset.overview.totalCols}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Quality</span>
                <span className={`font-semibold ${
                  dataset.overview.healthScore > 80 ? 'text-emerald-400' : dataset.overview.healthScore > 50 ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {dataset.overview.healthScore}/100
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Recs</span>
                <span className="text-purple-400 font-semibold">{dataset.recommendations.length}</span>
              </div>
            </div>

            <button
              onClick={onReset}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-300 transition text-[11px] font-medium"
            >
              <RotateCcw className="h-3 w-3" />
              Reset & Load Other
            </button>
          </div>
        )}

        {/* Safe browser note */}
        <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Local CSV engine • Node.js API</span>
        </div>
      </aside>
    </>
  );
};

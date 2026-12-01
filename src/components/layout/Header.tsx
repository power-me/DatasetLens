import React from 'react';
import { Menu, Upload, Wand2, Download, Crown } from 'lucide-react';
import { NavTab } from './Sidebar';
import { DatasetState } from '../../types/dataset';
import { exportToCSV } from '../../utils/csvExporter';

interface HeaderProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  dataset: DatasetState | null;
  onOpenMobileSidebar: () => void;
  onOpenUploadModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  dataset,
  onOpenMobileSidebar,
}) => {
  const getTabTitles = () => {
    switch (activeTab) {
      case 'dashboard':
        return {
          title: 'Dashboard & File Ingestion',
          subtitle: 'Upload CSV datasets or load pre-configured scenarios for immediate analysis'
        };
      case 'overview':
        return {
          title: 'Dataset Overview & Live Preview',
          subtitle: 'Summary dimensions, cell completeness, and paginated row exploration'
        };
      case 'analysis':
        return {
          title: 'Column-Wise Statistical Analysis',
          subtitle: 'Descriptive metrics, distributions, histograms, and frequency breakdown'
        };
      case 'ml-recommendations':
        return {
          title: 'ML Preprocessing Assistant',
          subtitle: 'Rule-based recommendations for handling missing data, imbalance, cardinality & scaling'
        };
      case 'cleaning':
        return {
          title: 'Interactive Data Cleaning Studio',
          subtitle: 'Filter columns, remove duplicates, impute missing values, and export clean CSV'
        };
      case 'subscription':
        return {
          title: 'Pro Upgrade & Subscription Cart',
          subtitle: 'Dummy Node.js subscription cart to test Pro upgrades and promo codes'
        };
      case 'admin':
        return {
          title: 'Admin Console & User Directory',
          subtitle: 'Inspect sample user accounts, subscription tiers, and simulated orders'
        };
    }
  };

  const { title, subtitle } = getTabTitles();

  return (
    <header className="sticky top-0 z-30 bg-[#0B0F19]/85 backdrop-blur-md border-b border-slate-800/80 px-6 py-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Mobile menu button */}
        <button
          onClick={onOpenMobileSidebar}
          className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight flex items-center gap-2">
            {title}
          </h1>
          <p className="text-xs text-slate-400 hidden sm:block">{subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {activeTab !== 'subscription' && (
          <button
            onClick={() => onTabChange('subscription')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-200 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 transition"
          >
            <Crown className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">Upgrade Pro</span>
          </button>
        )}

        {dataset && activeTab !== 'dashboard' && (
          <button
            onClick={() => onTabChange('dashboard')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 transition"
          >
            <Upload className="h-3.5 w-3.5 text-purple-400" />
            <span className="hidden sm:inline">Upload New</span>
          </button>
        )}

        {dataset && activeTab !== 'cleaning' && (
          <button
            onClick={() => onTabChange('cleaning')}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-purple-200 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 transition"
          >
            <Wand2 className="h-3.5 w-3.5 text-purple-400" />
            <span>Clean Data</span>
          </button>
        )}

        {dataset && (
          <button
            onClick={() => exportToCSV(dataset.rawData, dataset.fileName)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-md shadow-purple-900/30 transition"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export Current CSV</span>
          </button>
        )}
      </div>
    </header>
  );
};

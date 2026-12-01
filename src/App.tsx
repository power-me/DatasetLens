import { useEffect, useState } from 'react';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { UploadZone } from './components/dashboard/UploadZone';
import { MetricsGrid } from './components/overview/MetricsGrid';
import { DataTablePreview } from './components/overview/DataTablePreview';
import { ColumnAnalysisView } from './components/analysis/ColumnAnalysisView';
import { MLRecommendationsView } from './components/ml/MLRecommendationsView';
import { CleaningStudioView } from './components/cleaning/CleaningStudioView';
import { SubscriptionCartView } from './components/subscription/SubscriptionCartView';
import { AdminDashboardView } from './components/admin/AdminDashboardView';
import { DatasetState } from './types/dataset';
import { parseCSVFile, parseCSVString } from './utils/csvParser';
import { SampleDataset } from './utils/sampleDatasets';
import { apiClient } from './utils/apiClient';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [dataset, setDataset] = useState<DatasetState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);
  const [cartCount, setCartCount] = useState<number>(0);
  const [usersCount, setUsersCount] = useState<number | null>(null);

  useEffect(() => {
    // Opportunistically fetch backend badge counts when Node.js server is running
    Promise.all([apiClient.getCart(), apiClient.listUsers()])
      .then(([cartData, usersData]) => {
        setCartCount(cartData.items.length);
        setUsersCount(usersData.length);
      })
      .catch(() => {
        // Backend offline on startup; handled cleanly in Subscription & Admin tabs
      });
  }, []);

  const handleFileSelected = async (file: File) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await parseCSVFile(file);
      if (result.success && result.state) {
        setDataset(result.state);
        setActiveTab('overview');
      } else {
        setErrorMessage(result.error || 'Failed to parse CSV file.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred while parsing the file.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleSelected = async (sample: SampleDataset) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const result = await parseCSVString(
        sample.csvContent,
        `${sample.id}.csv`,
        sample.csvContent.length
      );
      if (result.success && result.state) {
        setDataset(result.state);
        setActiveTab('overview');
      } else {
        setErrorMessage(result.error || 'Failed to load sample dataset.');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to parse sample data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setDataset(null);
    setActiveTab('dashboard');
    setErrorMessage(null);
  };

  const handleDatasetUpdated = (updatedDataset: DatasetState) => {
    setDataset(updatedDataset);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        dataset={dataset}
        onReset={handleReset}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
        cartCount={cartCount}
        usersCount={usersCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72 transition-all">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          dataset={dataset}
          onOpenMobileSidebar={() => setIsOpenMobile(true)}
        />

        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <UploadZone
              onFileSelected={handleFileSelected}
              onSampleSelected={handleSampleSelected}
              isLoading={isLoading}
              errorMessage={errorMessage}
            />
          )}

          {activeTab === 'overview' && dataset && (
            <div className="space-y-6">
              <MetricsGrid overview={dataset.overview} />
              <DataTablePreview
                rows={dataset.rawData}
                columns={dataset.columns}
                columnSummaries={dataset.columnSummaries}
                fileName={dataset.fileName}
              />
            </div>
          )}

          {activeTab === 'analysis' && dataset && (
            <ColumnAnalysisView
              columnSummaries={dataset.columnSummaries}
              columns={dataset.columns}
            />
          )}

          {activeTab === 'ml-recommendations' && dataset && (
            <MLRecommendationsView
              recommendations={dataset.recommendations}
              onNavigateToCleaning={() => setActiveTab('cleaning')}
            />
          )}

          {activeTab === 'cleaning' && dataset && (
            <CleaningStudioView
              dataset={dataset}
              onDatasetUpdated={handleDatasetUpdated}
            />
          )}

          {activeTab === 'subscription' && (
            <SubscriptionCartView
              onNavigateToAdmin={() => setActiveTab('admin')}
              onCartUpdated={(c) => setCartCount(c.items.length)}
            />
          )}

          {activeTab === 'admin' && (
            <AdminDashboardView
              onNavigateToSubscription={() => setActiveTab('subscription')}
              onUsersCountChanged={(count) => setUsersCount(count)}
            />
          )}
        </main>

        {/* Global Footer */}
        <footer className="border-t border-slate-800/80 px-6 py-4 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>DatasetLens — Smart CSV Dataset Analyzer & ML Preprocessing Assistant</span>
            <span className="font-mono text-[11px] text-slate-600">
              React • TypeScript • Tailwind CSS • Recharts • PapaParse
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;

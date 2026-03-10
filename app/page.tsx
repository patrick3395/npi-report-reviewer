'use client';

import { useState } from 'react';
import { TabId, AnalysisResult } from './lib/types';
import Dashboard from './components/Dashboard';
import ReviewReport from './components/ReviewReport';
import Standards from './components/Standards';
import Examples from './components/Examples';
import Settings from './components/Settings';

const VERSION = "v1.0.0";

const NAV_ITEMS: { id: TabId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'review', label: 'Review Report', icon: 'rate_review' },
  { id: 'standards', label: 'Standards', icon: 'rule' },
  { id: 'examples', label: 'Examples', icon: 'school' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const TAB_TITLES: Record<TabId, string> = {
  dashboard: 'Dashboard',
  review: 'Review Report',
  standards: 'Quality Standards',
  examples: 'Example Reports',
  settings: 'Settings',
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [viewResult, setViewResult] = useState<AnalysisResult | null>(null);

  const handleViewResult = (result: AnalysisResult) => {
    setViewResult(result);
    setActiveTab('review');
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onViewResult={handleViewResult} />;
      case 'review':
        return (
          <ReviewReport
            initialResult={viewResult}
            onClearResult={() => setViewResult(null)}
          />
        );
      case 'standards':
        return <Standards />;
      case 'examples':
        return <Examples />;
      case 'settings':
        return <Settings />;
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#007bff] rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-xl">fact_check</span>
            </div>
            <span className="font-bold text-slate-900 text-lg">Report Reviewer</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (item.id !== 'review') setViewResult(null);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                activeTab === item.id
                  ? 'bg-[#007bff]/10 text-[#007bff]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="material-symbols-outlined text-xl">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <p className="text-sm font-semibold text-slate-700">Noble PI</p>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-500 mt-1">
            {VERSION}
          </span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0">
          <h1 className="text-lg font-semibold text-slate-900">{TAB_TITLES[activeTab]}</h1>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#007bff]/10 text-[#007bff]">
            {VERSION}
          </span>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {renderTab()}
        </main>
      </div>
    </div>
  );
}

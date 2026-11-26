import React from 'react';
import { Utensils, History, Sparkles, SlidersHorizontal, Camera, RotateCcw } from 'lucide-react';

export const Header = ({
  activeTab,
  setActiveTab,
  historyCount,
  sidebarOpen,
  setSidebarOpen,
  onReset,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Streamlit Badge */}
          <div className="flex items-center space-x-3">
            <button
              id="toggle-sidebar-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Toggle Streamlit Sidebar"
            >
              <SlidersHorizontal className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-2 cursor-pointer" onClick={onReset}>
              <div className="p-2 bg-gradient-to-tr from-rose-500 via-red-500 to-amber-500 rounded-xl shadow-md">
                <Utensils className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                    FoodVision AI
                  </span>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Streamlit Edition
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium">
                  20+ Foods • Freshness & Macros • Indian & Global Cuisine
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              id="tab-scan-btn"
              onClick={() => setActiveTab('scan')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'scan'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-900/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span className="hidden sm:inline">AI Scanner</span>
            </button>

            <button
              id="tab-samples-btn"
              onClick={() => setActiveTab('samples')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'samples'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-900/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Sample Gallery</span>
            </button>

            <button
              id="tab-history-btn"
              onClick={() => setActiveTab('history')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all relative ${
                activeTab === 'history'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-900/20'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">Scan History</span>
              {historyCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-amber-500 text-slate-950">
                  {historyCount}
                </span>
              )}
            </button>

            <button
              id="reset-scan-btn"
              onClick={onReset}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-1"
              title="Reset current scan"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

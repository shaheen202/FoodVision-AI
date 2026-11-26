import React, { useState } from 'react';
import { History, Search, Download, Trash2, Calendar, Flame, ShieldCheck, AlertTriangle, ChevronRight, X } from 'lucide-react';
import { exportHistoryCSV, deleteScanFromHistory, clearAllHistory } from '../utils/storage';

export const HistorySection  = ({
  history,
  setHistory,
  onSelectScan,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedScanModal, setSelectedScanModal] = useState(null);

  const handleDelete = (id, e) => {
    e.stopPropagation();
    if (confirm('Delete this scan from history?')) {
      const updated = deleteScanFromHistory(id);
      setHistory(updated);
      if (selectedScanModal?.id === id) setSelectedScanModal(null);
    }
  };

  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all scan history? This cannot be undone.')) {
      clearAllHistory();
      setHistory([]);
      setSelectedScanModal(null);
    }
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.foodName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    if (categoryFilter === 'All') return matchesSearch;
    if (categoryFilter === 'Indian') return matchesSearch && item.category.toLowerCase().includes('indian');
    if (categoryFilter === 'Desserts') return matchesSearch && (item.category.toLowerCase().includes('dessert') || item.category.toLowerCase().includes('sweet'));
    if (categoryFilter === 'Fresh') return matchesSearch && item.freshness.status === 'Fresh';
    if (categoryFilter === 'Warning/Spoiled') return matchesSearch && item.freshness.status !== 'Fresh';
    return matchesSearch;
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <History className="w-5 h-5 text-rose-500" />
            <h2 className="text-xl font-bold text-white">Scan History Archive</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            All stored scans with full freshness & nutrition data.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <button
              id="export-csv-btn"
              onClick={() => exportHistoryCSV(history)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-200 rounded-xl flex items-center space-x-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export CSV</span>
            </button>

            <button
              id="clear-history-btn"
              onClick={handleClearAll}
              className="px-3 py-1.5 bg-rose-950/40 border border-rose-800/80 hover:bg-rose-900/60 text-xs font-semibold text-rose-300 rounded-xl flex items-center space-x-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </div>

      {/* Streamlit Input Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search Input */}
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="st.text_input('Search history by food name or cuisine...')"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
        </div>

        {/* Filter Selectbox */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl p-2 focus:outline-none focus:border-rose-500"
        >
          <option value="All">All Scans ({history.length})</option>
          <option value="Indian">Indian Dishes</option>
          <option value="Desserts">Desserts & Sweets</option>
          <option value="Fresh">Fresh Certified Only</option>
          <option value="Warning/Spoiled">Warning / Spoiled Only</option>
        </select>
      </div>

      {/* History Grid */}
      {filteredHistory.length === 0 ? (
        <div className="text-center py-12 bg-slate-950/50 rounded-2xl border border-slate-800/80 p-6 space-y-3">
          <History className="w-10 h-10 mx-auto text-slate-600" />
          <p className="text-sm text-slate-300 font-semibold">No scans found</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {history.length === 0
              ? 'Scan a food image or choose a preset sample to save your first entry!'
              : 'Try adjusting your search query or filter settings.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredHistory.map((scan) => {
            const isFresh = scan.freshness.status === 'Fresh';
            return (
              <div
                key={scan.id}
                onClick={() => onSelectScan(scan)}
                className="group bg-slate-950 rounded-xl border border-slate-800 hover:border-rose-500/80 p-3 flex space-x-3 cursor-pointer transition-all hover:scale-[1.01] shadow-md relative"
              >
                <img
                  src={scan.imageUrl}
                  alt={scan.foodName}
                  className="w-20 h-20 object-cover rounded-lg shrink-0 border border-slate-800 group-hover:scale-105 transition-transform"
                />

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                          isFresh
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {scan.freshness.status}
                      </span>
                      <button
                        onClick={(e) => handleDelete(scan.id, e)}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded transition-colors"
                        title="Delete scan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-white truncate mt-1">
                      {scan.foodName}
                    </h4>
                    <p className="text-[10px] text-slate-400 truncate">
                      {scan.category}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                    <span className="flex items-center space-x-1">
                      <Flame className="w-3 h-3 text-amber-400" />
                      <span>{scan.nutritionPerServing.calories} kcal</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      <span>{new Date(scan.timestamp).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

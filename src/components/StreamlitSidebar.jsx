import React from 'react';
import { Sliders, ShieldCheck, PieChart, Sparkles, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export const StreamlitSidebar  = ({
  isOpen,
  onClose,
  confidenceThreshold,
  setConfidenceThreshold,
  dietPreference,
  setDietPreference,
  history,
  onSelectSample,
}) => {
  const totalScans = history.length;
  const freshCount = history.filter((h) => h.freshness.status === 'Fresh').length;
  const consumeSoonCount = history.filter((h) => h.freshness.status === 'Consume Soon').length;
  const spoiledCount = history.filter((h) => h.freshness.status === 'Spoiled').length;

  const avgCalories = totalScans > 0
    ? Math.round(history.reduce((acc, curr) => acc + curr.nutritionPerServing.calories, 0) / totalScans)
    : 0;

  return (
    <aside
      className={`fixed top-16 left-0 bottom-0 w-80 bg-slate-900 border-r border-slate-800 text-slate-200 z-20 transition-transform duration-300 ease-in-out overflow-y-auto ${
        isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      <div className="p-5 space-y-6">
        {/* Header inside sidebar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-rose-400" />
            <h3 className="font-semibold text-sm text-white uppercase tracking-wider">st.sidebar Control Panel</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Streamlit Slider Control */}
        <div className="space-y-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 flex justify-between items-center">
            <span>st.slider("Min Confidence")</span>
            <span className="text-rose-400 font-mono font-bold">{confidenceThreshold}%</span>
          </label>
          <input
            type="range"
            min="50"
            max="95"
            step="5"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
          <p className="text-[11px] text-slate-400">
            Filters out detections with confidence lower than {confidenceThreshold}%.
          </p>
        </div>

        {/* Streamlit Selectbox Control */}
        <div className="space-y-2 bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-300 flex items-center space-x-1">
            <PieChart className="w-3.5 h-3.5 text-amber-400" />
            <span>st.selectbox("Diet Focus Filter")</span>
          </label>
          <select
            value={dietPreference}
            onChange={(e) => setDietPreference(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2 focus:ring-1 focus:ring-rose-500 focus:outline-none"
          >
            <option value="All">All Cuisines & Diets</option>
            <option value="Indian">Indian Cuisine Priority</option>
            <option value="Desserts">Desserts & Sweets</option>
            <option value="High Protein">High Protein Target (&gt;20g)</option>
            <option value="Low Carb">Low Carb / Keto Target</option>
            <option value="Fresh Only">Fresh Certified Only</option>
          </select>
        </div>

        {/* Scan Analytics Widget */}
        <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>st.metrics Overview</span>
          </h4>

          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block">Total Scans</span>
              <span className="text-lg font-extrabold text-white font-mono">{totalScans}</span>
            </div>
            <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block">Avg Calories</span>
              <span className="text-lg font-extrabold text-amber-400 font-mono">{avgCalories} kcal</span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs pt-1 border-t border-slate-800/80">
            <div className="flex justify-between items-center text-slate-300">
              <span className="flex items-center space-x-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Fresh Passed</span>
              </span>
              <span className="font-mono font-bold text-emerald-400">{freshCount}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span className="flex items-center space-x-1.5">
                <Info className="w-3.5 h-3.5 text-amber-400" />
                <span>Consume Soon</span>
              </span>
              <span className="font-mono font-bold text-amber-400">{consumeSoonCount}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span className="flex items-center space-x-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                <span>Spoiled Warnings</span>
              </span>
              <span className="font-mono font-bold text-rose-400">{spoiledCount}</span>
            </div>
          </div>
        </div>

        {/* AI Capabilities & Supported Foods info box */}
        <div className="bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80 text-xs text-slate-400 space-y-2">
          <div className="flex items-center space-x-1.5 text-slate-200 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span>20+ AI Food Categories</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Covers Paneer, Biryani, Dosa, Samosa, Gulab Jamun, Rasgulla, Curries, Salads, Baked Desserts, Fruits, Seafood, Street Food, and Fresh vs Decay indicators.
          </p>
        </div>

        {/* Footer info */}
        <div className="text-[10px] text-slate-500 text-center pt-2 border-t border-slate-800">
          Powered by Gemini 3.6 Flash Multimodal Vision API
        </div>
      </div>
    </aside>
  );
};

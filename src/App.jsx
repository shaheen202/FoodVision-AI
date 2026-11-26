import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { StreamlitSidebar } from './components/StreamlitSidebar';
import { ImageInputSection } from './components/ImageInputSection';
import { FreshnessBadge } from './components/FreshnessBadge';
import { NutritionCard } from './components/NutritionCard';
import { HealthEngineCard } from './components/HealthEngineCard';
import { RecipeCard } from './components/RecipeCard';
import { HistorySection } from './components/HistorySection';
import { SAMPLE_FOODS } from './data/sampleFoods';
import { getStoredHistory, saveScanToHistory } from './utils/storage';
import { Sparkles, Utensils, AlertTriangle, RefreshCw, CheckCircle, ArrowRight, ShieldCheck, Flame, HeartPulse, ChefHat } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('scan');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confidenceThreshold, setConfidenceThreshold] = useState(70);
  const [dietPreference, setDietPreference] = useState('All');

  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [scanResult, setScanResult] = useState(null);

  const [history, setHistory] = useState([]);
  const [activeResultTab, setActiveResultTab] = useState('overview');

  // Load scan history on mount
  useEffect(() => {
    const saved = getStoredHistory();
    setHistory(saved);
  }, []);

  const handleAnalyzeImage = async (imageSrc) => {
    setIsLoading(true);
    setErrorMessage(null);
    setScanResult(null);

    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || errData.details || 'Failed to analyze food image.');
      }

      const data = await response.json();

      const newScan = {
        id: `scan-${Date.now()}`,
        timestamp: Date.now(),
        imageUrl: imageSrc,
        ...data,
      };

      setScanResult(newScan);
      const updatedHistory = saveScanToHistory(newScan);
      setHistory(updatedHistory);
      setActiveResultTab('overview');

      // Smooth scroll down to results section
      setTimeout(() => {
        const resultsEl = document.getElementById('results-section');
        if (resultsEl) {
          resultsEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } catch (err) {
      console.error('Error analyzing image:', err);
      setErrorMessage(
        err.message || 'An unexpected error occurred during AI analysis. Please try again with a clearer food image.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    setScanResult(null);
    setErrorMessage(null);
    setActiveTab('scan');
  };

  const handleSelectSample = (imageUrl) => {
    setSelectedImage(imageUrl);
    setActiveTab('scan');
    handleAnalyzeImage(imageUrl);
  };

  const handleSelectHistoryScan = (scan) => {
    setSelectedImage(scan.imageUrl);
    setScanResult(scan);
    setActiveTab('scan');
    setTimeout(() => {
      const resultsEl = document.getElementById('results-section');
      if (resultsEl) {
        resultsEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-rose-500 selection:text-white flex flex-col">
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        historyCount={history.length}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onReset={handleReset}
      />

      {/* Streamlit Collapsible Sidebar */}
      <StreamlitSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        confidenceThreshold={confidenceThreshold}
        setConfidenceThreshold={setConfidenceThreshold}
        dietPreference={dietPreference}
        setDietPreference={setDietPreference}
        history={history}
        onSelectSample={handleSelectSample}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Streamlit Page Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-500/10 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 uppercase tracking-wider flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>st.title("FoodVision AI")</span>
              </span>
              <span className="text-xs text-slate-400 font-mono">v2.4 Multimodal</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Instant AI Food Identification, Freshness & Macro Intelligence
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed">
              Upload or capture any dish — from authentic Indian curries and desserts to fresh produce and snacks. Detect freshness status, calories & macros, health guidance, and step-by-step recipes in seconds.
            </p>

            {/* Streamlit KPI Metric Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Food Database</span>
                <span className="text-sm font-extrabold text-white">20+ Categories</span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Freshness Check</span>
                <span className="text-sm font-extrabold text-emerald-400 flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Fresh / Spoiled</span>
                </span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Macronutrients</span>
                <span className="text-sm font-extrabold text-amber-400 flex items-center space-x-1">
                  <Flame className="w-3.5 h-3.5" />
                  <span>Cals + P/C/F</span>
                </span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Recipe Engine</span>
                <span className="text-sm font-extrabold text-rose-300 flex items-center space-x-1">
                  <ChefHat className="w-3.5 h-3.5" />
                  <span>Step-by-Step</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tab 1: Scanner */}
        {activeTab === 'scan' && (
          <div className="space-y-8">
            <ImageInputSection
              onAnalyze={handleAnalyzeImage}
              isLoading={isLoading}
              selectedImage={selectedImage}
              setSelectedImage={setSelectedImage}
            />

            {/* Error Message display */}
            {errorMessage && (
              <div className="bg-rose-950/60 border border-rose-800/80 text-rose-200 p-4 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm animate-fade-in">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-rose-300 block mb-1">Analysis Notice</span>
                  <p>{errorMessage}</p>
                </div>
              </div>
            )}

            {/* AI Results Section */}
            {scanResult && (
              <div id="results-section" className="space-y-6 pt-2">
                {/* Detected Food Banner */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {scanResult.category}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {scanResult.nutritionPerServing.servingSize}
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                      {scanResult.foodName}
                    </h2>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-xs text-slate-300">
                      <span className="font-semibold text-slate-400">Detected Items:</span>
                      {scanResult.detectedItems.map((item, idx) => (
                        <span key={idx} className="bg-slate-950 px-2 py-0.5 rounded text-[11px] border border-slate-800">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 self-start sm:self-auto">
                    <button
                      onClick={() => handleReset()}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white rounded-xl transition-colors flex items-center space-x-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Scan Another Food</span>
                    </button>
                  </div>
                </div>

                {/* Streamlit Tab Buttons for Result Sections */}
                <div className="flex items-center space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
                  <button
                    onClick={() => setActiveResultTab('overview')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                      activeResultTab === 'overview'
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Freshness & Overview</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('nutrition')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                      activeResultTab === 'nutrition'
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <Flame className="w-4 h-4 text-amber-400" />
                    <span>Nutrients & Macros</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('health')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                      activeResultTab === 'health'
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <HeartPulse className="w-4 h-4 text-rose-400" />
                    <span>Health Engine</span>
                  </button>

                  <button
                    onClick={() => setActiveResultTab('recipe')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
                      activeResultTab === 'recipe'
                        ? 'bg-rose-600 text-white shadow-md'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    <ChefHat className="w-4 h-4 text-amber-400" />
                    <span>Step Recipe</span>
                  </button>
                </div>

                {/* Rendered Active Result View */}
                {activeResultTab === 'overview' && (
                  <div className="space-y-6">
                    <FreshnessBadge freshness={scanResult.freshness} />
                    <NutritionCard
                      nutrition={scanResult.nutritionPerServing}
                      glycemicIndex={scanResult.glycemicIndex}
                    />
                  </div>
                )}

                {activeResultTab === 'nutrition' && (
                  <NutritionCard
                    nutrition={scanResult.nutritionPerServing}
                    glycemicIndex={scanResult.glycemicIndex}
                  />
                )}

                {activeResultTab === 'health' && (
                  <HealthEngineCard healthEngine={scanResult.healthEngine} />
                )}

                {activeResultTab === 'recipe' && (
                  <RecipeCard
                    recipe={scanResult.generatedRecipe}
                    foodName={scanResult.foodName}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Sample Gallery */}
        {activeTab === 'samples' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Preset Food Sample Gallery</span>
              </h2>
              <p className="text-xs text-slate-400">
                Click any preset dish to trigger immediate Gemini 3.6 Vision AI analysis (includes Indian dishes, desserts, fruits, and freshness decay tests).
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {SAMPLE_FOODS.map((sample) => (
                  <div
                    key={sample.id}
                    onClick={() => handleSelectSample(sample.imageUrl)}
                    className="group bg-slate-950 border border-slate-800 hover:border-rose-500 rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.02] shadow-lg flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={sample.imageUrl}
                        alt={sample.name}
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="p-4 space-y-1">
                        <span className="inline-block px-2 py-0.5 text-[10px] font-bold rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {sample.badge}
                        </span>
                        <h3 className="font-bold text-sm text-white">{sample.name}</h3>
                        <p className="text-xs text-slate-400">{sample.category}</p>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      <button className="w-full py-2 bg-slate-900 group-hover:bg-rose-600 text-xs font-bold text-slate-200 group-hover:text-white rounded-xl border border-slate-800 transition-colors flex items-center justify-center space-x-1.5">
                        <span>Analyze Sample</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: History Archive */}
        {activeTab === 'history' && (
          <HistorySection
            history={history}
            setHistory={setHistory}
            onSelectScan={handleSelectHistoryScan}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-500 space-y-1">
        <p>FoodVision AI • Powered by Gemini 3.6 Flash & Streamlit Architecture</p>
        <p className="text-[10px] text-slate-600">
          Supports Indian Food, Desserts, Fresh/Spoiled Detection, Macros & Step Recipes.
        </p>
      </footer>
    </div>
  );
}

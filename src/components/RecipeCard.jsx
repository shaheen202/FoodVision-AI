import React, { useState } from 'react';
import { ChefHat, Clock, Users, CheckSquare, Square, Copy, Check, Sparkles, RefreshCw, Flame } from 'lucide-react';

export const RecipeCard  = ({ recipe, foodName }) => {
  const [completedSteps, setCompletedSteps] = useState([]);
  const [copiedIngredients, setCopiedIngredients] = useState(false);

  // Variant generator state
  const [activeRecipe, setActiveRecipe] = useState(recipe);
  const [isGeneratingVariant, setIsGeneratingVariant] = useState(false);
  const [variantLabel, setVariantLabel] = useState('Standard Authentic');

  const toggleStep = (index) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleCopyIngredients = () => {
    const text = activeRecipe.ingredients.join('\n');
    navigator.clipboard.writeText(text);
    setCopiedIngredients(true);
    setTimeout(() => setCopiedIngredients(false), 2000);
  };

  const handleGenerateVariant = async (type) => {
    setIsGeneratingVariant(true);
    setVariantLabel(type);
    try {
      const res = await fetch('/api/recipe-variant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodName, variantType }),
      });
      if (!res.ok) throw new Error('Failed to generate variant');
      const data = await res.json();
      setActiveRecipe(data);
      setCompletedSteps([]);
    } catch (err) {
      console.error('Error generating variant:', err);
      alert('Could not generate custom variant. Reverting to authentic recipe.');
    } finally {
      setIsGeneratingVariant(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Recipe Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <ChefHat className="w-5 h-5 text-amber-400" />
            <h3 className="text-xl font-extrabold text-white">{activeRecipe.title}</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Generated recipe for {foodName} • {variantLabel}
          </p>
        </div>

        {/* Quick Recipe Info Chips */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-rose-400" />
            <span>{activeRecipe.prepTimeMinutes + activeRecipe.cookTimeMinutes} mins</span>
          </span>

          <span className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 flex items-center space-x-1">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>{activeRecipe.servings} Servings</span>
          </span>

          <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/30 rounded-xl text-xs font-bold text-amber-300 uppercase">
            {activeRecipe.difficulty}
          </span>
        </div>
      </div>

      {/* AI Custom Recipe Variant Pills */}
      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>st.radio("Generate Recipe Variant")</span>
        </span>
        <div className="flex flex-wrap gap-2">
          {['Authentic Classic', 'Air Fryer / Low Oil', 'High Protein Version', 'Low Carb / Keto'].map(
            (variant) => (
              <button
                key={variant}
                onClick={() =>
                  variant === 'Authentic Classic'
                    ? (setActiveRecipe(recipe), setVariantLabel('Authentic Classic'))
                    : handleGenerateVariant(variant)
                }
                disabled={isGeneratingVariant}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center space-x-1 ${
                  variantLabel === variant
                    ? 'bg-rose-600 text-white shadow-md'
                    : 'bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-800'
                }`}
              >
                {isGeneratingVariant && variantLabel === variant ? (
                  <RefreshCw className="w-3 h-3 animate-spin" />
                ) : (
                  <Flame className="w-3 h-3 text-amber-400" />
                )}
                <span>{variant}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Two Column Layout: Ingredients List vs Cooking Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Ingredients Column (2 cols) */}
        <div className="lg:col-span-2 bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Ingredients Needed
            </h4>
            <button
              onClick={handleCopyIngredients}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-900 rounded-lg border border-slate-800 transition-colors flex items-center space-x-1 text-[10px]"
            >
              {copiedIngredients ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy List</span>
                </>
              )}
            </button>
          </div>

          <ul className="space-y-2 text-xs text-slate-200">
            {activeRecipe.ingredients.map((item, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 pb-2 border-b border-slate-900">
                <span className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Cooking Steps Column (3 cols) */}
        <div className="lg:col-span-3 bg-slate-950/80 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Step-by-Step Instructions
            </h4>
            <span className="text-[11px] text-slate-400">
              {completedSteps.length} of {activeRecipe.steps.length} done
            </span>
          </div>

          <div className="space-y-3">
            {activeRecipe.steps.map((step, idx) => {
              const isChecked = completedSteps.includes(idx);
              return (
                <div
                  key={idx}
                  onClick={() => toggleStep(idx)}
                  className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-start space-x-3 ${
                    isChecked
                      ? 'bg-slate-900/40 border-slate-800 opacity-60 line-through text-slate-500'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-200'
                  }`}
                >
                  <button className="mt-0.5 text-rose-400 shrink-0">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                  <div className="leading-relaxed">
                    <span className="font-bold text-rose-300 mr-1.5">Step {idx + 1}:</span>
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

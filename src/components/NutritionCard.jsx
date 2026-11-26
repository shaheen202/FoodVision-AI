import React, { useState } from 'react';
import { Flame, Activity, PieChart, Scale, Zap } from 'lucide-react';

export const NutritionCard  = ({ nutrition, glycemicIndex }) => {
  const [portionMultiplier, setPortionMultiplier] = useState(1);

  const calories = Math.round(nutrition.calories * portionMultiplier);
  const protein = Math.round(nutrition.proteinGrams * portionMultiplier);
  const carbs = Math.round(nutrition.carbsGrams * portionMultiplier);
  const fat = Math.round(nutrition.fatGrams * portionMultiplier);
  const fiber = Math.round((nutrition.fiberGrams || 0) * portionMultiplier);
  const sugar = Math.round((nutrition.sugarGrams || 0) * portionMultiplier);
  const sodium = Math.round((nutrition.sodiumMg || 0) * portionMultiplier);

  // Calculate macro calories percentage
  const proteinCal = protein * 4;
  const carbsCal = carbs * 4;
  const fatCal = fat * 9;
  const totalMacroCal = proteinCal + carbsCal + fatCal || 1;

  const proteinPct = Math.round((proteinCal / totalMacroCal) * 100);
  const carbsPct = Math.round((carbsCal / totalMacroCal) * 100);
  const fatPct = Math.round((fatCal / totalMacroCal) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Header & Portion Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h3 className="text-lg font-bold text-white">Nutritional & Macro Breakdown</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Base serving: <span className="text-slate-200 font-semibold">{nutrition.servingSize}</span>
          </p>
        </div>

        {/* Serving Portion Adjuster */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          <span className="text-[11px] font-semibold text-slate-400 px-2 flex items-center space-x-1">
            <Scale className="w-3.5 h-3.5 text-rose-400" />
            <span>Portion:</span>
          </span>

          {[0.5, 1, 1.5, 2].map((mult) => (
            <button
              key={mult}
              onClick={() => setPortionMultiplier(mult)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                portionMultiplier === mult
                  ? 'bg-rose-600 text-white shadow'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {mult}x
            </button>
          ))}
        </div>
      </div>

      {/* Streamlit style Metric Columns grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Calories */}
        <div className="bg-gradient-to-b from-amber-950/30 to-slate-950 p-4 rounded-xl border border-amber-500/20 text-center relative overflow-hidden">
          <span className="text-[11px] uppercase font-bold text-amber-400 block tracking-wider">
            Calories
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white font-mono mt-1 block">
            {calories}
          </span>
          <span className="text-[10px] text-slate-400">kcal</span>
        </div>

        {/* Protein */}
        <div className="bg-gradient-to-b from-blue-950/30 to-slate-950 p-4 rounded-xl border border-blue-500/20 text-center relative overflow-hidden">
          <span className="text-[11px] uppercase font-bold text-blue-400 block tracking-wider">
            Protein
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white font-mono mt-1 block">
            {protein}g
          </span>
          <span className="text-[10px] text-blue-300/80 font-semibold">{proteinPct}% cals</span>
        </div>

        {/* Carbs */}
        <div className="bg-gradient-to-b from-emerald-950/30 to-slate-950 p-4 rounded-xl border border-emerald-500/20 text-center relative overflow-hidden">
          <span className="text-[11px] uppercase font-bold text-emerald-400 block tracking-wider">
            Carbs
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white font-mono mt-1 block">
            {carbs}g
          </span>
          <span className="text-[10px] text-emerald-300/80 font-semibold">{carbsPct}% cals</span>
        </div>

        {/* Fat */}
        <div className="bg-gradient-to-b from-rose-950/30 to-slate-950 p-4 rounded-xl border border-rose-500/20 text-center relative overflow-hidden">
          <span className="text-[11px] uppercase font-bold text-rose-400 block tracking-wider">
            Fat
          </span>
          <span className="text-2xl sm:text-3xl font-black text-white font-mono mt-1 block">
            {fat}g
          </span>
          <span className="text-[10px] text-rose-300/80 font-semibold">{fatPct}% cals</span>
        </div>
      </div>

      {/* Visual Macro Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs font-semibold">
          <span className="text-slate-300 flex items-center space-x-1.5">
            <PieChart className="w-3.5 h-3.5 text-amber-400" />
            <span>Macro Distribution Ratio</span>
          </span>
          <div className="flex items-center space-x-3 text-[11px]">
            <span className="text-blue-400">Protein {proteinPct}%</span>
            <span className="text-emerald-400">Carbs {carbsPct}%</span>
            <span className="text-rose-400">Fat {fatPct}%</span>
          </div>
        </div>

        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
          <div className="bg-blue-500 transition-all duration-300" style={{ width: `${proteinPct}%` }} />
          <div className="bg-emerald-500 transition-all duration-300" style={{ width: `${carbsPct}%` }} />
          <div className="bg-rose-500 transition-all duration-300" style={{ width: `${fatPct}%` }} />
        </div>
      </div>

      {/* Micronutrients & Glycemic Index row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
        {/* Extra Micronutrient Stats */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          <div>
            <span className="text-slate-400 text-[10px] block">Fiber</span>
            <span className="font-bold text-white font-mono">{fiber}g</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] block">Sugar</span>
            <span className="font-bold text-white font-mono">{sugar}g</span>
          </div>
          <div>
            <span className="text-slate-400 text-[10px] block">Sodium</span>
            <span className="font-bold text-white font-mono">{sodium}mg</span>
          </div>
        </div>

        {/* Glycemic Index Gauge */}
        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 flex items-center justify-between px-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Glycemic Index (GI)
            </span>
            <span className="text-sm font-extrabold text-white">
              {glycemicIndex} Impact
            </span>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              glycemicIndex === 'Low'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : glycemicIndex === 'Medium'
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
            }`}
          >
            {glycemicIndex} GI
          </span>
        </div>
      </div>
    </div>
  );
};

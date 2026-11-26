import React from 'react';
import { HeartPulse, ShieldAlert, Sparkles, Tag, CheckCircle2, Lightbulb } from 'lucide-react';

export const HealthEngineCard  = ({ healthEngine }) => {
  const { overallRating, dietaryTags, healthBenefits, cautionNotes, smartTweaks } = healthEngine;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Title & Overall Rating Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center space-x-2">
            <HeartPulse className="w-5 h-5 text-rose-500" />
            <h3 className="text-lg font-bold text-white">AI Health Recommendation Engine</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Personalized dietary feedback & recipe modifications
          </p>
        </div>

        <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-rose-500/30 text-rose-300 text-xs font-semibold self-start sm:self-auto">
          {overallRating}
        </div>
      </div>

      {/* Dietary Tags Row */}
      {dietaryTags && dietaryTags.length > 0 && (
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            <span>Dietary Profile & Allergens</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {dietaryTags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-200 border border-slate-800 text-xs font-semibold"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Two Column Grid: Benefits vs Cautions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Health Benefits */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-emerald-900/30 space-y-2.5">
          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center space-x-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Key Health Benefits</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {healthBenefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Caution Notes */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-rose-900/30 space-y-2.5">
          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center space-x-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Nutritional Cautions</span>
          </h4>
          <ul className="space-y-2 text-xs text-slate-300">
            {cautionNotes.map((caution, idx) => (
              <li key={idx} className="flex items-start space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                <span className="leading-relaxed">{caution}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Smart Recipe Tweaks / Modifications */}
      <div className="bg-gradient-to-r from-amber-950/30 via-slate-950 to-rose-950/20 p-4 rounded-xl border border-amber-500/20 space-y-3">
        <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center space-x-1.5">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>AI Smart Tweaks for Better Nutrition</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
          {smartTweaks.map((tweak, idx) => (
            <div
              key={idx}
              className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800 flex items-start space-x-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span className="leading-snug">{tweak}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

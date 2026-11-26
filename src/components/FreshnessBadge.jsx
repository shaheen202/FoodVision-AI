import React from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, CheckCircle2, Info, Clock } from 'lucide-react';

export const FreshnessBadge = ({ freshness }) => {
  const { status, confidence, signs, shelfLifeRecommendation } = freshness;

  const isFresh = status === 'Fresh';
  const isWarning = status === 'Consume Soon';
  const isSpoiled = status === 'Spoiled';

  return (
    <div
      className={`rounded-2xl p-5 border shadow-lg transition-all ${
        isFresh
          ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-100'
          : isWarning
          ? 'bg-amber-950/40 border-amber-800/80 text-amber-100'
          : 'bg-rose-950/40 border-rose-800/80 text-rose-100'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="flex items-center space-x-3">
          <div
            className={`p-3 rounded-2xl ${
              isFresh
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : isWarning
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}
          >
            {isFresh ? (
              <ShieldCheck className="w-7 h-7" />
            ) : isWarning ? (
              <AlertTriangle className="w-7 h-7" />
            ) : (
              <AlertOctagon className="w-7 h-7" />
            )}
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xl font-extrabold uppercase tracking-wide">
                {status} Food Quality
              </h3>
            </div>
            <p className="text-xs opacity-80 mt-0.5">
              AI Food Decay & Freshness Analysis
            </p>
          </div>
        </div>

        {/* Confidence Meter Badge */}
        <div className="bg-slate-900/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 self-start sm:self-auto min-w-[140px] text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            AI Confidence
          </span>
          <div className="flex items-center justify-end space-x-2 mt-0.5">
            <span className="text-xl font-black font-mono text-white">
              {confidence}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFresh
                  ? 'bg-emerald-400'
                  : isWarning
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(10, confidence))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Visual Indicators list */}
      <div className="mt-4 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider opacity-90 flex items-center space-x-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Visual Quality Indicators Identified</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {signs.map((sign, idx) => (
            <div
              key={idx}
              className="flex items-start space-x-2 bg-slate-950/50 p-2.5 rounded-xl border border-white/5 text-xs"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
              <span className="text-slate-200 leading-snug">{sign}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Shelf Life & Storage recommendation */}
      <div className="mt-4 p-3 rounded-xl bg-slate-950/70 border border-white/10 flex items-start space-x-3 text-xs">
        <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-amber-300 block mb-0.5">
            Storage & Consumption Advice:
          </span>
          <p className="text-slate-300 leading-relaxed">
            {shelfLifeRecommendation}
          </p>
        </div>
      </div>
    </div>
  );
};

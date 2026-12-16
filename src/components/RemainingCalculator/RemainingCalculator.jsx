import React from 'react';
import { Target, Flame, Beef, Wheat, Droplet, Apple, ShieldCheck } from 'lucide-react';
import SmartFoodRecommender from './SmartFoodRecommender';

export default function RemainingCalculator({
  remaining,
  targets,
  consumed,
  onAddFoodQuick
}) {
  const isAllComplete = 
    remaining.calories === 0 && 
    remaining.protein === 0 && 
    remaining.carbs === 0 && 
    remaining.fat === 0 &&
    (remaining.fiber || 0) === 0;

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 p-5 space-y-5 shadow-lg">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">Remaining Nutrition</h3>
            <p className="text-xs text-slate-400">Exact nutrients needed to complete today's targets</p>
          </div>
        </div>

        {isAllComplete && (
          <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Complete
          </span>
        )}
      </div>

      {/* Grid of Remaining Values (5 items: Cal, Protein, Carbs, Fat, Fiber) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono">
        
        {/* Calories Remaining */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-amber-500/20 hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between text-xs text-amber-400 font-medium mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" />
              Calories
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {remaining.calories.toLocaleString()}
            <span className="text-xs font-normal text-slate-400 ml-1 font-sans">kcal</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {consumed.calories} of {targets.calories}
          </div>
        </div>

        {/* Protein Remaining */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-rose-500/20 hover:border-rose-500/40 transition">
          <div className="flex items-center justify-between text-xs text-rose-400 font-medium mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Beef className="w-3.5 h-3.5" />
              Protein
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {remaining.protein}
            <span className="text-xs font-normal text-slate-400 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {consumed.protein} of {targets.protein}g
          </div>
        </div>

        {/* Carbs Remaining */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-sky-500/20 hover:border-sky-500/40 transition">
          <div className="flex items-center justify-between text-xs text-sky-400 font-medium mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Wheat className="w-3.5 h-3.5" />
              Carbs
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {remaining.carbs}
            <span className="text-xs font-normal text-slate-400 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {consumed.carbs} of {targets.carbs}g
          </div>
        </div>

        {/* Fat Remaining */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-yellow-500/20 hover:border-yellow-500/40 transition">
          <div className="flex items-center justify-between text-xs text-yellow-400 font-medium mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Droplet className="w-3.5 h-3.5" />
              Fat
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {remaining.fat}
            <span className="text-xs font-normal text-slate-400 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {consumed.fat} of {targets.fat}g
          </div>
        </div>

        {/* Fiber Remaining */}
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-emerald-500/20 hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-xs text-emerald-400 font-medium mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Apple className="w-3.5 h-3.5" />
              Fiber
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {remaining.fiber || 0}
            <span className="text-xs font-normal text-slate-400 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 font-sans">
            {consumed.fiber || 0} of {targets.fiber || 30}g
          </div>
        </div>

      </div>

      {/* Smart Food Suggestions (Answering UX Question 3: Which foods do I need to eat?) */}
      <div className="pt-2 border-t border-slate-800/80">
        <SmartFoodRecommender 
          remaining={remaining} 
          onAddFoodQuick={onAddFoodQuick}
        />
      </div>

    </div>
  );
}

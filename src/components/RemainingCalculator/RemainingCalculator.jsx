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
    <div className="rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 p-5 space-y-5 shadow-panel transition-colors">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#123C32] text-[#C6FF4D] dark:bg-[#F5F7F2] dark:text-[#123C32]">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#123C32] dark:text-[#F5F7F2]">Remaining Nutrition</h3>
            <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Exact nutrients needed to complete today's targets</p>
          </div>
        </div>

        {isAllComplete && (
          <span className="flex items-center gap-1 text-xs font-bold text-[#123C32] bg-[#C6FF4D] border border-[#123C32]/20 dark:border-transparent px-2.5 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" />
            Complete
          </span>
        )}
      </div>

      {/* Grid of Remaining Values (5 items: Cal, Protein, Carbs, Fat, Fiber) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 font-mono">
        
        {/* Calories Remaining */}
        <div className={`p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 transition ${remaining.calories === 0 ? 'border-[#C6FF4D]' : 'border-[#123C32] dark:border-[#F5F7F2] hover:border-[#C6FF4D]'}`}>
          <div className="flex items-center justify-between text-xs text-[#F5F7F2]/75 dark:text-[#123C32]/75 font-semibold mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
              Calories
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remaining.calories.toLocaleString()}
            <span className="text-xs font-normal text-[#F5F7F2]/70 dark:text-[#123C32]/70 ml-1 font-sans">kcal</span>
          </div>
          <div className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 font-sans">
            {consumed.calories} of {targets.calories}
          </div>
        </div>

        {/* Protein Remaining */}
        <div className={`p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 transition ${remaining.protein === 0 ? 'border-[#C6FF4D]' : 'border-[#123C32] dark:border-[#F5F7F2] hover:border-[#C6FF4D]'}`}>
          <div className="flex items-center justify-between text-xs text-[#F5F7F2]/75 dark:text-[#123C32]/75 font-semibold mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Beef className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
              Protein
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remaining.protein}
            <span className="text-xs font-normal text-[#F5F7F2]/70 dark:text-[#123C32]/70 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 font-sans">
            {consumed.protein} of {targets.protein}g
          </div>
        </div>

        {/* Carbs Remaining */}
        <div className={`p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 transition ${remaining.carbs === 0 ? 'border-[#C6FF4D]' : 'border-[#123C32] dark:border-[#F5F7F2] hover:border-[#C6FF4D]'}`}>
          <div className="flex items-center justify-between text-xs text-[#F5F7F2]/75 dark:text-[#123C32]/75 font-semibold mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Wheat className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
              Carbs
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remaining.carbs}
            <span className="text-xs font-normal text-[#F5F7F2]/70 dark:text-[#123C32]/70 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 font-sans">
            {consumed.carbs} of {targets.carbs}g
          </div>
        </div>

        {/* Fat Remaining */}
        <div className={`p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 transition ${remaining.fat === 0 ? 'border-[#C6FF4D]' : 'border-[#123C32] dark:border-[#F5F7F2] hover:border-[#C6FF4D]'}`}>
          <div className="flex items-center justify-between text-xs text-[#F5F7F2]/75 dark:text-[#123C32]/75 font-semibold mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Droplet className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
              Fat
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remaining.fat}
            <span className="text-xs font-normal text-[#F5F7F2]/70 dark:text-[#123C32]/70 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 font-sans">
            {consumed.fat} of {targets.fat}g
          </div>
        </div>

        {/* Fiber Remaining */}
        <div className={`p-3.5 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 transition ${(remaining.fiber || 0) === 0 ? 'border-[#C6FF4D]' : 'border-[#123C32] dark:border-[#F5F7F2] hover:border-[#C6FF4D]'}`}>
          <div className="flex items-center justify-between text-xs text-[#F5F7F2]/75 dark:text-[#123C32]/75 font-semibold mb-1 font-sans">
            <span className="flex items-center gap-1">
              <Apple className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
              Fiber
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black">
            {remaining.fiber || 0}
            <span className="text-xs font-normal text-[#F5F7F2]/70 dark:text-[#123C32]/70 ml-1 font-sans">g</span>
          </div>
          <div className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 font-sans">
            {consumed.fiber || 0} of {targets.fiber || 30}g
          </div>
        </div>

      </div>

      {/* Smart Food Suggestions (Answering UX Question 3: Which foods do I need to eat?) */}
      <div className="pt-2 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <SmartFoodRecommender 
          remaining={remaining} 
          onAddFoodQuick={onAddFoodQuick}
        />
      </div>

    </div>
  );
}

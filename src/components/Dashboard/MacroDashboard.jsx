import React from 'react';
import { Flame, Beef, Wheat, Droplet, Sparkles, Calendar, Apple } from 'lucide-react';
import MacroProgressCard from './MacroProgressCard';
import { formatDisplayDate } from '../../utils/dateUtils';

export default function MacroDashboard({
  currentDate,
  targets,
  consumed,
  remaining,
  excess,
  mealSections,
  onOpenGoals
}) {
  const caloriePercentage = targets.calories > 0 ? Math.round((consumed.calories / targets.calories) * 100) : 0;
  
  // Calculate completed food item count
  let totalItems = 0;
  let completedItems = 0;
  mealSections.forEach(section => {
    (section.items || []).forEach(item => {
      totalItems += 1;
      if (item.completed) completedItems += 1;
    });
  });

  return (
    <section className="mb-8 space-y-5">
      {/* Date & Overview Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-[#121c2e] border border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest">
            <Calendar className="w-3.5 h-3.5" />
            <span>Daily Nutrition Target Overview</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {formatDisplayDate(currentDate)}
          </h2>
          <p className="text-sm text-slate-400">
            Targeting <span className="text-white font-semibold">{targets.calories.toLocaleString()} kcal</span>, <span className="text-rose-400 font-semibold">{targets.protein}g protein</span>, and <span className="text-emerald-400 font-semibold">{targets.fiber || 30}g fiber</span> for muscle synthesis & digestion.
          </p>
        </div>

        {/* Quick summary chips & Edit Goals Shortcut */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Planned Foods</span>
            <span className="text-white font-bold text-sm">{completedItems} / {totalItems} completed</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Calorie Pace</span>
            <span className={`font-bold text-sm ${
              caloriePercentage >= 100 ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {caloriePercentage}% Achieved
            </span>
          </div>
          {onOpenGoals && (
            <button
              onClick={onOpenGoals}
              className="px-3 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition flex items-center gap-1.5"
            >
              <span>Edit Goals</span>
            </button>
          )}
        </div>
      </div>

      {/* 5 Visual Progress Bars Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Calories */}
        <MacroProgressCard
          title="Calories"
          icon={Flame}
          consumed={consumed.calories}
          target={targets.calories}
          unit="kcal"
          colorScheme="amber"
          isCalorie={true}
        />

        {/* Protein */}
        <MacroProgressCard
          title="Protein"
          icon={Beef}
          consumed={consumed.protein}
          target={targets.protein}
          unit="g"
          colorScheme="rose"
        />

        {/* Carbohydrates */}
        <MacroProgressCard
          title="Carbohydrates"
          icon={Wheat}
          consumed={consumed.carbs}
          target={targets.carbs}
          unit="g"
          colorScheme="sky"
        />

        {/* Fat */}
        <MacroProgressCard
          title="Fats"
          icon={Droplet}
          consumed={consumed.fat}
          target={targets.fat}
          unit="g"
          colorScheme="yellow"
        />

        {/* Fiber */}
        <MacroProgressCard
          title="Dietary Fiber"
          icon={Apple}
          consumed={consumed.fiber || 0}
          target={targets.fiber || 30}
          unit="g"
          colorScheme="emerald"
        />
      </div>
    </section>
  );
}

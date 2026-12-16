import React, { useState } from 'react';
import { Utensils, RotateCcw, Plus, CheckCheck, ListFilter } from 'lucide-react';
import MealSectionCard from './MealSectionCard';

export default function DailyDietChecklist({
  mealSections,
  onToggleComplete,
  onEditItem,
  onDeleteItem,
  onOpenAddFoodForSection,
  onToggleAllInSection,
  onResetDayPlan,
  onUpdateQuantity
}) {
  const [filter, setFilter] = useState('all'); // 'all', 'pending', 'completed'
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Compute total counts
  let totalItems = 0;
  let completedItems = 0;
  mealSections.forEach(s => {
    (s.items || []).forEach(it => {
      totalItems += 1;
      if (it.completed) completedItems += 1;
    });
  });

  // Filter items in sections according to filter tab if applied
  const displayedSections = mealSections.map(sec => {
    let filteredItems = sec.items || [];
    if (filter === 'pending') {
      filteredItems = filteredItems.filter(i => !i.completed);
    } else if (filter === 'completed') {
      filteredItems = filteredItems.filter(i => i.completed);
    }
    return {
      ...sec,
      items: filteredItems
    };
  });

  return (
    <section className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Utensils className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">Daily Diet Checklist</h2>
            <p className="text-xs text-slate-400">
              Check off foods as you eat to track real-time macros ({completedItems} of {totalItems} completed)
            </p>
          </div>
        </div>

        {/* Top Controls: Filter Pills & Reset Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Filter tabs */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-medium">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg transition ${
                filter === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              All ({totalItems})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-2.5 py-1 rounded-lg transition ${
                filter === 'pending' ? 'bg-slate-800 text-amber-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Remaining ({totalItems - completedItems})
            </button>
            <button
              onClick={() => setFilter('completed')}
              className={`px-2.5 py-1 rounded-lg transition ${
                filter === 'completed' ? 'bg-slate-800 text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              Completed ({completedItems})
            </button>
          </div>

          {/* Reset Day Plan button */}
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
            title="Reset this day's food checklist to default suggested plan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Day</span>
          </button>
        </div>
      </div>

      {/* Confirmation Dialog for Reset */}
      {isResetConfirmOpen && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-amber-200">
            <strong>Reset today's checklist?</strong> This will restore the default 5 meal sections and suggested items for this date.
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                onResetDayPlan();
                setIsResetConfirmOpen(false);
              }}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg transition"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setIsResetConfirmOpen(false)}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* List of 5 Meal Sections */}
      <div className="space-y-4">
        {displayedSections.map((section) => (
          <MealSectionCard
            key={section.id}
            section={section}
            onToggleComplete={onToggleComplete}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem}
            onOpenAddFoodForSection={onOpenAddFoodForSection}
            onToggleAllInSection={onToggleAllInSection}
            onUpdateQuantity={onUpdateQuantity}
          />
        ))}
      </div>
    </section>
  );
}

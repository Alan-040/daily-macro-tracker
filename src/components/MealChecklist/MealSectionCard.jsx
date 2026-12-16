import React, { useState } from 'react';
import { 
  Plus, 
  CheckCheck, 
  ChevronDown, 
  ChevronUp, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';
import FoodItemRow from './FoodItemRow';

export default function MealSectionCard({
  section,
  onToggleComplete,
  onEditItem,
  onDeleteItem,
  onOpenAddFoodForSection,
  onToggleAllInSection,
  onUpdateQuantity
}) {
  const [isExpanded, setIsExpanded] = useState(true);

  const items = section.items || [];
  const completedItems = items.filter(i => i.completed);
  const isAllCompleted = items.length > 0 && completedItems.length === items.length;

  // Calculate meal section subtotals
  const mealCalories = items.reduce((acc, i) => acc + (i.completed ? (Number(i.calories) || 0) : 0), 0);
  const mealPlannedCalories = items.reduce((acc, i) => acc + (Number(i.calories) || 0), 0);
  
  const mealProtein = Math.round(items.reduce((acc, i) => acc + (i.completed ? (Number(i.protein) || 0) : 0), 0) * 10) / 10;
  const mealPlannedProtein = Math.round(items.reduce((acc, i) => acc + (Number(i.protein) || 0), 0) * 10) / 10;

  const mealFiber = Math.round(items.reduce((acc, i) => acc + (i.completed ? (Number(i.fiber) || 0) : 0), 0) * 10) / 10;

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 overflow-hidden shadow-lg transition-all hover:border-slate-700/80">
      
      {/* Header */}
      <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/40">
        
        {/* Title & Time */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base sm:text-lg text-white">{section.title}</h3>
              {isAllCompleted && (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  <CheckCircle2 className="w-3 h-3" />
                  All Done
                </span>
              )}
            </div>
            {section.time && (
              <div className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                <Clock className="w-3 h-3 text-slate-500" />
                <span>{section.time}</span>
              </div>
            )}
          </div>
        </div>

        {/* Subtotal metrics & Actions */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Quick macro subtotals for this meal */}
          <div className="text-right hidden xs:block">
            <div className="text-xs font-semibold text-white">
              <span className="text-emerald-400 font-bold">{mealCalories}</span> / {mealPlannedCalories} kcal
            </div>
            <div className="text-[11px] font-mono text-slate-400">
              <span className="text-rose-400 font-bold">{mealProtein}g P</span> • <span className="text-emerald-400 font-bold">{mealFiber}g Fib</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => onToggleAllInSection(section.id, !isAllCompleted)}
                className={`p-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1 ${
                  isAllCompleted
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
                title={isAllCompleted ? 'Uncheck all in this meal' : 'Check all in this meal'}
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isAllCompleted ? 'Uncheck All' : 'Check All'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenAddFoodForSection(section.id)}
              className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 transition flex items-center gap-1"
              title={`Add food item to ${section.title}`}
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Add Food</span>
            </button>
          </div>
        </div>

      </div>

      {/* Food items list */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-2.5">
          {items.length === 0 ? (
            <div className="text-center py-6 px-4 border border-dashed border-slate-800 rounded-xl bg-slate-900/30">
              <p className="text-xs text-slate-400 mb-2">No foods logged for {section.title} yet.</p>
              <button
                type="button"
                onClick={() => onOpenAddFoodForSection(section.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add your first food
              </button>
            </div>
          ) : (
            items.map((item) => (
              <FoodItemRow
                key={item.id}
                item={item}
                sectionId={section.id}
                onToggleComplete={onToggleComplete}
                onEditItem={onEditItem}
                onDeleteItem={onDeleteItem}
                onUpdateQuantity={onUpdateQuantity}
              />
            ))
          )}
        </div>
      )}

    </div>
  );
}

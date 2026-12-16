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
    <div className="rounded-2xl bg-[#123C32]/[0.03] dark:bg-[#F5F7F2]/[0.05] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 overflow-hidden shadow-panel transition-all hover:border-[#123C32]/35 dark:hover:border-[#F5F7F2]/30">
      
      {/* Header */}
      <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 bg-[#123C32]/[0.06] dark:bg-[#123C32]/60">
        
        {/* Title & Time */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-[#123C32]/75 dark:text-[#F5F7F2]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] transition"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base sm:text-lg text-[#123C32] dark:text-[#F5F7F2]">{section.title}</h3>
              {isAllCompleted && (
                <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
                  <CheckCircle2 className="w-3 h-3" />
                  All Done
                </span>
              )}
            </div>
            {section.time && (
              <div className="flex items-center gap-1 text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70 mt-0.5">
                <Clock className="w-3 h-3 text-[#123C32] dark:text-[#C6FF4D]" />
                <span>{section.time}</span>
              </div>
            )}
          </div>
        </div>

        {/* Subtotal metrics & Actions */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Quick macro subtotals for this meal */}
          <div className="text-right hidden xs:block">
            <div className="text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2]">
              <span className="inline-block bg-[#C6FF4D] text-[#123C32] px-1 rounded font-bold dark:bg-transparent dark:text-[#C6FF4D] dark:p-0">{mealCalories}</span> / {mealPlannedCalories} kcal
            </div>
            <div className="text-[11px] font-mono text-[#123C32]/75 dark:text-[#F5F7F2]/75">
              <span className="text-[#123C32] dark:text-[#F5F7F2] font-bold">{mealProtein}g P</span> • <span className="text-[#123C32] dark:text-[#C6FF4D] font-bold">{mealFiber}g Fib</span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => onToggleAllInSection(section.id, !isAllCompleted)}
                className={`p-2 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                  isAllCompleted
                    ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                    : 'bg-[#F5F7F2] hover:bg-[#123C32]/10 text-[#123C32] border-[#123C32]/20 dark:bg-[#F5F7F2]/10 dark:hover:bg-[#F5F7F2]/20 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/20'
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
              className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold bg-[#123C32] hover:bg-[#C6FF4D] text-[#F5F7F2] hover:text-[#123C32] border border-[#123C32] dark:bg-[#F5F7F2] dark:hover:bg-[#C6FF4D] dark:text-[#123C32] dark:border-[#F5F7F2] transition flex items-center gap-1"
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
            <div className="text-center py-6 px-4 border border-dashed border-[#123C32]/25 dark:border-[#F5F7F2]/25 rounded-xl bg-[#F5F7F2] dark:bg-[#123C32]/60">
              <p className="text-xs text-[#123C32]/75 dark:text-[#F5F7F2]/75 mb-2">No foods logged for {section.title} yet.</p>
              <button
                type="button"
                onClick={() => onOpenAddFoodForSection(section.id)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#123C32] bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 border border-[#123C32]/20 dark:border-transparent px-3 py-1.5 rounded-lg transition"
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

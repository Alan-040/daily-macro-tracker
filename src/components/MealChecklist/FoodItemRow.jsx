import React from 'react';
import { Check, Edit2, Trash2, Plus, Minus } from 'lucide-react';

export default function FoodItemRow({
  item,
  sectionId,
  onToggleComplete,
  onEditItem,
  onDeleteItem,
  onUpdateQuantity
}) {
  const getStepDelta = () => {
    if (item.unit === 'pieces' || item.unit === 'scoops') return 1;
    if (item.unit === 'ml') return 25;
    if (item.unit === 'cups') return 0.5;
    if (item.unit === 'tbsp') return 1;
    return 10; // default for grams (g)
  };

  const handleStepQuantity = (direction) => {
    const delta = getStepDelta();
    const current = parseFloat(item.quantity) || 0;
    const next = direction === 'up' ? current + delta : Math.max(delta, current - delta);
    onUpdateQuantity(sectionId, item.id, next);
  };

  const handleDirectInputChange = (e) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val >= 0) {
      onUpdateQuantity(sectionId, item.id, val);
    }
  };

  // Preparation badge style
  const prepStyles = {
    raw: 'bg-[#123C32]/10 text-[#123C32] border-[#123C32]/20 dark:bg-[#F5F7F2]/15 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/25',
    cooked: 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/20 dark:bg-[#C6FF4D]/15 dark:text-[#C6FF4D] dark:border-[#C6FF4D]/35',
    prepared: 'bg-[#123C32]/10 text-[#123C32]/85 border-[#123C32]/20 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/85 dark:border-[#F5F7F2]/20'
  }[item.preparation || 'prepared'] || 'bg-[#123C32]/10 text-[#123C32]/80 border-[#123C32]/20 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/80 dark:border-[#F5F7F2]/20';

  return (
    <div
      className={`group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border gap-3 transition-all duration-200 ${
        item.completed
          ? 'bg-[#123C32] border-[#C6FF4D] text-[#F5F7F2] dark:bg-[#F5F7F2]/[0.09] dark:border-[#C6FF4D]/55'
          : 'bg-[#F5F7F2] hover:bg-[#123C32]/[0.04] border-[#123C32]/15 hover:border-[#123C32]/35 text-[#123C32] dark:bg-[#123C32] dark:hover:bg-[#F5F7F2]/[0.05] dark:border-[#F5F7F2]/15 dark:hover:border-[#F5F7F2]/30 dark:text-[#F5F7F2]'
      }`}
    >
      {/* Checkbox and Food Info */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        
        {/* Functional Checkbox */}
        <button
          type="button"
          onClick={() => onToggleComplete(sectionId, item.id)}
          className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all shrink-0 ${
            item.completed
              ? 'bg-[#C6FF4D] border-[#C6FF4D] text-[#123C32] shadow-glow-lime'
              : 'border-[#123C32]/35 hover:border-[#123C32] bg-[#F5F7F2] dark:border-[#F5F7F2]/40 dark:hover:border-[#C6FF4D] dark:bg-[#123C32] text-transparent'
          }`}
          title={item.completed ? 'Mark uncompleted (subtract macros)' : 'Mark completed (add macros)'}
        >
          <Check className="w-4 h-4 stroke-[3]" />
        </button>

        {/* Food Details & Badges */}
        <div className="min-w-0 flex-1 pr-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              onClick={() => onToggleComplete(sectionId, item.id)}
              className={`text-sm font-semibold cursor-pointer truncate transition ${
                item.completed
                  ? 'text-[#C6FF4D] line-through decoration-[#C6FF4D]/60'
                  : 'text-[#123C32] hover:text-[#123C32]/80 dark:text-[#F5F7F2] dark:hover:text-[#C6FF4D]'
              }`}
            >
              {item.name}
            </span>

            {/* Preparation State Badge */}
            {item.preparation && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                item.completed
                  ? 'bg-[#F5F7F2]/15 text-[#F5F7F2] border-[#F5F7F2]/25'
                  : prepStyles
              }`}>
                {item.preparation}
              </span>
            )}
          </div>

          {/* 5-Macro Breakdown Pills */}
          <div className={`flex items-center gap-2 mt-1.5 text-[11px] font-mono flex-wrap ${
            item.completed ? 'text-[#F5F7F2]/80' : 'text-[#123C32]/75 dark:text-[#F5F7F2]/70'
          }`}>
            <span className={`font-bold ${
              item.completed ? 'text-[#C6FF4D]' : 'text-[#123C32] dark:text-[#C6FF4D]'
            }`}>{item.calories} kcal</span>
            <span>•</span>
            <span><strong>{item.protein}g</strong> P</span>
            <span>•</span>
            <span><strong>{item.carbs}g</strong> C</span>
            <span>•</span>
            <span><strong>{item.fat}g</strong> F</span>
            <span>•</span>
            <span><strong className={item.completed ? 'text-[#C6FF4D]' : 'text-[#123C32] dark:text-[#C6FF4D]'}>{item.fiber || 0}g</strong> Fib</span>
          </div>
        </div>
      </div>

      {/* Controls: Inline Quantity Stepper + Edit/Delete Actions */}
      <div className={`flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 ${
        item.completed ? 'border-[#F5F7F2]/15' : 'border-[#123C32]/15 dark:border-[#F5F7F2]/15'
      }`}>
        
        {/* Quantity Stepper (+ / - and direct input) */}
        <div className="flex items-center bg-[#F5F7F2] border border-[#123C32]/25 rounded-xl p-0.5 shadow-inner">
          <button
            type="button"
            onClick={() => handleStepQuantity('down')}
            className="w-7 h-7 flex items-center justify-center text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition"
            title="Decrease portion quantity"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center px-1">
            <input
              type="number"
              min="0.1"
              step="any"
              value={item.quantity}
              onChange={handleDirectInputChange}
              className="w-12 text-center text-xs font-bold text-[#123C32] bg-transparent focus:outline-none focus:bg-[#C6FF4D]/35 rounded px-1 py-0.5 font-mono"
              title="Click to type custom quantity"
            />
            <span className="text-[11px] font-semibold text-[#123C32]/75 ml-0.5 pr-1 select-none">
              {item.unit}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleStepQuantity('up')}
            className="w-7 h-7 flex items-center justify-center text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition"
            title="Increase portion quantity"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Edit and Delete Buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEditItem(sectionId, item)}
            className={`p-1.5 rounded-lg transition ${
              item.completed
                ? 'text-[#F5F7F2]/80 hover:text-[#123C32] hover:bg-[#C6FF4D]'
                : 'text-[#123C32]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] dark:text-[#F5F7F2]/75 dark:hover:text-[#123C32] dark:hover:bg-[#C6FF4D]'
            }`}
            title="Edit food name, unit, and nutritional values"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteItem(sectionId, item.id)}
            className={`p-1.5 rounded-lg transition ${
              item.completed
                ? 'text-[#F5F7F2]/70 hover:text-[#123C32] hover:bg-[#F5F7F2]'
                : 'text-[#123C32]/65 hover:text-[#F5F7F2] hover:bg-[#123C32] dark:text-[#F5F7F2]/65 dark:hover:text-[#123C32] dark:hover:bg-[#F5F7F2]'
            }`}
            title="Delete food from meal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
}

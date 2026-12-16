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
    raw: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    cooked: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    prepared: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  }[item.preparation || 'prepared'] || 'bg-slate-800 text-slate-400 border-slate-700';

  return (
    <div
      className={`group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border gap-3 transition-all duration-200 ${
        item.completed
          ? 'bg-emerald-950/15 border-emerald-500/30 text-slate-200'
          : 'bg-[#0f1626]/80 hover:bg-[#131c30] border-slate-800/80 hover:border-slate-700 text-slate-200'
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
              ? 'bg-emerald-500 border-emerald-400 text-black shadow-glow-green'
              : 'border-slate-600 hover:border-emerald-400 bg-slate-900/80 text-transparent'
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
                  ? 'text-emerald-300 line-through decoration-emerald-500/50'
                  : 'text-white hover:text-emerald-400'
              }`}
            >
              {item.name}
            </span>

            {/* Preparation State Badge */}
            {item.preparation && (
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${prepStyles}`}>
                {item.preparation}
              </span>
            )}
          </div>

          {/* 5-Macro Breakdown Pills */}
          <div className="flex items-center gap-2 mt-1.5 text-[11px] font-mono text-slate-400 flex-wrap">
            <span className="text-amber-400/90 font-bold">{item.calories} kcal</span>
            <span>•</span>
            <span className="text-rose-400/90"><strong className="text-rose-300">{item.protein}g</strong> P</span>
            <span>•</span>
            <span className="text-sky-400/90"><strong className="text-sky-300">{item.carbs}g</strong> C</span>
            <span>•</span>
            <span className="text-yellow-400/90"><strong className="text-yellow-300">{item.fat}g</strong> F</span>
            <span>•</span>
            <span className="text-emerald-400/90"><strong className="text-emerald-300">{item.fiber || 0}g</strong> Fib</span>
          </div>
        </div>
      </div>

      {/* Controls: Inline Quantity Stepper + Edit/Delete Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
        
        {/* Quantity Stepper (+ / - and direct input) */}
        <div className="flex items-center bg-slate-900 border border-slate-700/80 rounded-xl p-0.5 shadow-inner">
          <button
            type="button"
            onClick={() => handleStepQuantity('down')}
            className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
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
              className="w-12 text-center text-xs font-bold text-white bg-transparent focus:outline-none focus:bg-slate-800 rounded px-1 py-0.5 font-mono"
              title="Click to type custom quantity"
            />
            <span className="text-[11px] font-medium text-slate-400 ml-0.5 pr-1 select-none">
              {item.unit}
            </span>
          </div>

          <button
            type="button"
            onClick={() => handleStepQuantity('up')}
            className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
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
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
            title="Edit food name, unit, and nutritional values"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDeleteItem(sectionId, item.id)}
            className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
            title="Delete food from meal"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
}

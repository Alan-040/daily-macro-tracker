import React, { useState, useEffect } from 'react';
import { X, Edit2, Save, RotateCcw, Sparkles, Scale, Info } from 'lucide-react';
import { INDIAN_FOOD_DATABASE, calculateNutrition } from '../../data/foodDatabase';

export default function EditFoodModal({
  isOpen,
  onClose,
  sectionId,
  item,
  onSaveItem
}) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(100);
  const [unit, setUnit] = useState('g');
  const [preparation, setPreparation] = useState('cooked');
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [fiber, setFiber] = useState(0);
  const [autoRecalc, setAutoRecalc] = useState(true);

  // Find matching database food if any
  const dbFood = item?.sourceId ? INDIAN_FOOD_DATABASE.find(f => f.id === item.sourceId) : null;

  useEffect(() => {
    if (item) {
      setName(item.name || '');
      setQuantity(item.quantity || 1);
      setUnit(item.unit || 'g');
      setPreparation(item.preparation || (dbFood?.preparation || 'prepared'));
      setCalories(item.calories || 0);
      setProtein(item.protein || 0);
      setCarbs(item.carbs || 0);
      setFat(item.fat || 0);
      setFiber(item.fiber || 0);
      setAutoRecalc(true);
    }
  }, [item, dbFood]);

  if (!isOpen || !item) return null;

  // Handle quantity change with proportional calculation
  const handleQuantityChange = (newQty) => {
    setQuantity(newQty);
    if (!autoRecalc) return;

    const qty = parseFloat(newQty) || 0;
    if (qty <= 0) {
      setCalories(0);
      setProtein(0);
      setCarbs(0);
      setFat(0);
      setFiber(0);
      return;
    }

    if (item.referenceServing && item.referenceServing.size > 0) {
      const factor = qty / item.referenceServing.size;
      setCalories(Math.round(item.referenceServing.calories * factor));
      setProtein(Math.round(item.referenceServing.protein * factor * 10) / 10);
      setCarbs(Math.round(item.referenceServing.carbs * factor * 10) / 10);
      setFat(Math.round(item.referenceServing.fat * factor * 10) / 10);
      setFiber(Math.round((item.referenceServing.fiber || 0) * factor * 10) / 10);
    } else if (dbFood) {
      const recomputed = calculateNutrition(dbFood, qty);
      setCalories(recomputed.calories);
      setProtein(recomputed.protein);
      setCarbs(recomputed.carbs);
      setFat(recomputed.fat);
      setFiber(recomputed.fiber || 0);
    } else if (item.quantity > 0) {
      const factor = qty / item.quantity;
      setCalories(Math.round(item.calories * factor));
      setProtein(Math.round(item.protein * factor * 10) / 10);
      setCarbs(Math.round(item.carbs * factor * 10) / 10);
      setFat(Math.round(item.fat * factor * 10) / 10);
      setFiber(Math.round((item.fiber || 0) * factor * 10) / 10);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const qty = Number(quantity) || 1;
    const cal = Number(calories) || 0;
    const p = Number(protein) || 0;
    const c = Number(carbs) || 0;
    const f = Number(fat) || 0;
    const fib = Number(fiber) || 0;

    // Build or update reference serving based on the newly saved values
    const newRefServing = {
      size: qty,
      unit,
      calories: cal,
      protein: p,
      carbs: c,
      fat: f,
      fiber: fib
    };

    const updated = {
      ...item,
      name: name.trim(),
      quantity: qty,
      unit,
      preparation,
      calories: cal,
      protein: p,
      carbs: c,
      fat: f,
      fiber: fib,
      referenceServing: newRefServing
    };

    onSaveItem(sectionId, updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Edit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white">Edit Food & Nutrition</h3>
              <p className="text-xs text-slate-400">Modify portion size, preparation, or manual macros</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          
          {/* Food Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              Food Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>

          {/* Portion Quantity & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Portion Quantity *
              </label>
              <input
                type="number"
                min="0.1"
                step="any"
                required
                value={quantity}
                onChange={(e) => handleQuantityChange(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Serving Unit
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="g">g (grams)</option>
                <option value="ml">ml (milliliters)</option>
                <option value="pieces">pieces</option>
                <option value="cups">cups</option>
                <option value="tbsp">tbsp</option>
                <option value="scoops">scoops</option>
              </select>
            </div>
          </div>

          {/* Preparation State Selection (Requirement 7) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Preparation State (Raw / Cooked / Prepared)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['raw', 'cooked', 'prepared'].map((pState) => (
                <button
                  key={pState}
                  type="button"
                  onClick={() => setPreparation(pState)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold capitalize border transition flex items-center justify-center gap-1.5 ${
                    preparation === pState
                      ? pState === 'raw'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                        : pState === 'cooked'
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500'
                        : 'bg-purple-500/20 text-purple-300 border-purple-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${
                    pState === 'raw' ? 'bg-amber-400' : pState === 'cooked' ? 'bg-sky-400' : 'bg-purple-400'
                  }`} />
                  {pState}
                </button>
              ))}
            </div>
          </div>

          {/* Proportional Scaling Checkbox & Info */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Scale nutrition proportionally when quantity changes</span>
            </div>
            <input
              type="checkbox"
              checked={autoRecalc}
              onChange={(e) => setAutoRecalc(e.target.checked)}
              className="w-4 h-4 rounded text-emerald-500 bg-slate-900 border-slate-700 focus:ring-emerald-500"
            />
          </div>

          {/* 5-Macro Input Fields (Requirement 2) */}
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Nutritional Values (Editable)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono">
              <div>
                <label className="block text-[11px] font-bold text-amber-400 mb-1">Calories</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">kcal</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-rose-400 mb-1">Protein</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-rose-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-sky-400 mb-1">Carbs</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-sky-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-yellow-400 mb-1">Fat</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-yellow-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-emerald-400 mb-1">Fiber</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={fiber}
                  onChange={(e) => setFiber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl transition shadow-glow-green flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              Save Changes
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

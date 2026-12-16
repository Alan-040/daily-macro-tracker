import React, { useState, useEffect } from 'react';
import { X, Edit2, Save, Scale } from 'lucide-react';

export default function EditBaseFoodModal({
  isOpen,
  onClose,
  food,
  onSaveBaseFood
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Custom Foods');
  const [preparation, setPreparation] = useState('prepared');
  const [servingSize, setServingSize] = useState(100);
  const [unit, setUnit] = useState('g');
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [fat, setFat] = useState(0);
  const [fiber, setFiber] = useState(0);
  const [servingDescription, setServingDescription] = useState('');

  useEffect(() => {
    if (food) {
      setName(food.name || '');
      setCategory(food.category || 'Custom Foods');
      setPreparation(food.preparation || 'prepared');
      setServingSize(food.servingSize || 100);
      setUnit(food.unit || 'g');
      setCalories(food.calories || 0);
      setProtein(food.protein || 0);
      setCarbs(food.carbs || 0);
      setFat(food.fat || 0);
      setFiber(food.fiber || 0);
      setServingDescription(food.servingDescription || '');
    }
  }, [food]);

  if (!isOpen || !food) return null;

  const handleSave = (e) => {
    e.preventDefault();
    const updated = {
      ...food,
      name: name.trim(),
      category,
      preparation,
      servingSize: Number(servingSize) || 100,
      defaultQty: Number(servingSize) || 100,
      unit,
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
      fiber: Number(fiber) || 0,
      servingDescription: servingDescription.trim() || `Per ${servingSize} ${unit}`
    };

    onSaveBaseFood(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123C32]/65 dark:bg-[#123C32]/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] border border-[#123C32]/25 dark:border-[#F5F7F2]/25 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 flex items-center justify-between bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.05]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
              <Edit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Edit Food in Library</h3>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Modify base nutritional profile per reference serving</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#123C32]/75 dark:text-[#F5F7F2]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#123C32]/85 dark:text-[#F5F7F2]/85 uppercase tracking-wider mb-1">
              Food Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#123C32] focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D] font-semibold"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">Serving Size *</label>
              <input
                type="number"
                min="0.1"
                step="any"
                required
                value={servingSize}
                onChange={(e) => setServingSize(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-semibold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
              >
                <option value="g">g (grams)</option>
                <option value="ml">ml (milliliters)</option>
                <option value="pieces">pieces</option>
                <option value="cups">cups</option>
                <option value="tbsp">tbsp</option>
                <option value="scoops">scoops</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">Preparation</label>
              <select
                value={preparation}
                onChange={(e) => setPreparation(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-semibold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
              >
                <option value="raw">Raw</option>
                <option value="cooked">Cooked</option>
                <option value="prepared">Prepared</option>
              </select>
            </div>
          </div>

          {/* 5-Macro Input Fields */}
          <div className="space-y-1">
            <span className="text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 uppercase tracking-wider block mb-1">
              Base Nutrition (per {servingSize} {unit})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono">
              <div>
                <label className="block text-[11px] font-bold text-[#123C32] dark:text-[#C6FF4D] mb-1">Calories</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-2.5 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">kcal</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#123C32] dark:text-[#F5F7F2] mb-1">Protein</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-2.5 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#123C32] dark:text-[#F5F7F2] mb-1">Carbs</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-2.5 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#123C32] dark:text-[#F5F7F2] mb-1">Fat</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-2.5 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#123C32] dark:text-[#C6FF4D] mb-1">Fiber</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={fiber}
                  onChange={(e) => setFiber(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-2.5 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">
              Serving Description Note
            </label>
            <input
              type="text"
              placeholder="e.g., 1 medium katori cooked (~150g)"
              value={servingDescription}
              onChange={(e) => setServingDescription(e.target.value)}
              className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3.5 py-2 text-xs text-[#123C32] placeholder-[#123C32]/50 focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-[#123C32]/10 hover:bg-[#123C32]/20 text-[#123C32] dark:bg-[#F5F7F2]/15 dark:hover:bg-[#F5F7F2]/25 dark:text-[#F5F7F2] font-semibold text-sm rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm rounded-xl transition shadow-glow-lime flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              Save in Database
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { X, Search, Plus, Utensils, Sparkles, Check, Database, PenTool } from 'lucide-react';
import { INDIAN_FOOD_DATABASE, calculateNutrition } from '../../data/foodDatabase';

export default function AddFoodModal({
  isOpen,
  onClose,
  mealSections,
  targetSectionId,
  onAddFood,
  customFoods = [],
  onSaveCustomFood
}) {
  const [activeTab, setActiveTab] = useState('database'); // 'database' | 'custom'
  const [selectedSectionId, setSelectedSectionId] = useState(targetSectionId || mealSections[0]?.id);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPrepFilter, setSelectedPrepFilter] = useState('All');

  // Database Tab Selection
  const [selectedDbFood, setSelectedDbFood] = useState(INDIAN_FOOD_DATABASE[0]);
  const [quantity, setQuantity] = useState(INDIAN_FOOD_DATABASE[0]?.defaultQty || 100);
  const [markCompleted, setMarkCompleted] = useState(false);

  // Custom Food Form
  const [customName, setCustomName] = useState('');
  const [customPreparation, setCustomPreparation] = useState('prepared');
  const [customQty, setCustomQty] = useState(100);
  const [customUnit, setCustomUnit] = useState('g');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customFiber, setCustomFiber] = useState('');
  const [saveToLibrary, setSaveToLibrary] = useState(true);

  // Synchronize target section if prop changes
  React.useEffect(() => {
    if (targetSectionId) {
      setSelectedSectionId(targetSectionId);
    } else if (mealSections.length > 0 && !selectedSectionId) {
      setSelectedSectionId(mealSections[0].id);
    }
  }, [targetSectionId, mealSections]);

  // Combined foods (built-in Indian database + user's saved custom foods)
  const combinedDatabase = useMemo(() => {
    return [...customFoods, ...INDIAN_FOOD_DATABASE];
  }, [customFoods]);

  // Categories
  const categories = ['All', 'Protein Sources', 'Grains & Carbs', 'Dairy', 'Nuts & Seeds', 'Fruits', 'Vegetables', 'Indian Dishes'];

  // Filtered foods
  const filteredFoods = useMemo(() => {
    return combinedDatabase.filter(food => {
      const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (food.servingDescription && food.servingDescription.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' || food.category === selectedCategory;
      const matchesPrep = selectedPrepFilter === 'All' || food.preparation === selectedPrepFilter;
      return matchesSearch && matchesCategory && matchesPrep;
    });
  }, [combinedDatabase, searchQuery, selectedCategory, selectedPrepFilter]);

  if (!isOpen) return null;

  // Real-time calculated nutrition for selected DB food
  const currentNutrition = selectedDbFood 
    ? calculateNutrition(selectedDbFood, quantity) 
    : { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

  const handleSelectDbFood = (food) => {
    setSelectedDbFood(food);
    setQuantity(food.defaultQty || 100);
  };

  const handleAddFromDatabase = (e) => {
    e.preventDefault();
    if (!selectedDbFood) return;

    const nutrition = calculateNutrition(selectedDbFood, quantity);
    const newFoodItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: selectedDbFood.name,
      preparation: selectedDbFood.preparation || 'prepared',
      quantity: Number(quantity),
      unit: selectedDbFood.unit || 'g',
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      fiber: nutrition.fiber,
      completed: markCompleted,
      sourceId: selectedDbFood.id,
      referenceServing: {
        size: selectedDbFood.servingSize || 100,
        unit: selectedDbFood.unit || 'g',
        calories: selectedDbFood.calories,
        protein: selectedDbFood.protein,
        carbs: selectedDbFood.carbs,
        fat: selectedDbFood.fat,
        fiber: selectedDbFood.fiber || 0
      }
    };

    onAddFood(selectedSectionId, newFoodItem);
    onClose();
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customName.trim()) return;

    const qty = Number(customQty) || 1;
    const cal = Number(customCalories) || 0;
    const p = Number(customProtein) || 0;
    const c = Number(customCarbs) || 0;
    const f = Number(customFat) || 0;
    const fib = Number(customFiber) || 0;

    const refServing = {
      size: qty,
      unit: customUnit,
      calories: cal,
      protein: p,
      carbs: c,
      fat: f,
      fiber: fib
    };

    const newFoodItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: customName.trim(),
      preparation: customPreparation,
      quantity: qty,
      unit: customUnit,
      calories: cal,
      protein: p,
      carbs: c,
      fat: f,
      fiber: fib,
      completed: markCompleted,
      sourceId: 'custom',
      referenceServing: refServing
    };

    if (saveToLibrary && onSaveCustomFood) {
      onSaveCustomFood({
        id: `custom_${Date.now()}`,
        name: customName.trim(),
        category: 'Custom Foods',
        preparation: customPreparation,
        defaultQty: qty,
        unit: customUnit,
        servingSize: qty,
        calories: cal,
        protein: p,
        carbs: c,
        fat: f,
        fiber: fib,
        servingDescription: `Custom item (${qty} ${customUnit})`
      });
    }

    onAddFood(selectedSectionId, newFoodItem);
    // Reset form
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomFiber('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-white">Add Food Entry</h3>
              <p className="text-xs text-slate-400">Search database or enter custom food nutrition</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meal Target Selector & Tab Switcher */}
        <div className="p-5 space-y-4 border-b border-slate-800/80 bg-slate-900/30">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Select Meal Section
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
            >
              {mealSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title} {sec.time ? `(${sec.time})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Tabs */}
          <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('database')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === 'database'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Database className="w-4 h-4" />
              Indian Food Database
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === 'custom'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4" />
              Custom Food Entry
            </button>
          </div>
        </div>

        {/* Tab 1: Database Search */}
        {activeTab === 'database' && (
          <div className="p-5 space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search foods (e.g., Rice, Paneer, Chicken, Dal, Oats, Milk)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Preparation state filter & category filter */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider shrink-0">State:</span>
                {['All', 'raw', 'cooked', 'prepared'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPrepFilter(p)}
                    className={`px-2 py-0.5 rounded-lg shrink-0 font-medium capitalize transition ${
                      selectedPrepFilter === p
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition ${
                      selectedCategory === cat
                        ? 'bg-slate-700 text-emerald-400 border border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List of matching foods */}
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {filteredFoods.length === 0 ? (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No matching foods found. Switch to the <strong>Custom Food Entry</strong> tab to add your own!
                </div>
              ) : (
                filteredFoods.map((food) => (
                  <div
                    key={food.id}
                    onClick={() => handleSelectDbFood(food)}
                    className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer border transition ${
                      selectedDbFood?.id === food.id
                        ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-glow-green'
                        : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold flex items-center gap-2">
                        <span>{food.name}</span>
                        {food.preparation && (
                          <span className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded border ${
                            food.preparation === 'raw' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                            food.preparation === 'cooked' ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' :
                            'bg-purple-500/10 text-purple-400 border-purple-500/30'
                          }`}>
                            {food.preparation}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400">{food.servingDescription}</div>
                    </div>
                    <div className="text-right text-xs font-mono">
                      <div className="text-amber-400 font-bold">{food.calories} kcal</div>
                      <div className="text-[10px] text-rose-400 font-medium">{food.protein}g P • {food.fiber || 0}g Fib</div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Selected Food Quantity & Live 5-Macro Preview */}
            {selectedDbFood && (
              <div className="pt-3 border-t border-slate-800/80 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Portion Quantity ({selectedDbFood.unit || 'g'})
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      disabled
                      value={selectedDbFood.unit || 'g'}
                      className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-400"
                    />
                  </div>
                </div>

                {/* 5-Macro Live Preview */}
                <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 grid grid-cols-5 gap-2 text-center font-mono">
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase block">Calories</span>
                    <span className="text-sm font-extrabold text-white">{currentNutrition.calories}</span>
                    <span className="text-[10px] text-slate-500 block">kcal</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-rose-400 uppercase block">Protein</span>
                    <span className="text-sm font-extrabold text-white">{currentNutrition.protein}</span>
                    <span className="text-[10px] text-slate-500 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-sky-400 uppercase block">Carbs</span>
                    <span className="text-sm font-extrabold text-white">{currentNutrition.carbs}</span>
                    <span className="text-[10px] text-slate-500 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-yellow-400 uppercase block">Fat</span>
                    <span className="text-sm font-extrabold text-white">{currentNutrition.fat}</span>
                    <span className="text-[10px] text-slate-500 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400 uppercase block">Fiber</span>
                    <span className="text-sm font-extrabold text-white">{currentNutrition.fiber}</span>
                    <span className="text-[10px] text-slate-500 block">g</span>
                  </div>
                </div>

                {/* Mark as completed checkbox */}
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={markCompleted}
                    onChange={(e) => setMarkCompleted(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 bg-slate-900"
                  />
                  <span>Mark as already eaten / completed right away</span>
                </label>

                {/* Action button */}
                <button
                  type="button"
                  onClick={handleAddFromDatabase}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl transition shadow-glow-green flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  Add {selectedDbFood.name} to Meal
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Custom Food Entry (Requirement 3) */}
        {activeTab === 'custom' && (
          <form onSubmit={handleAddCustom} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Food Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Homemade Besan Chilla, Sattu Shake, Greek Yogurt"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Quantity *</label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Unit</label>
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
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
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Preparation</label>
                <select
                  value={customPreparation}
                  onChange={(e) => setCustomPreparation(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="raw">Raw</option>
                  <option value="cooked">Cooked</option>
                  <option value="prepared">Prepared</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono">
              <div>
                <label className="block text-xs font-semibold text-amber-400 mb-1">Calories</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-amber-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">kcal</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-rose-400 mb-1">Protein</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-rose-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-sky-400 mb-1">Carbs</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-sky-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-yellow-400 mb-1">Fat</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-yellow-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-emerald-400 mb-1">Fiber</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customFiber}
                  onChange={(e) => setCustomFiber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">g</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={saveToLibrary}
                  onChange={(e) => setSaveToLibrary(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 bg-slate-900"
                />
                <span>Save to my personal food database for future use</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={markCompleted}
                  onChange={(e) => setMarkCompleted(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 text-emerald-500 focus:ring-emerald-500 bg-slate-900"
                />
                <span>Mark as already eaten / completed right away</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm rounded-xl transition shadow-glow-green flex items-center justify-center gap-2 mt-2"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              Add Custom Food to Meal
            </button>
          </form>
        )}

      </div>
    </div>
  );
}

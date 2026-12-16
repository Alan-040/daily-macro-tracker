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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#123C32]/65 dark:bg-[#123C32]/85 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] border border-[#123C32]/25 dark:border-[#F5F7F2]/25 rounded-2xl shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 flex items-center justify-between bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.05]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Add Food Entry</h3>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Search database or enter custom food nutrition</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#123C32]/75 dark:text-[#F5F7F2]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Meal Target Selector & Tab Switcher */}
        <div className="p-5 space-y-4 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 bg-[#123C32]/[0.02] dark:bg-[#F5F7F2]/[0.03]">
          <div>
            <label className="block text-xs font-semibold text-[#123C32]/85 dark:text-[#F5F7F2]/85 uppercase tracking-wider mb-1.5">
              Select Meal Section
            </label>
            <select
              value={selectedSectionId}
              onChange={(e) => setSelectedSectionId(e.target.value)}
              className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#123C32] font-semibold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
            >
              {mealSections.map((sec) => (
                <option key={sec.id} value={sec.id}>
                  {sec.title} {sec.time ? `(${sec.time})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Tabs */}
          <div className="flex bg-[#123C32]/[0.07] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setActiveTab('database')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === 'database'
                  ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-md'
                  : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
              }`}
            >
              <Database className="w-4 h-4" />
              Indian Food Database
            </button>
            <button
              onClick={() => setActiveTab('custom')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${
                activeTab === 'custom'
                  ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-md'
                  : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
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
              <Search className="w-4 h-4 text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search foods (e.g., Rice, Paneer, Chicken, Dal, Oats, Milk)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl text-sm text-[#123C32] placeholder-[#123C32]/50 focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
              />
            </div>

            {/* Preparation state filter & category filter */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
                <span className="text-[11px] text-[#123C32]/75 dark:text-[#F5F7F2]/75 font-semibold uppercase tracking-wider shrink-0">State:</span>
                {['All', 'raw', 'cooked', 'prepared'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPrepFilter(p)}
                    className={`px-2 py-0.5 rounded-lg shrink-0 font-bold capitalize border transition ${
                      selectedPrepFilter === p
                        ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                        : 'bg-[#123C32]/[0.06] text-[#123C32]/80 border-[#123C32]/15 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/80 dark:border-[#F5F7F2]/15 dark:hover:text-[#F5F7F2]'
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
                    className={`px-2.5 py-1 rounded-lg shrink-0 font-semibold border transition ${
                      selectedCategory === cat
                        ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                        : 'bg-[#123C32]/[0.06] text-[#123C32]/80 border-[#123C32]/15 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2] dark:border-[#F5F7F2]/15'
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
                <div className="text-center py-6 text-[#123C32]/75 dark:text-[#F5F7F2]/75 text-xs">
                  No matching foods found. Switch to the <strong>Custom Food Entry</strong> tab to add your own!
                </div>
              ) : (
                filteredFoods.map((food) => {
                  const isSelected = selectedDbFood?.id === food.id;
                  return (
                    <div
                      key={food.id}
                      onClick={() => handleSelectDbFood(food)}
                      className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer border-2 transition ${
                        isSelected
                          ? 'bg-[#123C32] border-[#C6FF4D] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]'
                          : 'bg-[#123C32]/[0.04] border-[#123C32]/15 hover:border-[#123C32]/40 text-[#123C32] dark:bg-[#F5F7F2]/[0.05] dark:border-[#F5F7F2]/15 dark:hover:border-[#F5F7F2]/35 dark:text-[#F5F7F2]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold flex items-center gap-2">
                          <span>{food.name}</span>
                          {food.preparation && (
                            <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                              isSelected
                                ? 'bg-[#C6FF4D] text-[#123C32] border-[#C6FF4D] dark:bg-[#123C32] dark:text-[#C6FF4D] dark:border-[#123C32]'
                                : 'bg-[#123C32]/10 text-[#123C32] border-[#123C32]/20 dark:bg-[#F5F7F2]/15 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/25'
                            }`}>
                              {food.preparation}
                            </span>
                          )}
                        </div>
                        <div className={`text-[11px] ${
                          isSelected
                            ? 'text-[#F5F7F2]/75 dark:text-[#123C32]/75'
                            : 'text-[#123C32]/70 dark:text-[#F5F7F2]/70'
                        }`}>
                          {food.servingDescription}
                        </div>
                      </div>
                      <div className="text-right text-xs font-mono">
                        <div className={`font-bold ${
                          isSelected
                            ? 'text-[#C6FF4D] dark:text-[#123C32]'
                            : 'text-[#123C32] dark:text-[#C6FF4D]'
                        }`}>
                          {food.calories} kcal
                        </div>
                        <div className={`text-[10px] font-medium ${
                          isSelected
                            ? 'text-[#F5F7F2]/80 dark:text-[#123C32]/80'
                            : 'text-[#123C32]/75 dark:text-[#F5F7F2]/80'
                        }`}>
                          {food.protein}g P • {food.fiber || 0}g Fib
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Selected Food Quantity & Live 5-Macro Preview */}
            {selectedDbFood && (
              <div className="pt-3 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">
                      Portion Quantity ({selectedDbFood.unit || 'g'})
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">
                      Unit
                    </label>
                    <input
                      type="text"
                      disabled
                      value={selectedDbFood.unit || 'g'}
                      className="w-full bg-[#123C32]/10 dark:bg-[#F5F7F2]/75 border border-[#123C32]/15 rounded-xl px-3 py-2 text-sm text-[#123C32]/70 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* 5-Macro Live Preview */}
                <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32]/15 grid grid-cols-5 gap-2 text-center font-mono">
                  <div>
                    <span className="text-[10px] font-bold text-[#C6FF4D] dark:text-[#123C32]/70 uppercase block">Calories</span>
                    <span className="text-sm font-extrabold">{currentNutrition.calories}</span>
                    <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 block">kcal</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase block">Protein</span>
                    <span className="text-sm font-extrabold">{currentNutrition.protein}</span>
                    <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase block">Carbs</span>
                    <span className="text-sm font-extrabold">{currentNutrition.carbs}</span>
                    <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase block">Fat</span>
                    <span className="text-sm font-extrabold">{currentNutrition.fat}</span>
                    <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 block">g</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#C6FF4D] dark:text-[#123C32]/70 uppercase block">Fiber</span>
                    <span className="text-sm font-extrabold">{currentNutrition.fiber}</span>
                    <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 block">g</span>
                  </div>
                </div>

                {/* Mark as completed checkbox */}
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#123C32]/90 dark:text-[#F5F7F2]/90">
                  <input
                    type="checkbox"
                    checked={markCompleted}
                    onChange={(e) => setMarkCompleted(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#123C32] dark:accent-[#C6FF4D]"
                  />
                  <span>Mark as already eaten / completed right away</span>
                </label>

                {/* Action button */}
                <button
                  type="button"
                  onClick={handleAddFromDatabase}
                  className="w-full py-3 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm rounded-xl transition shadow-glow-lime flex items-center justify-center gap-2"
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
              <label className="block text-xs font-semibold text-[#123C32]/85 dark:text-[#F5F7F2]/85 uppercase tracking-wider mb-1">
                Food Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Homemade Besan Chilla, Sattu Shake, Greek Yogurt"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#123C32] placeholder-[#123C32]/50 focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">Quantity *</label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={customQty}
                  onChange={(e) => setCustomQty(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 mb-1">Unit</label>
                <select
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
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
                  value={customPreparation}
                  onChange={(e) => setCustomPreparation(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-semibold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                >
                  <option value="raw">Raw</option>
                  <option value="cooked">Cooked</option>
                  <option value="prepared">Prepared</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono">
              <div>
                <label className="block text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] mb-1">Calories</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">kcal</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] mb-1">Protein</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] mb-1">Carbs</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] mb-1">Fat</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] mb-1">Fiber</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  required
                  placeholder="0"
                  value={customFiber}
                  onChange={(e) => setCustomFiber(e.target.value)}
                  className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3 py-2 text-sm text-[#123C32] font-bold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
                />
                <span className="text-[10px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 mt-0.5 block">g</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#123C32]/90 dark:text-[#F5F7F2]/90">
                <input
                  type="checkbox"
                  checked={saveToLibrary}
                  onChange={(e) => setSaveToLibrary(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#123C32] dark:accent-[#C6FF4D]"
                />
                <span>Save to my personal food database for future use</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#123C32]/90 dark:text-[#F5F7F2]/90">
                <input
                  type="checkbox"
                  checked={markCompleted}
                  onChange={(e) => setMarkCompleted(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#123C32] dark:accent-[#C6FF4D]"
                />
                <span>Mark as already eaten / completed right away</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm rounded-xl transition shadow-glow-lime flex items-center justify-center gap-2 mt-2"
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

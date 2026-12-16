import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Search, 
  Plus, 
  Star, 
  Copy, 
  Trash2, 
  Edit2, 
  Calculator, 
  Filter, 
  Sparkles, 
  Utensils, 
  Scale, 
  Check,
  ChevronRight
} from 'lucide-react';
import { INDIAN_FOOD_DATABASE, calculateNutrition } from '../../data/foodDatabase';

export default function FoodManagementView({
  customFoods,
  favoriteIds,
  onToggleFavorite,
  onOpenAddCustomModal,
  onEditFood,
  onDuplicateFood,
  onDeleteCustomFood,
  onLogFoodDirectly
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPrep, setSelectedPrep] = useState('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Live Nutrition Calculator interactive state (Requirement 5)
  const [calcSelectedFoodId, setCalcSelectedFoodId] = useState('food_oats_raw');
  const [calcQuantity, setCalcQuantity] = useState(50);

  // Combine database foods and custom foods
  const allFoods = useMemo(() => {
    return [...customFoods, ...INDIAN_FOOD_DATABASE];
  }, [customFoods]);

  const categories = ['All', 'Protein Sources', 'Grains & Carbs', 'Dairy', 'Nuts & Seeds', 'Fruits', 'Vegetables', 'Indian Dishes', 'Custom Foods'];

  const filteredFoods = useMemo(() => {
    return allFoods.filter((f) => {
      const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.servingDescription && f.servingDescription.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCat = selectedCategory === 'All' || 
        (selectedCategory === 'Custom Foods' ? f.id.startsWith('custom_') : f.category === selectedCategory);
      const matchesPrep = selectedPrep === 'All' || f.preparation === selectedPrep;
      const isFav = favoriteIds.includes(f.id);
      const matchesFav = !onlyFavorites || isFav;

      return matchesSearch && matchesCat && matchesPrep && matchesFav;
    });
  }, [allFoods, searchQuery, selectedCategory, selectedPrep, onlyFavorites, favoriteIds]);

  // Live calculator calculation
  const calcFood = allFoods.find(f => f.id === calcSelectedFoodId) || allFoods[0];
  const calcResult = calcFood ? calculateNutrition(calcFood, calcQuantity) : { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] uppercase tracking-widest mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>Food Database & Management</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#123C32] dark:text-[#F5F7F2] tracking-tight">Food Library & Portion Calculator</h2>
          <p className="text-xs text-[#123C32]/75 dark:text-[#F5F7F2]/75">
            Search, duplicate, edit nutrition, and customize Indian muscle-building foods with precise raw/cooked weight states.
          </p>
        </div>

        {/* Action Button: Add New Custom Food */}
        <button
          onClick={onOpenAddCustomModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm shadow-glow-lime transition shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Custom Food</span>
        </button>
      </div>

      {/* 5. Live Nutrition Calculator (Requirement 5) */}
      <div className="p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-4 shadow-panel">
        <div className="flex items-center justify-between pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-[#123C32] dark:text-[#F5F7F2]">Live Nutrition Calculator</h3>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">
                Change quantity (e.g., Oats 50g → 80g) to watch all 5 nutritional values recalculate in real-time
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
            Proportional Scaling Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          
          {/* Select Food */}
          <div>
            <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 uppercase tracking-wider mb-1.5">
              Select Food
            </label>
            <select
              value={calcSelectedFoodId}
              onChange={(e) => setCalcSelectedFoodId(e.target.value)}
              className="w-full bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl px-3.5 py-2.5 text-sm text-[#123C32] font-semibold focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
            >
              {allFoods.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} {f.preparation ? `[${f.preparation}]` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Quantity Stepper & Input */}
          <div>
            <label className="block text-xs font-semibold text-[#123C32]/80 dark:text-[#F5F7F2]/80 uppercase tracking-wider mb-1.5">
              Portion Quantity ({calcFood?.unit || 'g'})
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl p-1 flex-1">
                <button
                  type="button"
                  onClick={() => setCalcQuantity(Math.max(10, calcQuantity - 10))}
                  className="px-2.5 py-1 bg-[#123C32]/10 hover:bg-[#C6FF4D] rounded-lg text-[#123C32] font-bold transition"
                >
                  -10
                </button>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={calcQuantity}
                  onChange={(e) => setCalcQuantity(parseFloat(e.target.value) || 0)}
                  className="w-full bg-transparent text-center font-mono font-bold text-[#123C32] text-base focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCalcQuantity(calcQuantity + 10)}
                  className="px-2.5 py-1 bg-[#123C32]/10 hover:bg-[#C6FF4D] rounded-lg text-[#123C32] font-bold transition"
                >
                  +10
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <button
                onClick={() => setCalcQuantity(50)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 50
                    ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                    : 'bg-[#F5F7F2] text-[#123C32] border-[#123C32]/20 hover:bg-[#123C32]/10 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/20 dark:hover:bg-[#F5F7F2]/20'
                }`}
              >
                50g
              </button>
              <button
                onClick={() => setCalcQuantity(80)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 80
                    ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                    : 'bg-[#F5F7F2] text-[#123C32] border-[#123C32]/20 hover:bg-[#123C32]/10 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/20 dark:hover:bg-[#F5F7F2]/20'
                }`}
              >
                80g
              </button>
              <button
                onClick={() => setCalcQuantity(100)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 100
                    ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                    : 'bg-[#F5F7F2] text-[#123C32] border-[#123C32]/20 hover:bg-[#123C32]/10 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/20 dark:hover:bg-[#F5F7F2]/20'
                }`}
              >
                100g
              </button>
            </div>
          </div>

          {/* Quick Action: Log This to Today */}
          <div className="flex justify-end pt-2 md:pt-5">
            <button
              onClick={() => onLogFoodDirectly && onLogFoodDirectly(calcFood, calcQuantity)}
              className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-[#123C32] hover:bg-[#C6FF4D] text-[#F5F7F2] hover:text-[#123C32] border border-[#123C32] dark:bg-[#F5F7F2] dark:hover:bg-[#C6FF4D] dark:text-[#123C32] dark:border-[#F5F7F2] text-xs font-extrabold transition flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Log {calcQuantity} {calcFood?.unit} to Today</span>
            </button>
          </div>

        </div>

        {/* Live Macro Results Cards (5 values: Calories, Protein, Carbs, Fat, Fiber) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 font-mono">
          <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 border-[#C6FF4D] text-center">
            <span className="text-[10px] uppercase font-bold text-[#C6FF4D] dark:text-[#123C32]/70 block font-sans">Calories</span>
            <div className="text-xl font-black">{calcResult.calories}</div>
            <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 font-sans">kcal</span>
          </div>

          <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15 text-center">
            <span className="text-[10px] uppercase font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 block font-sans">Protein</span>
            <div className="text-xl font-black">{calcResult.protein}</div>
            <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15 text-center">
            <span className="text-[10px] uppercase font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 block font-sans">Carbs</span>
            <div className="text-xl font-black">{calcResult.carbs}</div>
            <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15 text-center">
            <span className="text-[10px] uppercase font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 block font-sans">Fat</span>
            <div className="text-xl font-black">{calcResult.fat}</div>
            <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15 text-center">
            <span className="text-[10px] uppercase font-bold text-[#C6FF4D] dark:text-[#123C32]/70 block font-sans">Dietary Fiber</span>
            <div className="text-xl font-black">{calcResult.fiber}</div>
            <span className="text-[10px] text-[#F5F7F2]/70 dark:text-[#123C32]/65 font-sans">g</span>
          </div>
        </div>

      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#123C32]/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Indian foods (Rice, Oats, Paneer, Chicken, Dal, Idli, Dosa, Chapati)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#F5F7F2] border border-[#123C32]/25 dark:border-[#123C32]/20 rounded-xl text-sm text-[#123C32] placeholder-[#123C32]/50 focus:outline-none focus:ring-2 focus:ring-[#123C32] dark:focus:ring-[#C6FF4D]"
            />
          </div>

          {/* Quick Favorite Filter */}
          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
              onlyFavorites
                ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D] shadow-glow-lime'
                : 'bg-[#123C32] text-[#F5F7F2] border-[#123C32] hover:opacity-90 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2] dark:hover:bg-[#F5F7F2]/20 dark:border-[#F5F7F2]/20'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-[#123C32] text-[#123C32]' : 'text-[#C6FF4D]'}`} />
            <span>Favorites ({favoriteIds.length})</span>
          </button>
        </div>

        {/* Preparation State Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-[11px] text-[#123C32]/75 dark:text-[#F5F7F2]/75 font-semibold uppercase tracking-wider shrink-0">State:</span>
          {['All', 'raw', 'cooked', 'prepared'].map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPrep(p)}
              className={`px-2.5 py-1 rounded-lg shrink-0 font-bold capitalize border transition ${
                selectedPrep === p
                  ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                  : 'bg-[#F5F7F2] text-[#123C32]/80 border-[#123C32]/15 hover:text-[#123C32] dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/80 dark:border-[#F5F7F2]/15 dark:hover:text-[#F5F7F2]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg shrink-0 font-semibold border transition ${
                selectedCategory === cat
                  ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D] font-bold'
                  : 'bg-[#F5F7F2] text-[#123C32]/80 hover:text-[#123C32] border-[#123C32]/15 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2] dark:border-[#F5F7F2]/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Foods Grid / Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filteredFoods.length === 0 ? (
          <div className="col-span-2 text-center py-12 p-6 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.05] border border-dashed border-[#123C32]/25 dark:border-[#F5F7F2]/25">
            <p className="text-sm text-[#123C32]/75 dark:text-[#F5F7F2]/75 mb-2">No foods match your search filter.</p>
            <button
              onClick={onOpenAddCustomModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#123C32] bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 border border-[#123C32]/20 dark:border-transparent rounded-lg transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Create custom food entry
            </button>
          </div>
        ) : (
          filteredFoods.map((food) => {
            const isFav = favoriteIds.includes(food.id);
            const isCustom = food.id.startsWith('custom_');

            const prepBadge = {
              raw: 'bg-[#123C32]/10 text-[#123C32] border-[#123C32]/20 dark:bg-[#F5F7F2]/15 dark:text-[#F5F7F2] dark:border-[#F5F7F2]/25',
              cooked: 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/20 dark:bg-[#C6FF4D]/15 dark:text-[#C6FF4D] dark:border-[#C6FF4D]/35',
              prepared: 'bg-[#123C32]/10 text-[#123C32]/85 border-[#123C32]/20 dark:bg-[#F5F7F2]/10 dark:text-[#F5F7F2]/85 dark:border-[#F5F7F2]/20'
            }[food.preparation || 'prepared'];

            return (
              <div
                key={food.id}
                className="p-4 rounded-xl bg-[#F5F7F2] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/20 dark:border-[#F5F7F2]/15 hover:border-[#123C32] dark:hover:border-[#C6FF4D]/60 transition flex flex-col justify-between gap-3 shadow-panel group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-[#123C32] dark:text-[#F5F7F2] dark:group-hover:text-[#C6FF4D] transition truncate">
                          {food.name}
                        </h4>
                        {food.preparation && (
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${prepBadge}`}>
                            {food.preparation}
                          </span>
                        )}
                        {isCustom && (
                          <span className="text-[9px] font-bold bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent px-1.5 py-0.5 rounded">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70 mt-0.5">{food.servingDescription}</p>
                    </div>

                    {/* Favorite star toggle */}
                    <button
                      onClick={() => onToggleFavorite(food.id)}
                      className="p-1.5 text-[#123C32]/50 hover:text-[#123C32] hover:bg-[#C6FF4D] dark:text-[#F5F7F2]/60 dark:hover:text-[#C6FF4D] transition rounded-lg dark:hover:bg-[#F5F7F2]/10"
                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-[#C6FF4D] text-[#123C32] dark:text-[#C6FF4D]' : ''}`} />
                    </button>
                  </div>

                  {/* Macros Per Serving */}
                  <div className="grid grid-cols-5 gap-1.5 pt-3 text-center font-mono">
                    <div className="p-1.5 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
                      <span className="text-[9px] text-[#C6FF4D] dark:text-[#123C32]/70 font-bold block font-sans">Kcal</span>
                      <span className="text-xs font-extrabold">{food.calories}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
                      <span className="text-[9px] text-[#F5F7F2]/75 dark:text-[#123C32]/70 font-bold block font-sans">Prot</span>
                      <span className="text-xs font-extrabold">{food.protein}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
                      <span className="text-[9px] text-[#F5F7F2]/75 dark:text-[#123C32]/70 font-bold block font-sans">Carb</span>
                      <span className="text-xs font-extrabold">{food.carbs}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
                      <span className="text-[9px] text-[#F5F7F2]/75 dark:text-[#123C32]/70 font-bold block font-sans">Fat</span>
                      <span className="text-xs font-extrabold">{food.fat}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
                      <span className="text-[9px] text-[#C6FF4D] dark:text-[#123C32]/70 font-bold block font-sans">Fib</span>
                      <span className="text-xs font-extrabold">{food.fiber || 0}g</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions: Duplicate, Edit, Delete, Quick Log */}
                <div className="flex items-center justify-between pt-2 border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDuplicateFood(food)}
                      className="p-1.5 text-[#123C32]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] dark:text-[#F5F7F2]/75 dark:hover:text-[#123C32] dark:hover:bg-[#C6FF4D] rounded-lg transition"
                      title="Duplicate this food to tweak macros"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onEditFood(food)}
                      className="p-1.5 text-[#123C32]/75 hover:text-[#123C32] hover:bg-[#C6FF4D] dark:text-[#F5F7F2]/75 dark:hover:text-[#123C32] dark:hover:bg-[#C6FF4D] rounded-lg transition"
                      title="Edit food nutritional information"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {isCustom && (
                      <button
                        onClick={() => onDeleteCustomFood(food.id)}
                        className="p-1.5 text-[#123C32]/65 hover:text-[#F5F7F2] hover:bg-[#123C32] dark:text-[#F5F7F2]/65 dark:hover:text-[#123C32] dark:hover:bg-[#F5F7F2] rounded-lg transition"
                        title="Delete custom food"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setCalcSelectedFoodId(food.id);
                      setCalcQuantity(food.defaultQty || 100);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#123C32] hover:bg-[#C6FF4D] text-[#F5F7F2] hover:text-[#123C32] dark:bg-[#F5F7F2] dark:hover:bg-[#C6FF4D] dark:text-[#123C32] transition text-[11px] font-bold"
                  >
                    <Calculator className="w-3 h-3" />
                    <span>Calculate</span>
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}

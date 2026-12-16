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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-[#121c2e] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">
            <Database className="w-3.5 h-3.5" />
            <span>Food Database & Management</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Food Library & Portion Calculator</h2>
          <p className="text-xs text-slate-400">
            Search, duplicate, edit nutrition, and customize Indian muscle-building foods with precise raw/cooked weight states.
          </p>
        </div>

        {/* Action Button: Add New Custom Food */}
        <button
          onClick={onOpenAddCustomModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-glow-green transition shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add Custom Food</span>
        </button>
      </div>

      {/* 5. Live Nutrition Calculator (Requirement 5) */}
      <div className="p-5 rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 space-y-4 shadow-lg">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Live Nutrition Calculator</h3>
              <p className="text-xs text-slate-400">
                Change quantity (e.g., Oats 50g → 80g) to watch all 5 nutritional values recalculate in real-time
              </p>
            </div>
          </div>

          <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            Proportional Scaling Engine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          
          {/* Select Food */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Select Food
            </label>
            <select
              value={calcSelectedFoodId}
              onChange={(e) => setCalcSelectedFoodId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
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
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Portion Quantity ({calcFood?.unit || 'g'})
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center bg-slate-900 border border-slate-700 rounded-xl p-1 flex-1">
                <button
                  type="button"
                  onClick={() => setCalcQuantity(Math.max(10, calcQuantity - 10))}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 font-bold"
                >
                  -10
                </button>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={calcQuantity}
                  onChange={(e) => setCalcQuantity(parseFloat(e.target.value) || 0)}
                  className="w-full bg-transparent text-center font-mono font-bold text-white text-base focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCalcQuantity(calcQuantity + 10)}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 font-bold"
                >
                  +10
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <button
                onClick={() => setCalcQuantity(50)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 50 ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                50g
              </button>
              <button
                onClick={() => setCalcQuantity(80)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 80 ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                80g
              </button>
              <button
                onClick={() => setCalcQuantity(100)}
                className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition ${
                  calcQuantity === 100 ? 'bg-emerald-500 text-black border-emerald-400' : 'bg-slate-900 text-slate-400 border-slate-800'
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
              className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Log {calcQuantity} {calcFood?.unit} to Today</span>
            </button>
          </div>

        </div>

        {/* Live Macro Results Cards (5 values: Calories, Protein, Carbs, Fat, Fiber) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 font-mono">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-amber-400 block font-sans">Calories</span>
            <div className="text-xl font-black text-white">{calcResult.calories}</div>
            <span className="text-[10px] text-slate-500 font-sans">kcal</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-rose-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-rose-400 block font-sans">Protein</span>
            <div className="text-xl font-black text-white">{calcResult.protein}</div>
            <span className="text-[10px] text-slate-500 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-sky-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-sky-400 block font-sans">Carbs</span>
            <div className="text-xl font-black text-white">{calcResult.carbs}</div>
            <span className="text-[10px] text-slate-500 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-yellow-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-yellow-400 block font-sans">Fat</span>
            <div className="text-xl font-black text-white">{calcResult.fat}</div>
            <span className="text-[10px] text-slate-500 font-sans">g</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-center">
            <span className="text-[10px] uppercase font-bold text-emerald-400 block font-sans">Dietary Fiber</span>
            <div className="text-xl font-black text-white">{calcResult.fiber}</div>
            <span className="text-[10px] text-slate-500 font-sans">g</span>
          </div>
        </div>

      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search Indian foods (Rice, Oats, Paneer, Chicken, Dal, Idli, Dosa, Chapati)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Quick Favorite Filter */}
          <button
            onClick={() => setOnlyFavorites(!onlyFavorites)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
              onlyFavorites
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-glow-amber'
                : 'bg-slate-900 text-slate-400 hover:text-white border-slate-700'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>Favorites ({favoriteIds.length})</span>
          </button>
        </div>

        {/* Preparation State Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
          <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider shrink-0">State:</span>
          {['All', 'raw', 'cooked', 'prepared'].map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPrep(p)}
              className={`px-2.5 py-1 rounded-lg shrink-0 font-bold capitalize transition ${
                selectedPrep === p
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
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
              className={`px-3 py-1.5 rounded-lg shrink-0 font-medium transition ${
                selectedCategory === cat
                  ? 'bg-slate-700 text-emerald-400 border border-emerald-500/40 font-bold'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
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
          <div className="col-span-2 text-center py-12 p-6 rounded-2xl bg-slate-900/40 border border-dashed border-slate-800">
            <p className="text-sm text-slate-400 mb-2">No foods match your search filter.</p>
            <button
              onClick={onOpenAddCustomModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-lg transition"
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
              raw: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
              cooked: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
              prepared: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
            }[food.preparation || 'prepared'];

            return (
              <div
                key={food.id}
                className="p-4 rounded-xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-3 shadow-md group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-400 transition truncate">
                          {food.name}
                        </h4>
                        {food.preparation && (
                          <span className={`text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded border ${prepBadge}`}>
                            {food.preparation}
                          </span>
                        )}
                        {isCustom && (
                          <span className="text-[9px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-1.5 py-0.5 rounded">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{food.servingDescription}</p>
                    </div>

                    {/* Favorite star toggle */}
                    <button
                      onClick={() => onToggleFavorite(food.id)}
                      className="p-1.5 text-slate-500 hover:text-amber-400 transition rounded-lg hover:bg-slate-800"
                      title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                  </div>

                  {/* Macros Per Serving */}
                  <div className="grid grid-cols-5 gap-1 pt-3 text-center font-mono">
                    <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <span className="text-[9px] text-amber-400 block font-sans">Kcal</span>
                      <span className="text-xs font-bold text-white">{food.calories}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <span className="text-[9px] text-rose-400 block font-sans">Prot</span>
                      <span className="text-xs font-bold text-white">{food.protein}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <span className="text-[9px] text-sky-400 block font-sans">Carb</span>
                      <span className="text-xs font-bold text-white">{food.carbs}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <span className="text-[9px] text-yellow-400 block font-sans">Fat</span>
                      <span className="text-xs font-bold text-white">{food.fat}g</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                      <span className="text-[9px] text-emerald-400 block font-sans">Fib</span>
                      <span className="text-xs font-bold text-white">{food.fiber || 0}g</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions: Duplicate, Edit, Delete, Quick Log */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDuplicateFood(food)}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                      title="Duplicate this food to tweak macros"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => onEditFood(food)}
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
                      title="Edit food nutritional information"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    {isCustom && (
                      <button
                        onClick={() => onDeleteCustomFood(food.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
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
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition text-[11px] font-semibold"
                  >
                    <Calculator className="w-3 h-3 text-amber-400" />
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

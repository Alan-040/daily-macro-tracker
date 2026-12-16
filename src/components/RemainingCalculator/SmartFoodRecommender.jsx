import React, { useState } from 'react';
import { Lightbulb, Plus, Check } from 'lucide-react';
import { INDIAN_FOOD_DATABASE } from '../../data/foodDatabase';

export default function SmartFoodRecommender({ remaining, onAddFoodQuick }) {
  const [addedId, setAddedId] = useState(null);

  // Analyze gap and pick top 3-4 foods that fit the user's deficit
  const getSuggestions = () => {
    const list = [];

    // If fiber is deficit
    if ((remaining.fiber || 0) > 5) {
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_oats_raw') || INDIAN_FOOD_DATABASE[4],
        qty: 60,
        reason: 'Rich beta-glucan fiber (6.4g) + complex carbs for steady energy'
      });
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_mixed_vegetables_cooked') || INDIAN_FOOD_DATABASE[23],
        qty: 150,
        reason: 'Low-calorie cooked vegetables packing 4.8g fiber and essential micronutrients'
      });
    }

    // If protein is deficit
    if (remaining.protein > 10) {
      if (remaining.calories >= 120) {
        list.push({
          food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_chicken_breast_cooked') || INDIAN_FOOD_DATABASE[12],
          qty: Math.min(200, Math.round((remaining.protein / 31) * 100)),
          reason: `Fills ~${Math.min(remaining.protein, 31)}g protein with ultra-lean macros`
        });
      }
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_soya_chunks_raw') || INDIAN_FOOD_DATABASE[16],
        qty: Math.min(60, Math.max(30, Math.round((remaining.protein / 52) * 100))),
        reason: '52% pure plant protein powerhouse with 13g dietary fiber'
      });
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_egg_white_boiled') || INDIAN_FOOD_DATABASE[11],
        qty: Math.min(6, Math.max(2, Math.round(remaining.protein / 3.6))),
        reason: 'Pure protein with virtually zero carbs & fat'
      });
    }

    // If carbs deficit
    if (remaining.carbs > 25) {
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_banana_raw') || INDIAN_FOOD_DATABASE[20],
        qty: remaining.carbs > 40 ? 2 : 1,
        reason: 'Fast-digesting clean energy with 2.6g gut-friendly fiber'
      });
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_chapati') || INDIAN_FOOD_DATABASE[3],
        qty: Math.min(3, Math.max(1, Math.round(remaining.carbs / 20))),
        reason: 'Whole wheat roti providing complex carbs and 2.3g fiber'
      });
    }

    // If calories/fat deficit
    if (remaining.fat > 10 && remaining.calories > 150) {
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_peanut_butter') || INDIAN_FOOD_DATABASE[18],
        qty: 32,
        reason: 'Healthy calorie-dense fats, 8g protein and 2g fiber'
      });
      list.push({
        food: INDIAN_FOOD_DATABASE.find(f => f.id === 'food_paneer_raw') || INDIAN_FOOD_DATABASE[14],
        qty: 100,
        reason: 'Rich calcium, healthy fats & 18.3g casein protein'
      });
    }

    // Filter unique foods and slice to top 3
    const unique = [];
    const seen = new Set();
    for (const item of list) {
      if (item.food && !seen.has(item.food.id)) {
        seen.add(item.food.id);
        unique.push(item);
      }
      if (unique.length >= 3) break;
    }

    return unique;
  };

  const suggestions = getSuggestions();

  if (suggestions.length === 0 || (remaining.calories === 0 && remaining.protein === 0)) {
    return (
      <div className="p-4 rounded-xl bg-[#F5F7F2] dark:bg-[#123C32] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 text-center">
        <p className="text-xs text-[#123C32]/85 dark:text-[#F5F7F2]/85 font-medium">
          You are right on target! No major nutritional gaps remaining today.
        </p>
      </div>
    );
  }

  const handleQuickAdd = (item) => {
    if (onAddFoodQuick) {
      onAddFoodQuick(item.food, item.qty);
      setAddedId(item.food.id);
      setTimeout(() => setAddedId(null), 2000);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Lightbulb className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D]" />
        <h4 className="text-xs font-bold text-[#123C32] dark:text-[#F5F7F2] uppercase tracking-wider">
          Suggested Foods to Close Your Gap
        </h4>
      </div>

      <div className="space-y-2">
        {suggestions.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-2.5 rounded-xl bg-[#F5F7F2] dark:bg-[#123C32] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 hover:border-[#123C32] dark:hover:border-[#C6FF4D]/60 transition"
          >
            <div className="min-w-0 pr-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#123C32] dark:text-[#F5F7F2] truncate">{item.food.name}</span>
                <span className="text-[10px] font-mono font-bold text-[#123C32] bg-[#C6FF4D] px-1.5 py-0.5 rounded">
                  {item.qty} {item.food.unit}
                </span>
                {item.food.preparation && (
                  <span className="text-[9px] uppercase font-bold text-[#123C32]/75 dark:text-[#F5F7F2]/80 border border-[#123C32]/25 dark:border-[#F5F7F2]/25 px-1 rounded">
                    {item.food.preparation}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#123C32]/70 dark:text-[#F5F7F2]/70 truncate">{item.reason}</p>
            </div>

            <button
              onClick={() => handleQuickAdd(item)}
              disabled={addedId === item.food.id}
              className={`shrink-0 flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg border transition ${
                addedId === item.food.id
                  ? 'bg-[#C6FF4D] text-[#123C32] border-[#123C32]/25 dark:border-[#C6FF4D]'
                  : 'bg-[#123C32] text-[#F5F7F2] hover:bg-[#C6FF4D] hover:text-[#123C32] border-[#123C32] dark:bg-[#F5F7F2] dark:hover:bg-[#C6FF4D] dark:text-[#123C32] dark:border-[#F5F7F2]'
              }`}
            >
              {addedId === item.food.id ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

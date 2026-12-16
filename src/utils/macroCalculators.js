// Nutrition calculations, progress helpers, and live scaling engine

export function calculateDayTotals(mealSections = []) {
  const consumed = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    itemCount: 0,
    completedItemCount: 0
  };

  const planned = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    itemCount: 0
  };

  mealSections.forEach(section => {
    (section.items || []).forEach(item => {
      planned.itemCount += 1;
      planned.calories += Number(item.calories) || 0;
      planned.protein += Number(item.protein) || 0;
      planned.carbs += Number(item.carbs) || 0;
      planned.fat += Number(item.fat) || 0;
      planned.fiber += Number(item.fiber) || 0;

      if (item.completed) {
        consumed.itemCount += 1;
        consumed.completedItemCount += 1;
        consumed.calories += Number(item.calories) || 0;
        consumed.protein += Number(item.protein) || 0;
        consumed.carbs += Number(item.carbs) || 0;
        consumed.fat += Number(item.fat) || 0;
        consumed.fiber += Number(item.fiber) || 0;
      }
    });
  });

  // Round values cleanly
  consumed.calories = Math.round(consumed.calories);
  consumed.protein = Math.round(consumed.protein * 10) / 10;
  consumed.carbs = Math.round(consumed.carbs * 10) / 10;
  consumed.fat = Math.round(consumed.fat * 10) / 10;
  consumed.fiber = Math.round(consumed.fiber * 10) / 10;

  planned.calories = Math.round(planned.calories);
  planned.protein = Math.round(planned.protein * 10) / 10;
  planned.carbs = Math.round(planned.carbs * 10) / 10;
  planned.fat = Math.round(planned.fat * 10) / 10;
  planned.fiber = Math.round(planned.fiber * 10) / 10;

  return { consumed, planned };
}

export function calculateRemaining(targets, consumed) {
  return {
    calories: Math.max(0, targets.calories - consumed.calories),
    protein: Math.max(0, Math.round((targets.protein - consumed.protein) * 10) / 10),
    carbs: Math.max(0, Math.round((targets.carbs - consumed.carbs) * 10) / 10),
    fat: Math.max(0, Math.round((targets.fat - consumed.fat) * 10) / 10),
    fiber: Math.max(0, Math.round(((targets.fiber || 30) - (consumed.fiber || 0)) * 10) / 10),
  };
}

export function calculateExcess(targets, consumed) {
  return {
    calories: Math.max(0, consumed.calories - targets.calories),
    protein: Math.max(0, Math.round((consumed.protein - targets.protein) * 10) / 10),
    carbs: Math.max(0, Math.round((consumed.carbs - targets.carbs) * 10) / 10),
    fat: Math.max(0, Math.round((consumed.fat - targets.fat) * 10) / 10),
    fiber: Math.max(0, Math.round(((consumed.fiber || 0) - (targets.fiber || 30)) * 10) / 10),
  };
}

export function calculatePercentages(targets, consumed) {
  const getPct = (val, target) => {
    if (!target || target <= 0) return 0;
    return Math.round((val / target) * 100);
  };

  return {
    calories: getPct(consumed.calories, targets.calories),
    protein: getPct(consumed.protein, targets.protein),
    carbs: getPct(consumed.carbs, targets.carbs),
    fat: getPct(consumed.fat, targets.fat),
    fiber: getPct(consumed.fiber || 0, targets.fiber || 30),
  };
}

// Checklist evaluation
export function evaluateTargetCompletion(targets, consumed, mealSections = []) {
  const caloriesAchieved = consumed.calories >= targets.calories;
  const proteinAchieved = consumed.protein >= targets.protein;
  const carbsAchieved = consumed.carbs >= targets.carbs;
  const fatAchieved = consumed.fat >= targets.fat;
  const fiberAchieved = (consumed.fiber || 0) >= (targets.fiber || 30);

  let totalItems = 0;
  let completedItems = 0;
  mealSections.forEach(s => {
    (s.items || []).forEach(item => {
      totalItems += 1;
      if (item.completed) completedItems += 1;
    });
  });

  const mealsAchieved = totalItems > 0 && completedItems === totalItems;
  const allMacrosAchieved = caloriesAchieved && proteinAchieved && carbsAchieved && fatAchieved && fiberAchieved;

  return {
    calories: caloriesAchieved,
    protein: proteinAchieved,
    carbs: carbsAchieved,
    fat: fatAchieved,
    fiber: fiberAchieved,
    meals: mealsAchieved,
    allMacrosAchieved,
    completedItems,
    totalItems
  };
}

// Proportional nutrition recalculation using the item's reference serving
export function recalculateItemNutrition(item, newQuantity) {
  const qty = parseFloat(newQuantity) || 0;
  if (qty <= 0) {
    return {
      ...item,
      quantity: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0
    };
  }

  // If item has a reference serving, scale from that
  if (item.referenceServing && item.referenceServing.size > 0) {
    const factor = qty / item.referenceServing.size;
    return {
      ...item,
      quantity: qty,
      calories: Math.round(item.referenceServing.calories * factor),
      protein: Math.round(item.referenceServing.protein * factor * 10) / 10,
      carbs: Math.round(item.referenceServing.carbs * factor * 10) / 10,
      fat: Math.round(item.referenceServing.fat * factor * 10) / 10,
      fiber: Math.round((item.referenceServing.fiber || 0) * factor * 10) / 10
    };
  }

  // Fallback to proportional scaling from existing values
  const oldQty = parseFloat(item.quantity) || 1;
  const factor = qty / oldQty;

  return {
    ...item,
    quantity: qty,
    calories: Math.round(item.calories * factor),
    protein: Math.round(item.protein * factor * 10) / 10,
    carbs: Math.round(item.carbs * factor * 10) / 10,
    fat: Math.round(item.fat * factor * 10) / 10,
    fiber: Math.round((item.fiber || 0) * factor * 10) / 10
  };
}

import { DEFAULT_TARGETS, getDefaultMealSections } from '../data/defaultMealPlan.js';
import { getTodayDateString, addDays } from './dateUtils.js';
import { calculateDayTotals, calculatePercentages } from './macroCalculators.js';
import { idbSet, idbGet, idbGetAll, idbDelete, idbClearAll, STORES } from './indexedDbStorage.js';

const TARGETS_KEY = 'macro_tracker_targets';
const DAY_PREFIX = 'macro_tracker_day_';
const CUSTOM_FOODS_KEY = 'macro_tracker_custom_foods';
const FAVORITES_KEY = 'macro_tracker_favorites';
const SEED_HISTORY_KEY = 'macro_tracker_seeded_v2';

// Targets
export function getSavedTargets() {
  try {
    const raw = localStorage.getItem(TARGETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        calories: Number(parsed.calories) || DEFAULT_TARGETS.calories,
        protein: Number(parsed.protein) || DEFAULT_TARGETS.protein,
        carbs: Number(parsed.carbs) || DEFAULT_TARGETS.carbs,
        fat: Number(parsed.fat) || DEFAULT_TARGETS.fat,
        fiber: Number(parsed.fiber) !== undefined && !isNaN(Number(parsed.fiber)) ? Number(parsed.fiber) : DEFAULT_TARGETS.fiber,
      };
    }
  } catch (e) {
    console.error('Error reading targets from localStorage', e);
  }
  return { ...DEFAULT_TARGETS };
}

export function saveTargets(targets) {
  try {
    localStorage.setItem(TARGETS_KEY, JSON.stringify(targets));
    idbSet(STORES.SETTINGS, { key: 'targets', value: targets });
  } catch (e) {
    console.error('Error saving targets to localStorage', e);
  }
}

// Day Meal Sections
export function getDayMealSections(dateStr) {
  try {
    const raw = localStorage.getItem(`${DAY_PREFIX}${dateStr}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading day meal sections', e);
  }
  // Return fresh default meal sections for new days
  const defaultSections = getDefaultMealSections();
  saveDayMealSections(dateStr, defaultSections);
  return defaultSections;
}

export function saveDayMealSections(dateStr, mealSections) {
  try {
    localStorage.setItem(`${DAY_PREFIX}${dateStr}`, JSON.stringify(mealSections));
    idbSet(STORES.DAYS, { date: dateStr, sections: mealSections });
  } catch (e) {
    console.error('Error saving day meal sections', e);
  }
}

export function resetDayToChecklist(dateStr) {
  const defaultSections = getDefaultMealSections();
  saveDayMealSections(dateStr, defaultSections);
  return defaultSections;
}

// Custom Foods Management
export function getCustomFoods() {
  try {
    const raw = localStorage.getItem(CUSTOM_FOODS_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading custom foods', e);
  }
  return [];
}

export function saveCustomFood(food) {
  const current = getCustomFoods();
  const exists = current.some(f => f.id === food.id);
  const updated = exists 
    ? current.map(f => f.id === food.id ? food : f)
    : [food, ...current];

  try {
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(updated));
    idbSet(STORES.CUSTOM_FOODS, food);
  } catch (e) {
    console.error('Error saving custom food', e);
  }
  return updated;
}

export function deleteCustomFood(foodId) {
  const current = getCustomFoods();
  const updated = current.filter(f => f.id !== foodId);
  try {
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(updated));
    idbDelete(STORES.CUSTOM_FOODS, foodId);
  } catch (e) {
    console.error('Error deleting custom food', e);
  }
  return updated;
}

export function duplicateFoodItem(food) {
  const copy = {
    ...food,
    id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    name: `${food.name} (Copy)`,
    category: food.category || 'Custom Foods',
    isFavorite: false
  };
  return saveCustomFood(copy);
}

// Favorites Management
export function getFavoriteIds() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading favorites', e);
  }
  return ['food_rice_white_cooked', 'food_chapati', 'food_oats_raw', 'food_egg_whole_boiled', 'food_chicken_breast_cooked', 'food_paneer_raw', 'food_milk_toned', 'food_banana_raw'];
}

export function toggleFavoriteId(foodId) {
  const current = getFavoriteIds();
  const updated = current.includes(foodId)
    ? current.filter(id => id !== foodId)
    : [...current, foodId];

  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    idbSet(STORES.FAVORITES, { id: foodId, isFav: updated.includes(foodId) });
  } catch (e) {
    console.error('Error saving favorite', e);
  }
  return updated;
}

// History Data
export function getHistoryData(dates = [], targets = getSavedTargets()) {
  return dates.map(dateStr => {
    let raw = null;
    try {
      raw = localStorage.getItem(`${DAY_PREFIX}${dateStr}`);
    } catch (e) {
      // ignore
    }
    const mealSections = raw ? JSON.parse(raw) : [];
    const { consumed, planned } = calculateDayTotals(mealSections);
    const percentages = calculatePercentages(targets, consumed);

    return {
      date: dateStr,
      hasData: raw !== null && (consumed.calories > 0 || mealSections.length > 0),
      consumed,
      planned,
      percentages,
      targets
    };
  });
}

// Full Backup Import functionality (Requirement 4)
export function importAllData(dataObject) {
  if (!dataObject || typeof dataObject !== 'object') {
    throw new Error('Invalid backup format');
  }

  let importedCount = 0;
  for (const [key, value] of Object.entries(dataObject)) {
    if (key.startsWith('macro_tracker_')) {
      const valStr = typeof value === 'string' ? value : JSON.stringify(value);
      localStorage.setItem(key, valStr);
      importedCount++;

      // Dual-write into IndexedDB
      if (key.startsWith(DAY_PREFIX)) {
        const date = key.replace(DAY_PREFIX, '');
        idbSet(STORES.DAYS, { date, sections: typeof value === 'string' ? JSON.parse(value) : value });
      } else if (key === TARGETS_KEY) {
        idbSet(STORES.SETTINGS, { key: 'targets', value: typeof value === 'string' ? JSON.parse(value) : value });
      }
    }
  }
  return importedCount;
}

// Seed initial history
export function seedInitialHistoryIfNeeded() {
  try {
    if (localStorage.getItem(SEED_HISTORY_KEY)) {
      return;
    }

    const todayStr = getTodayDateString();
    for (let i = 1; i <= 6; i++) {
      const pastDate = addDays(todayStr, -i);
      const existing = localStorage.getItem(`${DAY_PREFIX}${pastDate}`);
      if (!existing) {
        const sections = getDefaultMealSections();
        if (i === 1) {
          // Yesterday: 100% completed
          sections.forEach(s => s.items.forEach(it => { it.completed = true; }));
        } else if (i === 2) {
          sections.forEach((s, sIdx) => {
            s.items.forEach((it, itIdx) => {
              if (sIdx !== 4 || itIdx < 3) it.completed = true;
            });
          });
        } else if (i === 3) {
          sections.forEach(s => s.items.forEach(it => { it.completed = true; }));
        } else if (i === 4) {
          sections.forEach((s, sIdx) => {
            if (sIdx < 4) s.items.forEach(it => { it.completed = true; });
          });
        } else if (i === 5) {
          sections.forEach(s => s.items.forEach(it => { it.completed = true; }));
        } else if (i === 6) {
          sections.forEach((s, sIdx) => {
            if (sIdx < 3) s.items.forEach(it => { it.completed = true; });
          });
        }
        localStorage.setItem(`${DAY_PREFIX}${pastDate}`, JSON.stringify(sections));
        idbSet(STORES.DAYS, { date: pastDate, sections });
      }
    }
    localStorage.setItem(SEED_HISTORY_KEY, 'true');
  } catch (e) {
    console.error('Error seeding history', e);
  }
}

export function saveCustomFoodsList(foods) {
  try {
    const list = Array.isArray(foods) ? foods : [];
    localStorage.setItem(CUSTOM_FOODS_KEY, JSON.stringify(list));
    list.forEach((food) => {
      if (food?.id) idbSet(STORES.CUSTOM_FOODS, food);
    });
  } catch (e) {
    console.error('Error saving custom foods list', e);
  }
}

export function saveFavoriteIdsList(ids) {
  try {
    const list = Array.isArray(ids) ? ids : [];
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(list));
    list.forEach((id) => idbSet(STORES.FAVORITES, { id }));
  } catch (e) {
    console.error('Error saving favorites list', e);
  }
}

export function markHistorySeeded() {
  try {
    localStorage.setItem(SEED_HISTORY_KEY, 'true');
  } catch (e) {
    console.error('Error marking history seeded', e);
  }
}

export function exportAllData() {
  const result = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('macro_tracker_') && k !== 'macro_tracker_theme') {
        const raw = localStorage.getItem(k);
        try {
          result[k] = JSON.parse(raw);
        } catch {
          result[k] = raw;
        }
      }
    }
  } catch (e) {
    console.error('Error exporting local macro data', e);
  }
  return result;
}

export function clearWorkingMacroData() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('macro_tracker_') && k !== 'macro_tracker_theme') {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
    idbClearAll();
  } catch (e) {
    console.error('Error clearing local macro data', e);
  }
}

import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  getSavedTargets,
  saveTargets,
  getDayMealSections,
  saveDayMealSections,
  saveCustomFoodsList,
  saveFavoriteIdsList,
  exportAllData,
  importAllData,
  clearWorkingMacroData,
  markHistorySeeded
} from './storage';
import { getTodayDateString } from './dateUtils';

const SCOPE_KEY_PREFIX = 'macro_pulse_scope_snapshot_';
const ACTIVE_SCOPE_KEY = 'macro_pulse_active_scope';
const DAY_PREFIX = 'macro_tracker_day_';

export function getActiveScope() {
  try {
    return localStorage.getItem(ACTIVE_SCOPE_KEY) || 'guest';
  } catch {
    return 'guest';
  }
}

export function setActiveScope(scope) {
  try {
    localStorage.setItem(ACTIVE_SCOPE_KEY, scope);
  } catch {
    // ignore storage errors
  }
}

export function saveSnapshotForScope(scope) {
  try {
    const snapshot = exportAllData();
    localStorage.setItem(`${SCOPE_KEY_PREFIX}${scope}`, JSON.stringify(snapshot));
  } catch (e) {
    console.warn('Could not save local snapshot for scope:', scope, e);
  }
}

export function restoreSnapshotForScope(scope) {
  try {
    const raw = localStorage.getItem(`${SCOPE_KEY_PREFIX}${scope}`);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    clearWorkingMacroData();
    importAllData(parsed);
    return true;
  } catch (e) {
    console.warn('Could not restore local snapshot for scope:', scope, e);
    return false;
  }
}

/**
 * Push a full local snapshot (e.g., from initial guest mode or JSON import) into Supabase.
 */
export async function pushSnapshotToCloud(userId, snapshot) {
  if (!supabase || !userId || !snapshot) return;

  const targets = snapshot.macro_tracker_targets;
  const customFoods = Array.isArray(snapshot.macro_tracker_custom_foods)
    ? snapshot.macro_tracker_custom_foods
    : [];
  const favoriteIds = Array.isArray(snapshot.macro_tracker_favorites)
    ? snapshot.macro_tracker_favorites
    : [];

  const dayRows = [];
  for (const [key, value] of Object.entries(snapshot)) {
    if (key.startsWith(DAY_PREFIX) && Array.isArray(value)) {
      const logDate = key.replace(DAY_PREFIX, '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(logDate)) {
        dayRows.push({
          user_id: userId,
          log_date: logDate,
          sections: value,
          updated_at: new Date().toISOString(),
        });
      }
    }
  }

  const ops = [];

  if (targets && typeof targets === 'object') {
    ops.push(
      supabase.from('user_targets').upsert({
        user_id: userId,
        calories: Number(targets.calories) || 2550,
        protein: Number(targets.protein) || 125,
        carbs: Number(targets.carbs) || 355,
        fat: Number(targets.fat) || 70,
        fiber: Number(targets.fiber) ?? 30,
        updated_at: new Date().toISOString(),
      })
    );
  }

  if (dayRows.length > 0) {
    ops.push(
      supabase.from('daily_logs').upsert(dayRows, { onConflict: 'user_id,log_date' })
    );
  }

  if (customFoods.length > 0) {
    ops.push(
      supabase.from('custom_foods').upsert(
        customFoods.map((food) => ({
          user_id: userId,
          id: String(food.id),
          food,
          updated_at: new Date().toISOString(),
        })),
        { onConflict: 'user_id,id' }
      )
    );
  }

  if (favoriteIds.length > 0) {
    ops.push(
      supabase.from('user_favorites').upsert(
        favoriteIds.map((foodId) => ({
          user_id: userId,
          food_id: String(foodId),
        })),
        { onConflict: 'user_id,food_id' }
      )
    );
  }

  await Promise.all(ops);
}

/**
 * Hydrate active local cache from Supabase for `userId`.
 * Safely isolates accounts when switching users or signing in from guest mode.
 */
export async function syncUserFromCloud(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { synced: false };
  }

  const prevScope = getActiveScope();

  // Save previous scope's local state before switching working cache
  if (prevScope !== userId) {
    saveSnapshotForScope(prevScope);
    clearWorkingMacroData();
    restoreSnapshotForScope(userId);
    setActiveScope(userId);
  }

  const [targetsRes, logsRes, foodsRes, favsRes] = await Promise.all([
    supabase.from('user_targets').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('daily_logs').select('log_date, sections').eq('user_id', userId),
    supabase.from('custom_foods').select('id, food').eq('user_id', userId),
    supabase.from('user_favorites').select('food_id').eq('user_id', userId),
  ]);

  if (targetsRes.error) throw targetsRes.error;
  if (logsRes.error) throw logsRes.error;
  if (foodsRes.error) throw foodsRes.error;
  if (favsRes.error) throw favsRes.error;

  const cloudHasTargets = Boolean(targetsRes.data);
  const cloudLogs = logsRes.data || [];
  const cloudFoods = foodsRes.data || [];
  const cloudFavs = favsRes.data || [];

  const cloudIsEmpty =
    !cloudHasTargets &&
    cloudLogs.length === 0 &&
    cloudFoods.length === 0 &&
    cloudFavs.length === 0;

  if (cloudIsEmpty) {
    // Migrate existing pre-login guest data only on a brand-new empty cloud account
    if (prevScope === 'guest') {
      const guestRaw = localStorage.getItem(`${SCOPE_KEY_PREFIX}guest`);
      const guestSnapshot = guestRaw ? JSON.parse(guestRaw) : null;
      const hasGuestEntries =
        guestSnapshot &&
        Object.keys(guestSnapshot).some(
          (k) => k === 'macro_tracker_targets' || k.startsWith(DAY_PREFIX) || k === 'macro_tracker_custom_foods'
        );

      if (hasGuestEntries) {
        importAllData(guestSnapshot);
        await pushSnapshotToCloud(userId, guestSnapshot);
        saveSnapshotForScope(userId);
        return { synced: true, migratedFromGuest: true };
      }
    }

    // Fresh account: initialize default targets + today's checklist and persist to cloud
    const defaults = getSavedTargets();
    saveTargets(defaults);
    const today = getTodayDateString();
    const todaySections = getDayMealSections(today);
    markHistorySeeded();

    await Promise.all([
      saveTargetsToCloud(userId, defaults),
      saveDayLogsToCloud(userId, today, todaySections),
    ]);

    saveSnapshotForScope(userId);
    return { synced: true, initializedFresh: true };
  }

  // Cloud has data -> replace active working local cache cleanly so cloud wins
  clearWorkingMacroData();

  if (targetsRes.data) {
    saveTargets({
      calories: Number(targetsRes.data.calories),
      protein: Number(targetsRes.data.protein),
      carbs: Number(targetsRes.data.carbs),
      fat: Number(targetsRes.data.fat),
      fiber: Number(targetsRes.data.fiber),
    });
  } else {
    saveTargets(getSavedTargets());
  }

  cloudLogs.forEach((row) => {
    if (row.log_date && Array.isArray(row.sections)) {
      saveDayMealSections(row.log_date, row.sections);
    }
  });

  if (cloudFoods.length > 0) {
    saveCustomFoodsList(cloudFoods.map((row) => row.food).filter(Boolean));
  } else {
    saveCustomFoodsList([]);
  }

  saveFavoriteIdsList(cloudFavs.map((row) => row.food_id).filter(Boolean));
  markHistorySeeded();
  saveSnapshotForScope(userId);

  return { synced: true };
}

/**
 * Switch back to Guest/Local scope cleanly on sign out so no cloud user data lingers.
 */
export function resetLocalCacheOnSignOut(signedOutUserId) {
  if (signedOutUserId) {
    saveSnapshotForScope(signedOutUserId);
  }
  clearWorkingMacroData();
  restoreSnapshotForScope('guest');
  setActiveScope('guest');
}

export async function saveTargetsToCloud(userId, targets) {
  if (!supabase || !userId) return;
  saveSnapshotForScope(userId);
  const { error } = await supabase.from('user_targets').upsert({
    user_id: userId,
    calories: Number(targets.calories) || 2550,
    protein: Number(targets.protein) || 125,
    carbs: Number(targets.carbs) || 355,
    fat: Number(targets.fat) || 70,
    fiber: Number(targets.fiber) ?? 30,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function saveDayLogsToCloud(userId, dateStr, sections) {
  if (!supabase || !userId || !dateStr) return;
  saveSnapshotForScope(userId);
  const { error } = await supabase.from('daily_logs').upsert(
    {
      user_id: userId,
      log_date: dateStr,
      sections,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,log_date' }
  );
  if (error) throw error;
}

export async function saveCustomFoodToCloud(userId, food) {
  if (!supabase || !userId || !food?.id) return;
  saveSnapshotForScope(userId);
  const { error } = await supabase.from('custom_foods').upsert(
    {
      user_id: userId,
      id: String(food.id),
      food,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,id' }
  );
  if (error) throw error;
}

export async function deleteCustomFoodFromCloud(userId, foodId) {
  if (!supabase || !userId || !foodId) return;
  saveSnapshotForScope(userId);
  const { error } = await supabase
    .from('custom_foods')
    .delete()
    .eq('user_id', userId)
    .eq('id', String(foodId));
  if (error) throw error;
}

export async function toggleFavoriteInCloud(userId, foodId, isNowFavorite) {
  if (!supabase || !userId || !foodId) return;
  saveSnapshotForScope(userId);
  if (isNowFavorite) {
    const { error } = await supabase.from('user_favorites').upsert(
      { user_id: userId, food_id: String(foodId) },
      { onConflict: 'user_id,food_id' }
    );
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('user_favorites')
      .delete()
      .eq('user_id', userId)
      .eq('food_id', String(foodId));
    if (error) throw error;
  }
}

export async function syncImportedBackupToCloud(userId) {
  if (!supabase || !userId) return;
  const snapshot = exportAllData();
  await pushSnapshotToCloud(userId, snapshot);
  saveSnapshotForScope(userId);
}

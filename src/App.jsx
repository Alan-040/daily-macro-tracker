import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Plus } from 'lucide-react';
import Navbar from './components/Navbar';
import LogoIntro from './components/LogoIntro';
import AuthPage from './components/Auth/AuthPage';
import MacroDashboard from './components/Dashboard/MacroDashboard';
import DailyDietChecklist from './components/MealChecklist/DailyDietChecklist';
import FoodItemRow from './components/MealChecklist/FoodItemRow';
import FoodManagementView from './components/FoodManagement/FoodManagementView';
import HistoryView from './components/History/HistoryView';
import AddFoodModal from './components/MealChecklist/AddFoodModal';
import EditFoodModal from './components/MealChecklist/EditFoodModal';
import EditBaseFoodModal from './components/FoodManagement/EditBaseFoodModal';
import SettingsModal from './components/Settings/SettingsModal';
import InstallGuideModal from './components/PWA/InstallGuideModal';
import PWAInstallBanner from './components/PWA/PWAInstallBanner';

import { supabase, isSupabaseConfigured } from './lib/supabase';
import { getTodayDateString } from './utils/dateUtils';
import { 
  getSavedTargets, 
  saveTargets, 
  getDayMealSections, 
  saveDayMealSections, 
  resetDayToChecklist,
  getCustomFoods,
  saveCustomFood,
  deleteCustomFood,
  duplicateFoodItem,
  getFavoriteIds,
  toggleFavoriteId,
  seedInitialHistoryIfNeeded 
} from './utils/storage';
import {
  syncUserFromCloud,
  resetLocalCacheOnSignOut,
  saveSnapshotForScope,
  setActiveScope,
  saveTargetsToCloud,
  saveDayLogsToCloud,
  saveCustomFoodToCloud,
  deleteCustomFoodFromCloud,
  toggleFavoriteInCloud,
  syncImportedBackupToCloud
} from './utils/supabaseSync';
import { 
  calculateDayTotals, 
  calculateRemaining, 
  calculateExcess, 
  calculatePercentages, 
  evaluateTargetCompletion,
  recalculateItemNutrition 
} from './utils/macroCalculators';

const GUEST_MODE_KEY = 'macro_pulse_guest_mode';

export default function App() {
  const [currentDate, setCurrentDate] = useState(() => getTodayDateString());
  const [activeTab, setActiveTab] = useState('tracker'); // 'tracker' | 'food-management' | 'history'

  // Auth & Cloud Sync state
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured);
  const [session, setSession] = useState(null);
  const [guestMode, setGuestMode] = useState(() => {
    if (!isSupabaseConfigured) return true;
    try {
      return localStorage.getItem(GUEST_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [syncStatus, setSyncStatus] = useState(isSupabaseConfigured ? 'local' : 'offline');
  const syncedUserIdRef = useRef(null);
  const currentUser = session?.user || null;
  
  // Targets state
  const [targets, setTargets] = useState(() => getSavedTargets());

  // Meal sections for current selected date
  const [mealSections, setMealSections] = useState(() => getDayMealSections(getTodayDateString()));

  // Custom foods & favorites
  const [customFoods, setCustomFoods] = useState(() => getCustomFoods());
  const [favoriteIds, setFavoriteIds] = useState(() => getFavoriteIds());

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddFoodOpen, setIsAddFoodOpen] = useState(false);
  const [isChecklistOpen, setIsChecklistOpen] = useState(false);
  const checklistRef = useRef(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [addFoodTargetSectionId, setAddFoodTargetSectionId] = useState(null);
  const [editFoodContext, setEditFoodContext] = useState(null); // { sectionId, item }
  const [editBaseFoodContext, setEditBaseFoodContext] = useState(null); // food item for library editing

  // PWA beforeinstallprompt & standalone detection
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // Theme state ('dark' default, persisted in localStorage)
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('macro_tracker_theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('macro_tracker_theme', theme);
    } catch {
      // ignore storage failure
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#123C32' : '#F5F7F2');
    }
  }, [theme]);

  const handleToggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Initial session logo intro (replays on page reload, skipped on reduced-motion)
  const navbarLogoRef = useRef(null);
  const [introComplete, setIntroComplete] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  // Check standalone mode on load
  useEffect(() => {
    const isStandaloneMode = 
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsStandalone(isStandaloneMode);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  // Native PWA install trigger
  const handleInstallClick = useCallback(() => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('[PWA] User accepted the install prompt');
        }
        setDeferredPrompt(null);
      });
    } else {
      setIsInstallModalOpen(true);
    }
  }, [deferredPrompt]);

  const refreshReactStateFromLocal = useCallback((dateOverride) => {
    const targetDate = dateOverride || currentDate;
    setTargets(getSavedTargets());
    setMealSections(getDayMealSections(targetDate));
    setCustomFoods(getCustomFoods());
    setFavoriteIds(getFavoriteIds());
  }, [currentDate]);

  const hydrateCloudForUser = useCallback(async (userId) => {
    if (!userId) return;
    setSyncStatus('syncing');
    try {
      await syncUserFromCloud(userId);
      syncedUserIdRef.current = userId;
      refreshReactStateFromLocal();
      setSyncStatus('synced');
    } catch (err) {
      console.warn('Cloud sync failed, keeping offline cache:', err);
      setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
    }
  }, [refreshReactStateFromLocal]);

  // Listen for Supabase Auth session changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthReady(true);
      return;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) return;
      const initialSession = data?.session || null;
      setSession(initialSession);
      setAuthReady(true);

      if (initialSession?.user?.id) {
        try {
          localStorage.removeItem(GUEST_MODE_KEY);
        } catch {
          // ignore
        }
        setGuestMode(false);
        hydrateCloudForUser(initialSession.user.id);
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession || null);
      setAuthReady(true);

      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        const prevUserId = syncedUserIdRef.current;
        syncedUserIdRef.current = null;
        if (prevUserId) {
          resetLocalCacheOnSignOut(prevUserId);
          refreshReactStateFromLocal();
        }
        setSyncStatus('local');
        return;
      }

      try {
        localStorage.removeItem(GUEST_MODE_KEY);
      } catch {
        // ignore
      }
      setGuestMode(false);

      if (syncedUserIdRef.current !== nextSession.user.id) {
        hydrateCloudForUser(nextSession.user.id);
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [hydrateCloudForUser, refreshReactStateFromLocal]);

  const runCloudMutation = useCallback(async (mutationFn) => {
    if (!currentUser?.id || !isSupabaseConfigured) return;
    setSyncStatus('syncing');
    try {
      await mutationFn(currentUser.id);
      setSyncStatus('synced');
    } catch (err) {
      console.warn('Cloud mutation failed (saved locally):', err);
      setSyncStatus(typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error');
    }
  }, [currentUser]);

  const handleContinueLocal = useCallback(() => {
    try {
      localStorage.setItem(GUEST_MODE_KEY, 'true');
    } catch {
      // ignore
    }
    setActiveScope('guest');
    seedInitialHistoryIfNeeded();
    refreshReactStateFromLocal();
    setGuestMode(true);
    setSyncStatus('local');
  }, [refreshReactStateFromLocal]);

  const handleOpenLogin = useCallback(() => {
    saveSnapshotForScope('guest');
    try {
      localStorage.removeItem(GUEST_MODE_KEY);
    } catch {
      // ignore
    }
    setGuestMode(false);
  }, []);

  const handleSignOut = useCallback(async () => {
    if (!supabase) return;
    try {
      localStorage.removeItem(GUEST_MODE_KEY);
    } catch {
      // ignore
    }
    setGuestMode(false);
    await supabase.auth.signOut();
  }, []);

  // Seed realistic historical logs only in offline/guest mode (never overwrite signed-in user accounts)
  useEffect(() => {
    if (!isSupabaseConfigured || guestMode) {
      seedInitialHistoryIfNeeded();
      refreshReactStateFromLocal();
    }
  }, [guestMode, refreshReactStateFromLocal]);

  // When currentDate changes, load that day's meal sections
  useEffect(() => {
    const data = getDayMealSections(currentDate);
    setMealSections(data);
  }, [currentDate]);

  // Refresh all state when backup is restored
  const handleDataImported = useCallback(() => {
    refreshReactStateFromLocal();
    runCloudMutation((uid) => syncImportedBackupToCloud(uid));
  }, [refreshReactStateFromLocal, runCloudMutation]);

  // Save meal sections whenever they change for the current day
  const updateMealSections = useCallback((newSections) => {
    setMealSections(newSections);
    saveDayMealSections(currentDate, newSections);
    runCloudMutation((uid) => saveDayLogsToCloud(uid, currentDate, newSections));
  }, [currentDate, runCloudMutation]);

  // Nutrition computations across 5 macros (Calories, Protein, Carbs, Fat, Fiber)
  const { consumed, planned } = useMemo(() => {
    return calculateDayTotals(mealSections);
  }, [mealSections]);

  const remaining = useMemo(() => {
    return calculateRemaining(targets, consumed);
  }, [targets, consumed]);

  const excess = useMemo(() => {
    return calculateExcess(targets, consumed);
  }, [targets, consumed]);

  const percentages = useMemo(() => {
    return calculatePercentages(targets, consumed);
  }, [targets, consumed]);

  const status = useMemo(() => {
    return evaluateTargetCompletion(targets, consumed, mealSections);
  }, [targets, consumed, mealSections]);

  // Logged/completed food entries across all sections for inline editing when checklist is hidden
  const completedEntries = useMemo(() => {
    const entries = [];
    mealSections.forEach(sec => {
      (sec.items || []).forEach(item => {
        if (item.completed) {
          entries.push({ sectionId: sec.id, sectionTitle: sec.title, item });
        }
      });
    });
    return entries;
  }, [mealSections]);

  // Open Daily Diet Checklist from Navbar "Add Food" button
  const handleOpenAddFoodChecklist = useCallback(() => {
    setActiveTab('tracker');
    setIsChecklistOpen(true);
    setTimeout(() => {
      checklistRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const handleSubmitChecklist = useCallback(() => {
    setIsChecklistOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Toggle item complete status
  const handleToggleComplete = useCallback((sectionId, itemId) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: (sec.items || []).map(item => {
          if (item.id !== itemId) return item;
          return { ...item, completed: !item.completed };
        })
      };
    });
    updateMealSections(updated);
  }, [mealSections, updateMealSections]);

  // Inline quantity stepper & manual editing
  const handleUpdateQuantity = useCallback((sectionId, itemId, newQuantity) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: (sec.items || []).map(item => {
          if (item.id !== itemId) return item;
          return recalculateItemNutrition(item, newQuantity);
        })
      };
    });
    updateMealSections(updated);
  }, [mealSections, updateMealSections]);

  const handleToggleAllInSection = useCallback((sectionId, completed) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: (sec.items || []).map(item => ({ ...item, completed }))
      };
    });
    updateMealSections(updated);
  }, [mealSections, updateMealSections]);

  const handleAddFood = useCallback((sectionId, newItem) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: [...(sec.items || []), newItem]
      };
    });
    updateMealSections(updated);
  }, [mealSections, updateMealSections]);

  const handleEditItem = useCallback((sectionId, item) => {
    setEditFoodContext({ sectionId, item });
  }, []);

  const handleSaveEditedItem = useCallback((sectionId, updatedItem) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: (sec.items || []).map(item => item.id === updatedItem.id ? updatedItem : item)
      };
    });
    updateMealSections(updated);
    setEditFoodContext(null);
  }, [mealSections, updateMealSections]);

  const handleDeleteItem = useCallback((sectionId, itemId) => {
    const updated = mealSections.map(sec => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        items: (sec.items || []).filter(item => item.id !== itemId)
      };
    });
    updateMealSections(updated);
  }, [mealSections, updateMealSections]);

  const handleResetDayPlan = useCallback(() => {
    const fresh = resetDayToChecklist(currentDate);
    setMealSections(fresh);
    runCloudMutation((uid) => saveDayLogsToCloud(uid, currentDate, fresh));
  }, [currentDate, runCloudMutation]);

  const handleSaveTargets = useCallback((newTargets) => {
    setTargets(newTargets);
    saveTargets(newTargets);
    runCloudMutation((uid) => saveTargetsToCloud(uid, newTargets));
  }, [runCloudMutation]);

  const handleSaveCustomFood = useCallback((newFood) => {
    const updated = saveCustomFood(newFood);
    setCustomFoods(updated);
    const saved = updated.find((f) => f.id === newFood?.id) || updated[updated.length - 1];
    if (saved) {
      runCloudMutation((uid) => saveCustomFoodToCloud(uid, saved));
    }
  }, [runCloudMutation]);

  const handleDeleteCustomFood = useCallback((foodId) => {
    const updated = deleteCustomFood(foodId);
    setCustomFoods(updated);
    runCloudMutation((uid) => deleteCustomFoodFromCloud(uid, foodId));
  }, [runCloudMutation]);

  const handleDuplicateFood = useCallback((food) => {
    const updated = duplicateFoodItem(food);
    setCustomFoods(updated);
    const duplicated = updated[updated.length - 1];
    if (duplicated) {
      runCloudMutation((uid) => saveCustomFoodToCloud(uid, duplicated));
    }
  }, [runCloudMutation]);

  const handleToggleFavorite = useCallback((foodId) => {
    const updated = toggleFavoriteId(foodId);
    setFavoriteIds(updated);
    const isNowFavorite = updated.includes(foodId);
    runCloudMutation((uid) => toggleFavoriteInCloud(uid, foodId, isNowFavorite));
  }, [runCloudMutation]);

  // Quick add from smart recommendations or food library directly into today's log
  const handleAddFoodQuick = useCallback((food, quantity) => {
    const targetSec = mealSections.find(s => s.id === 'meal_evening') || mealSections[0];
    if (!targetSec) return;

    const factor = (quantity || food.defaultQty || 100) / (food.servingSize || 100);
    const nutrition = {
      calories: Math.round(food.calories * factor),
      protein: Math.round(food.protein * factor * 10) / 10,
      carbs: Math.round(food.carbs * factor * 10) / 10,
      fat: Math.round(food.fat * factor * 10) / 10,
      fiber: Math.round((food.fiber || 0) * factor * 10) / 10,
    };

    const newItem = {
      id: `item_quick_${Date.now()}`,
      name: food.name,
      preparation: food.preparation || 'prepared',
      quantity,
      unit: food.unit || 'g',
      calories: nutrition.calories,
      protein: nutrition.protein,
      carbs: nutrition.carbs,
      fat: nutrition.fat,
      fiber: nutrition.fiber,
      completed: true,
      sourceId: food.id,
      referenceServing: {
        size: food.servingSize || 100,
        unit: food.unit || 'g',
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber || 0
      }
    };

    handleAddFood(targetSec.id, newItem);
  }, [mealSections, handleAddFood]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] transition-colors duration-200">
        {!introComplete && (
          <LogoIntro
            targetRef={navbarLogoRef}
            onComplete={() => setIntroComplete(true)}
          />
        )}
      </div>
    );
  }

  if (isSupabaseConfigured && !currentUser && !guestMode) {
    return (
      <div className="min-h-screen bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] transition-colors duration-200 overflow-x-hidden">
        {!introComplete && (
          <LogoIntro
            targetRef={navbarLogoRef}
            onComplete={() => setIntroComplete(true)}
          />
        )}
        <AuthPage
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onContinueLocal={handleContinueLocal}
          logoTargetRef={navbarLogoRef}
          introComplete={introComplete}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#F5F7F2] flex flex-col font-sans overflow-x-hidden transition-colors duration-200">

      {/* Animated Macro Pulse Intro Overlay (plays once per page load) */}
      {!introComplete && (
        <LogoIntro
          targetRef={navbarLogoRef}
          onComplete={() => setIntroComplete(true)}
        />
      )}
      
      {/* Top Navigation */}
      <Navbar
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isStandalone={isStandalone}
        logoTargetRef={navbarLogoRef}
        introComplete={introComplete}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={currentUser}
        syncStatus={syncStatus}
        onSignOut={handleSignOut}
        onOpenLogin={isSupabaseConfigured ? handleOpenLogin : null}
        onSyncNow={currentUser ? () => hydrateCloudForUser(currentUser.id) : null}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        
        {activeTab === 'tracker' && (
          <>
            {/* 1. Dashboard: Single Circle Chart + Attained & Remaining Macros */}
            <MacroDashboard
              currentDate={currentDate}
              targets={targets}
              consumed={consumed}
              remaining={remaining}
              excess={excess}
              mealSections={mealSections}
              onOpenGoals={() => setIsSettingsOpen(true)}
            />

            {/* Add Food Button directly below the Circle Chart box */}
            {!isChecklistOpen && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleOpenAddFoodChecklist}
                  className="inline-flex items-center gap-2 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-sm px-6 py-3 rounded-xl transition shadow-glow-lime"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add Food</span>
                </button>
              </div>
            )}

            {/* 2. Daily Diet Checklist (visible after clicking Add Food; hides on Submit) */}
            {isChecklistOpen && (
              <div ref={checklistRef}>
                <DailyDietChecklist
                  mealSections={mealSections}
                  onToggleComplete={handleToggleComplete}
                  onEditItem={handleEditItem}
                  onDeleteItem={handleDeleteItem}
                  onOpenAddFoodForSection={(sectionId) => {
                    setAddFoodTargetSectionId(sectionId);
                    setIsAddFoodOpen(true);
                  }}
                  onToggleAllInSection={handleToggleAllInSection}
                  onResetDayPlan={handleResetDayPlan}
                  onUpdateQuantity={handleUpdateQuantity}
                  onSubmitChecklist={handleSubmitChecklist}
                />
              </div>
            )}

            {/* 3. Editable Logged Foods Summary (shown after submitting foods so user can still edit anytime) */}
            {!isChecklistOpen && completedEntries.length > 0 && (
              <section className="rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 p-5 space-y-3 shadow-panel">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
                  <div>
                    <h3 className="font-bold text-base text-[#123C32] dark:text-[#F5F7F2]">
                      Logged Foods ({completedEntries.length})
                    </h3>
                    <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">
                      Edit portions, adjust macros, or reopen the checklist to add more foods
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenAddFoodChecklist}
                    className="px-3 py-1.5 rounded-xl bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent text-xs font-extrabold transition"
                  >
                    Add / Edit Meals
                  </button>
                </div>

                <div className="space-y-2.5">
                  {completedEntries.map(({ sectionId, item }) => (
                    <FoodItemRow
                      key={`${sectionId}_${item.id}`}
                      item={item}
                      sectionId={sectionId}
                      onToggleComplete={handleToggleComplete}
                      onEditItem={handleEditItem}
                      onDeleteItem={handleDeleteItem}
                      onUpdateQuantity={handleUpdateQuantity}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === 'food-management' && (
          /* Dedicated Food Database & Portions Management Page */
          <FoodManagementView
            customFoods={customFoods}
            favoriteIds={favoriteIds}
            onToggleFavorite={handleToggleFavorite}
            onOpenAddCustomModal={() => {
              setAddFoodTargetSectionId(mealSections[0]?.id);
              setIsAddFoodOpen(true);
            }}
            onEditFood={(food) => setEditBaseFoodContext(food)}
            onDuplicateFood={handleDuplicateFood}
            onDeleteCustomFood={handleDeleteCustomFood}
            onLogFoodDirectly={(food, qty) => {
              handleAddFoodQuick(food, qty);
              setActiveTab('tracker');
            }}
          />
        )}

        {activeTab === 'history' && (
          /* History & Analytics Tab */
          <HistoryView
            targets={targets}
            onSelectDate={(date) => {
              setCurrentDate(date);
              setActiveTab('tracker');
            }}
          />
        )}

      </main>

      {/* Footer */}
      {!isStandalone && (
        <footer className="border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 bg-[#F5F7F2] dark:bg-[#123C32] py-6 text-center text-xs text-[#123C32]/75 dark:text-[#F5F7F2]/75 transition-colors">
          <div className="max-w-7xl mx-auto px-4 flex items-center justify-between gap-2">
            <button
              onClick={() => setIsInstallModalOpen(true)}
              className="text-[#123C32] dark:text-[#C6FF4D] hover:opacity-80 font-semibold underline underline-offset-2 transition-opacity"
            >
              Install App Guide
            </button>
          </div>
        </footer>
      )}

      {/* Floating PWA Install Banner */}
      <PWAInstallBanner
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isStandalone={isStandalone}
      />

      {/* PWA Install Guide Modal */}
      <InstallGuideModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        onInstallClick={handleInstallClick}
        isInstallPromptAvailable={!!deferredPrompt}
      />

      {/* Modals */}
      <AddFoodModal
        isOpen={isAddFoodOpen}
        onClose={() => setIsAddFoodOpen(false)}
        mealSections={mealSections}
        targetSectionId={addFoodTargetSectionId}
        onAddFood={handleAddFood}
        customFoods={customFoods}
        onSaveCustomFood={handleSaveCustomFood}
      />

      <EditFoodModal
        isOpen={!!editFoodContext}
        onClose={() => setEditFoodContext(null)}
        sectionId={editFoodContext?.sectionId}
        item={editFoodContext?.item}
        onSaveItem={handleSaveEditedItem}
      />

      <EditBaseFoodModal
        isOpen={!!editBaseFoodContext}
        onClose={() => setEditBaseFoodContext(null)}
        food={editBaseFoodContext}
        onSaveBaseFood={(updated) => {
          handleSaveCustomFood(updated);
          setEditBaseFoodContext(null);
        }}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        targets={targets}
        onSaveTargets={handleSaveTargets}
        onDataImported={handleDataImported}
      />

    </div>
  );
}

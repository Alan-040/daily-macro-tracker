import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import LogoIntro from './components/LogoIntro';
import MacroDashboard from './components/Dashboard/MacroDashboard';
import DailyDietChecklist from './components/MealChecklist/DailyDietChecklist';
import FoodManagementView from './components/FoodManagement/FoodManagementView';
import HistoryView from './components/History/HistoryView';
import AddFoodModal from './components/MealChecklist/AddFoodModal';
import EditFoodModal from './components/MealChecklist/EditFoodModal';
import EditBaseFoodModal from './components/FoodManagement/EditBaseFoodModal';
import SettingsModal from './components/Settings/SettingsModal';
import InstallGuideModal from './components/PWA/InstallGuideModal';
import PWAInstallBanner from './components/PWA/PWAInstallBanner';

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
  calculateDayTotals, 
  calculateRemaining, 
  calculateExcess, 
  calculatePercentages, 
  evaluateTargetCompletion,
  recalculateItemNutrition 
} from './utils/macroCalculators';

export default function App() {
  const [currentDate, setCurrentDate] = useState(() => getTodayDateString());
  const [activeTab, setActiveTab] = useState('tracker'); // 'tracker' | 'food-management' | 'history'
  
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

  // Seed realistic historical logs on first launch
  useEffect(() => {
    seedInitialHistoryIfNeeded();
  }, []);

  // When currentDate changes, load that day's meal sections
  useEffect(() => {
    const data = getDayMealSections(currentDate);
    setMealSections(data);
  }, [currentDate]);

  // Refresh all state when backup is restored
  const handleDataImported = useCallback(() => {
    setTargets(getSavedTargets());
    setMealSections(getDayMealSections(currentDate));
    setCustomFoods(getCustomFoods());
    setFavoriteIds(getFavoriteIds());
  }, [currentDate]);

  // Save meal sections whenever they change for the current day
  const updateMealSections = useCallback((newSections) => {
    setMealSections(newSections);
    saveDayMealSections(currentDate, newSections);
  }, [currentDate]);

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
  }, [currentDate]);

  const handleSaveTargets = useCallback((newTargets) => {
    setTargets(newTargets);
    saveTargets(newTargets);
  }, []);

  const handleSaveCustomFood = useCallback((newFood) => {
    const updated = saveCustomFood(newFood);
    setCustomFoods(updated);
  }, []);

  const handleDeleteCustomFood = useCallback((foodId) => {
    const updated = deleteCustomFood(foodId);
    setCustomFoods(updated);
  }, []);

  const handleDuplicateFood = useCallback((food) => {
    const updated = duplicateFoodItem(food);
    setCustomFoods(updated);
  }, []);

  const handleToggleFavorite = useCallback((foodId) => {
    const updated = toggleFavoriteId(foodId);
    setFavoriteIds(updated);
  }, []);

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
        onOpenAddFoodGlobal={() => {
          setAddFoodTargetSectionId(mealSections[0]?.id);
          setIsAddFoodOpen(true);
        }}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        isStandalone={isStandalone}
        logoTargetRef={navbarLogoRef}
        introComplete={introComplete}
        theme={theme}
        onToggleTheme={handleToggleTheme}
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

            {/* 2. Daily Diet Checklist across 5 meals with inline + / - steppers */}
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
            />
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

import React from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  BarChart3, 
  CheckSquare, 
  Plus, 
  Database,
  Target,
  Smartphone,
  Download,
  Sun,
  Moon
} from 'lucide-react';
import { formatDisplayDate, isToday, addDays, getTodayDateString } from '../utils/dateUtils';

export default function Navbar({ 
  currentDate, 
  setCurrentDate, 
  activeTab, 
  setActiveTab, 
  onOpenSettings,
  onOpenAddFoodGlobal,
  onOpenInstallModal,
  isStandalone,
  logoTargetRef,
  introComplete = true,
  theme = 'dark',
  onToggleTheme
}) {
  const isCurrentDayToday = isToday(currentDate);

  const handlePrevDay = () => {
    setCurrentDate(addDays(currentDate, -1));
  };

  const handleNextDay = () => {
    setCurrentDate(addDays(currentDate, 1));
  };

  const handleGoToday = () => {
    setCurrentDate(getTodayDateString());
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F7F2]/95 dark:bg-[#123C32]/95 backdrop-blur-md border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-3">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('tracker')}
            className="flex items-center space-x-3 shrink-0 cursor-pointer group"
          >
            <div
              ref={logoTargetRef}
              className={`w-10 h-10 rounded-xl bg-[#123C32] border border-[#123C32]/25 dark:border-[#F5F7F2]/20 group-hover:border-[#C6FF4D] p-1 flex items-center justify-center transition-colors shadow-panel ${
                introComplete ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <img
                src="/macro-pulse-mark.png"
                alt="Macro Pulse Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-[#123C32] dark:text-[#F5F7F2]">
                  Macro{' '}
                  <span className="inline-block bg-[#123C32] text-[#C6FF4D] px-1.5 py-0.5 rounded-md dark:bg-transparent dark:p-0">
                    Pulse
                  </span>
                </span>
              </div>
              <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70 hidden sm:block">Daily Macro Tracker & Diet Checklist</p>
            </div>
          </div>

          {/* Date Navigation Widget (Active on Tracker Tab) */}
          <div className="flex items-center bg-[#123C32]/[0.06] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/20 dark:border-[#F5F7F2]/20 rounded-xl px-1.5 py-1 shadow-inner">
            <button
              onClick={handlePrevDay}
              title="Previous Day"
              className="p-1.5 text-[#123C32]/80 dark:text-[#F5F7F2]/80 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-2.5">
              <CalendarIcon className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D] shrink-0 hidden xs:block" />
              <input
                type="date"
                value={currentDate}
                onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-semibold text-[#123C32] dark:text-[#F5F7F2] border-none focus:outline-none cursor-pointer w-[115px] sm:w-[130px]"
              />
            </div>

            <button
              onClick={handleNextDay}
              title="Next Day"
              className="p-1.5 text-[#123C32]/80 dark:text-[#F5F7F2]/80 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isCurrentDayToday && (
              <button
                onClick={handleGoToday}
                className="ml-1 text-[11px] font-bold bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/20 px-2 py-1 rounded-lg transition"
              >
                Today
              </button>
            )}
          </div>

          {/* Navigation Tabs & Actions */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            <div className="hidden lg:flex bg-[#123C32]/[0.06] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 rounded-xl p-1 text-xs font-medium">
              <button
                onClick={() => setActiveTab('tracker')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'tracker'
                    ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm'
                    : 'text-[#123C32]/80 hover:text-[#123C32] hover:bg-[#123C32]/10 dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2] dark:hover:bg-[#F5F7F2]/10'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                Daily Tracker
              </button>
              <button
                onClick={() => setActiveTab('food-management')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'food-management'
                    ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm'
                    : 'text-[#123C32]/80 hover:text-[#123C32] hover:bg-[#123C32]/10 dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2] dark:hover:bg-[#F5F7F2]/10'
                }`}
              >
                <Database className="w-4 h-4" />
                Food Database
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'history'
                    ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm'
                    : 'text-[#123C32]/80 hover:text-[#123C32] hover:bg-[#123C32]/10 dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2] dark:hover:bg-[#F5F7F2]/10'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                History & Analytics
              </button>
            </div>

            {/* Install App button in Navbar (Requirements 1, 2, 3) */}
            {!isStandalone && (
              <button
                onClick={onOpenInstallModal}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 bg-[#123C32] text-[#F5F7F2] hover:opacity-90 dark:bg-[#F5F7F2] dark:hover:bg-[#F5F7F2]/90 dark:text-[#123C32] border border-[#123C32] dark:border-[#F5F7F2] rounded-xl transition text-xs font-bold"
                title="Install Daily Macro Tracker on Android or iOS"
              >
                <Download className="w-4 h-4" />
                <span className="hidden xl:inline">Install App</span>
              </button>
            )}

            {/* Quick Add Food Button */}
            <button
              onClick={onOpenAddFoodGlobal}
              className="flex items-center gap-1.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl transition shadow-glow-lime"
              title="Add food to today's log"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Add Food</span>
            </button>

            {/* Edit Goals button */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-[#123C32] hover:bg-[#123C32]/10 bg-[#123C32]/[0.06] border border-[#123C32]/20 dark:text-[#F5F7F2] dark:hover:text-[#C6FF4D] dark:bg-[#F5F7F2]/[0.08] dark:hover:bg-[#F5F7F2]/15 dark:border-[#F5F7F2]/20 rounded-xl transition text-xs font-bold"
              title="Edit Daily Macro & Nutrition Goals"
            >
              <Target className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D]" />
              <span className="hidden sm:inline">Edit Goals</span>
            </button>

            {/* Light / Dark Mode Toggle */}
            {onToggleTheme && (
              <button
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="p-2 rounded-xl bg-[#123C32]/[0.06] hover:bg-[#123C32]/15 text-[#123C32] border border-[#123C32]/20 dark:bg-[#F5F7F2]/[0.08] dark:hover:bg-[#F5F7F2]/15 dark:text-[#C6FF4D] dark:border-[#F5F7F2]/20 transition"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden border-t border-[#123C32]/15 dark:border-[#F5F7F2]/15 py-2 justify-around text-xs">
          <button
            onClick={() => setActiveTab('tracker')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'tracker' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Checklist
          </button>
          <button
            onClick={() => setActiveTab('food-management')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'food-management' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Database
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'history' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            History
          </button>
          {!isStandalone && (
            <button
              onClick={onOpenInstallModal}
              className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-[#C6FF4D] bg-[#123C32] dark:bg-[#F5F7F2]/10 font-bold border border-[#123C32] dark:border-[#C6FF4D]/35"
            >
              <Download className="w-3.5 h-3.5" />
              Install
            </button>
          )}
        </div>

      </div>
    </header>
  );
}

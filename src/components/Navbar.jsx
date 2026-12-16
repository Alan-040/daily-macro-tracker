import React from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Flame, 
  BarChart3, 
  CheckSquare, 
  Plus, 
  Database,
  Target,
  Smartphone,
  Download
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
  isStandalone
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
    <header className="sticky top-0 z-40 bg-[#0b0f19]/90 backdrop-blur-md border-b border-slate-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('tracker')}
            className="flex items-center space-x-3 shrink-0 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 p-0.5 flex items-center justify-center shadow-glow-green">
              <div className="w-full h-full bg-[#0b0f19] rounded-[10px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-emerald-400 fill-emerald-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-white">MACRO<span className="text-emerald-400">PULSE</span></span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full">
                  PWA Mobile App
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Daily Macro Tracker & Diet Checklist</p>
            </div>
          </div>

          {/* Date Navigation Widget (Active on Tracker Tab) */}
          <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-xl px-1.5 py-1 shadow-inner">
            <button
              onClick={handlePrevDay}
              title="Previous Day"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-2.5">
              <CalendarIcon className="w-4 h-4 text-emerald-400 shrink-0 hidden xs:block" />
              <input
                type="date"
                value={currentDate}
                onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium text-slate-200 border-none focus:outline-none cursor-pointer w-[120px] sm:w-[130px]"
              />
            </div>

            <button
              onClick={handleNextDay}
              title="Next Day"
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isCurrentDayToday && (
              <button
                onClick={handleGoToday}
                className="ml-1 text-[11px] font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-lg transition"
              >
                Today
              </button>
            )}
          </div>

          {/* Navigation Tabs & Actions */}
          <div className="flex items-center space-x-2">
            <div className="hidden lg:flex bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-medium">
              <button
                onClick={() => setActiveTab('tracker')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'tracker'
                    ? 'bg-emerald-500 text-black font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckSquare className="w-4 h-4" />
                Daily Tracker
              </button>
              <button
                onClick={() => setActiveTab('food-management')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'food-management'
                    ? 'bg-emerald-500 text-black font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Database className="w-4 h-4" />
                Food Database
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'history'
                    ? 'bg-emerald-500 text-black font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white'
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
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-teal-500/15 to-emerald-500/15 hover:from-teal-500/25 hover:to-emerald-500/25 text-emerald-300 border border-emerald-500/40 rounded-xl transition text-xs font-bold"
                title="Install Daily Macro Tracker on Android or iOS"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {/* Quick Add Food Button */}
            <button
              onClick={onOpenAddFoodGlobal}
              className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl transition shadow-glow-green"
              title="Add food to today's log"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Add Food</span>
            </button>

            {/* Edit Goals button */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-2 text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded-xl transition text-xs font-bold"
              title="Edit Daily Macro & Nutrition Goals"
            >
              <Target className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Edit Goals</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden border-t border-slate-800/60 py-2 justify-around text-xs">
          <button
            onClick={() => setActiveTab('tracker')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg ${
              activeTab === 'tracker' ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-slate-400'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Checklist
          </button>
          <button
            onClick={() => setActiveTab('food-management')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg ${
              activeTab === 'food-management' ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-slate-400'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Database
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 py-1 px-2 rounded-lg ${
              activeTab === 'history' ? 'text-emerald-400 font-bold bg-emerald-500/10' : 'text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            History
          </button>
          {!isStandalone && (
            <button
              onClick={onOpenInstallModal}
              className="flex items-center gap-1.5 py-1 px-2 rounded-lg text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20"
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

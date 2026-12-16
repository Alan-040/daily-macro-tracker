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
    <header className="sticky top-0 z-40 bg-[#123C32]/95 backdrop-blur-md border-b border-[#F5F7F2]/15 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setActiveTab('tracker')}
            className="flex items-center space-x-3 shrink-0 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-[#C6FF4D] p-0.5 flex items-center justify-center shadow-glow-lime">
              <div className="w-full h-full bg-[#123C32] rounded-[10px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-[#C6FF4D] fill-[#C6FF4D]" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold tracking-tight text-lg text-[#F5F7F2]">MACRO<span className="text-[#C6FF4D]">PULSE</span></span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-[#F5F7F2]/10 text-[#C6FF4D] border border-[#C6FF4D]/35 rounded-full">
                  PWA Mobile App
                </span>
              </div>
              <p className="text-xs text-[#F5F7F2]/70 hidden sm:block">Daily Macro Tracker & Diet Checklist</p>
            </div>
          </div>

          {/* Date Navigation Widget (Active on Tracker Tab) */}
          <div className="flex items-center bg-[#F5F7F2]/[0.08] border border-[#F5F7F2]/20 rounded-xl px-1.5 py-1 shadow-inner">
            <button
              onClick={handlePrevDay}
              title="Previous Day"
              className="p-1.5 text-[#F5F7F2]/80 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 px-2.5">
              <CalendarIcon className="w-4 h-4 text-[#C6FF4D] shrink-0 hidden xs:block" />
              <input
                type="date"
                value={currentDate}
                onChange={(e) => e.target.value && setCurrentDate(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-medium text-[#F5F7F2] border-none focus:outline-none cursor-pointer w-[120px] sm:w-[130px]"
              />
            </div>

            <button
              onClick={handleNextDay}
              title="Next Day"
              className="p-1.5 text-[#F5F7F2]/80 hover:text-[#123C32] hover:bg-[#C6FF4D] rounded-lg transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {!isCurrentDayToday && (
              <button
                onClick={handleGoToday}
                className="ml-1 text-[11px] font-bold bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] px-2 py-1 rounded-lg transition"
              >
                Today
              </button>
            )}
          </div>

          {/* Navigation Tabs & Actions */}
          <div className="flex items-center space-x-2">
            <div className="hidden lg:flex bg-[#F5F7F2]/[0.08] border border-[#F5F7F2]/15 rounded-xl p-1 text-xs font-medium">
              <button
                onClick={() => setActiveTab('tracker')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === 'tracker'
                    ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm'
                    : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2] hover:bg-[#F5F7F2]/10'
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
                    : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2] hover:bg-[#F5F7F2]/10'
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
                    : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2] hover:bg-[#F5F7F2]/10'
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
                className="flex items-center gap-1.5 px-3 py-2 bg-[#F5F7F2] hover:bg-[#F5F7F2]/90 text-[#123C32] border border-[#F5F7F2] rounded-xl transition text-xs font-bold"
                title="Install Daily Macro Tracker on Android or iOS"
              >
                <Download className="w-4 h-4 text-[#123C32]" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            {/* Quick Add Food Button */}
            <button
              onClick={onOpenAddFoodGlobal}
              className="flex items-center gap-1.5 bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] font-extrabold text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-xl transition shadow-glow-lime"
              title="Add food to today's log"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Add Food</span>
            </button>

            {/* Edit Goals button */}
            <button
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-2 text-[#F5F7F2] hover:text-[#C6FF4D] bg-[#F5F7F2]/[0.08] hover:bg-[#F5F7F2]/15 border border-[#F5F7F2]/20 rounded-xl transition text-xs font-bold"
              title="Edit Daily Macro & Nutrition Goals"
            >
              <Target className="w-4 h-4 text-[#C6FF4D]" />
              <span className="hidden sm:inline">Edit Goals</span>
            </button>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden border-t border-[#F5F7F2]/15 py-2 justify-around text-xs">
          <button
            onClick={() => setActiveTab('tracker')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'tracker' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2]'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Checklist
          </button>
          <button
            onClick={() => setActiveTab('food-management')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'food-management' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2]'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            Database
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 py-1 px-2.5 rounded-lg transition ${
              activeTab === 'history' ? 'bg-[#C6FF4D] text-[#123C32] font-bold' : 'text-[#F5F7F2]/80 hover:text-[#F5F7F2]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            History
          </button>
          {!isStandalone && (
            <button
              onClick={onOpenInstallModal}
              className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg text-[#C6FF4D] font-bold bg-[#F5F7F2]/10 border border-[#C6FF4D]/35"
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

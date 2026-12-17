import React, { useState } from 'react';
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  Award, 
  CheckCircle2, 
  Flame, 
  Beef, 
  Wheat, 
  Droplet,
  Apple,
  ExternalLink
} from 'lucide-react';
import { getPastDates, formatDisplayDate, getTodayDateString } from '../../utils/dateUtils';
import { getHistoryData } from '../../utils/storage';
import NutritionHeatmap from './NutritionHeatmap';

export default function HistoryView({ targets, onSelectDate }) {
  const [rangeMode, setRangeMode] = useState('7'); // '7' | '14' | '30'
  const todayStr = getTodayDateString();

  const daysCount = parseInt(rangeMode, 10);
  const pastDateList = getPastDates(daysCount, todayStr);
  const historyList = getHistoryData(pastDateList, targets);

  // Calculate statistics across days with data
  const trackedDays = historyList.filter(h => h.hasData);
  const totalDays = historyList.length;

  const avgCalories = trackedDays.length > 0 
    ? Math.round(trackedDays.reduce((acc, d) => acc + d.consumed.calories, 0) / trackedDays.length) 
    : 0;

  const avgProtein = trackedDays.length > 0 
    ? Math.round((trackedDays.reduce((acc, d) => acc + d.consumed.protein, 0) / trackedDays.length) * 10) / 10 
    : 0;

  const avgFiber = trackedDays.length > 0 
    ? Math.round((trackedDays.reduce((acc, d) => acc + (d.consumed.fiber || 0), 0) / trackedDays.length) * 10) / 10 
    : 0;

  const fullyHitDays = trackedDays.filter(d => d.percentages.calories >= 95 && d.percentages.protein >= 95).length;
  const adherenceRate = totalDays > 0 ? Math.round((fullyHitDays / totalDays) * 100) : 0;

  // Maximum calories for chart scaling
  const maxCalorieValue = Math.max(targets.calories * 1.25, ...historyList.map(h => h.consumed.calories), 2600);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] uppercase tracking-widest mb-1">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Progress Analytics</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#123C32] dark:text-[#F5F7F2] tracking-tight">Nutrition & Macro History</h2>
          <p className="text-xs text-[#123C32]/75 dark:text-[#F5F7F2]/75">Track muscle synthesis consistency, adherence trends, and past logs</p>
        </div>

        {/* Range Selector */}
        <div className="flex bg-[#123C32]/[0.06] dark:bg-[#F5F7F2]/[0.08] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 rounded-xl p-1 text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setRangeMode('7')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '7' ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setRangeMode('14')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '14' ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            Last 14 Days
          </button>
          <button
            onClick={() => setRangeMode('30')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '30' ? 'bg-[#C6FF4D] text-[#123C32] font-bold shadow-sm' : 'text-[#123C32]/80 hover:text-[#123C32] dark:text-[#F5F7F2]/80 dark:hover:text-[#F5F7F2]'
            }`}
          >
            Last 30 Days
          </button>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15">
          <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase tracking-wider block mb-1">Average Calories</span>
          <div className="text-xl sm:text-2xl font-black">
            {avgCalories.toLocaleString()} <span className="text-xs text-[#F5F7F2]/70 dark:text-[#123C32]/70 font-normal">kcal/day</span>
          </div>
          <span className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 block">Target: {targets.calories.toLocaleString()} kcal</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15">
          <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase tracking-wider block mb-1">Average Protein</span>
          <div className="text-xl sm:text-2xl font-black">
            {avgProtein} <span className="text-xs text-[#F5F7F2]/70 dark:text-[#123C32]/70 font-normal">g/day</span>
          </div>
          <span className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 block">Target: {targets.protein}g</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] dark:border-[#123C32]/15">
          <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase tracking-wider block mb-1">Average Fiber</span>
          <div className="text-xl sm:text-2xl font-black">
            {avgFiber} <span className="text-xs text-[#F5F7F2]/70 dark:text-[#123C32]/70 font-normal">g/day</span>
          </div>
          <span className="text-[10px] text-[#F5F7F2]/65 dark:text-[#123C32]/65 mt-1 block">Target: {targets.fiber || 30}g</span>
        </div>

        <div className="p-4 rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 border-[#C6FF4D]">
          <span className="text-[10px] font-bold text-[#F5F7F2]/75 dark:text-[#123C32]/70 uppercase tracking-wider block mb-1">Adherence Score</span>
          <div className="inline-block text-xl sm:text-2xl font-black text-[#123C32] bg-[#C6FF4D] px-2 py-0.5 rounded-lg">
            {adherenceRate}%
          </div>
          <span className="text-[10px] text-[#F5F7F2]/75 dark:text-[#123C32]/70 mt-1 block font-medium">{fullyHitDays} / {totalDays} days on target</span>
        </div>

      </div>

      {/* Progress Trend Chart */}
      <div className="p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#123C32] dark:text-[#C6FF4D]" />
            <h3 className="font-bold text-base text-[#123C32] dark:text-[#F5F7F2]">Daily Calorie Intake Trend</h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-[#123C32] dark:text-[#F5F7F2]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C6FF4D] border border-[#123C32]/30 dark:border-transparent"></span> Hit Target
            </span>
            <span className="flex items-center gap-1.5 text-[#123C32] dark:text-[#F5F7F2]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#123C32]/40 dark:bg-[#F5F7F2]"></span> In Progress
            </span>
            <span className="flex items-center gap-1.5 text-[#123C32] dark:text-[#C6FF4D] border-l border-[#123C32]/20 dark:border-[#F5F7F2]/20 pl-3 hidden sm:flex">
              <span className="w-3 h-0.5 bg-[#123C32] dark:bg-[#C6FF4D]"></span> Target ({targets.calories} kcal)
            </span>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4 pb-2">
          <div className="h-56 flex items-end gap-2 sm:gap-4 relative px-1">
            {/* Target line across chart */}
            <div 
              className="absolute left-0 right-0 border-b border-dashed border-[#123C32]/65 dark:border-[#C6FF4D]/80 z-10 pointer-events-none flex items-center justify-end pr-2"
              style={{ bottom: `${(targets.calories / maxCalorieValue) * 100}%` }}
            >
              <span className="text-[10px] font-mono font-bold text-[#123C32] bg-[#C6FF4D] border border-[#123C32]/25 dark:border-transparent px-1.5 py-0.5 rounded">
                Target: {targets.calories} kcal
              </span>
            </div>

            {/* Bars for each day */}
            {historyList.map((dayData) => {
              const calPct = Math.min(100, Math.round((dayData.consumed.calories / maxCalorieValue) * 100));
              const isHit = dayData.consumed.calories >= targets.calories * 0.95;
              const isSelectedDay = dayData.date === todayStr;
              const [, m, d] = dayData.date.split('-');
              const dayLabel = `${parseInt(m, 10)}/${parseInt(d, 10)}`;

              return (
                <div 
                  key={dayData.date}
                  onClick={() => onSelectDate(dayData.date)}
                  className="flex-1 flex flex-col items-center h-full justify-end cursor-pointer group relative"
                >
                  {/* Tooltip on hover */}
                  <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition pointer-events-none z-30 bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border border-[#123C32] px-2.5 py-1.5 rounded-xl shadow-xl text-center whitespace-nowrap">
                    <div className="text-[11px] font-bold">{dayData.date}</div>
                    <div className="text-[10px] font-mono font-semibold text-[#C6FF4D] dark:text-[#123C32]/80">
                      {dayData.consumed.calories} kcal • {dayData.consumed.protein}g P • {dayData.consumed.fiber || 0}g Fib
                    </div>
                  </div>

                  {/* The bar */}
                  <div className="w-full max-w-[42px] bg-[#123C32] rounded-t-lg overflow-hidden flex flex-col justify-end p-0.5 border border-[#123C32] dark:border-[#F5F7F2]/20 group-hover:border-[#C6FF4D] transition">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        dayData.consumed.calories === 0
                          ? 'h-1 bg-[#F5F7F2]/20'
                          : isHit
                          ? 'bg-[#C6FF4D] shadow-glow-lime'
                          : 'bg-[#F5F7F2]/85'
                      }`}
                      style={{ height: `${calPct}%`, minHeight: dayData.consumed.calories > 0 ? '6px' : '0' }}
                    />
                  </div>

                  {/* Day label */}
                  <span className={`text-[10px] sm:text-xs font-mono mt-2 transition ${
                    isSelectedDay
                      ? 'bg-[#C6FF4D] text-[#123C32] px-1 rounded font-bold dark:bg-transparent dark:text-[#C6FF4D] dark:p-0'
                      : 'text-[#123C32]/75 group-hover:text-[#123C32] dark:text-[#F5F7F2]/75 dark:group-hover:text-[#F5F7F2]'
                  }`}>
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 text-center">
          Click any day to open and inspect that day's checklist in the tracker.
        </p>
      </div>

      {/* 12-Month Consistency Activity Heatmap */}
      <NutritionHeatmap targets={targets} onSelectDate={onSelectDate} />

      {/* Detailed History Table with 5 Macros (Cal, Protein, Carbs, Fat, Fiber) */}
      <div className="rounded-2xl bg-[#F5F7F2] text-[#123C32] border border-[#123C32]/20 dark:border-[#F5F7F2]/25 overflow-hidden shadow-panel">
        <div className="p-4 sm:p-5 bg-[#123C32] border-b border-[#123C32] dark:border-[#F5F7F2]/15 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#C6FF4D]" />
            <h3 className="font-bold text-base text-[#F5F7F2]">Daily Macro Log History</h3>
          </div>
          <span className="text-xs text-[#F5F7F2]/75">{historyList.length} days displayed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#123C32]/10 border-b border-[#123C32]/15 text-[11px] uppercase font-bold text-[#123C32]/75 tracking-wider">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Calories</th>
                <th className="py-3 px-4">Protein</th>
                <th className="py-3 px-4">Carbs</th>
                <th className="py-3 px-4">Fat</th>
                <th className="py-3 px-4">Fiber</th>
                <th className="py-3 px-4">Target Completion</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#123C32]/15 font-mono">
              {historyList.map((day) => {
                const isTargetAchieved = day.percentages.calories >= 100 && day.percentages.protein >= 100;
                return (
                  <tr 
                    key={day.date}
                    className="hover:bg-[#123C32]/[0.05] transition"
                  >
                    <td className="py-3.5 px-4 font-sans font-semibold text-[#123C32] whitespace-nowrap">
                      {formatDisplayDate(day.date)}
                    </td>

                    <td className="py-3.5 px-4 text-[#123C32]">
                      <strong>{day.consumed.calories}</strong> <span className="text-[10px] text-[#123C32]/65">/ {day.targets.calories}</span>
                    </td>

                    <td className="py-3.5 px-4 text-[#123C32]">
                      <strong>{day.consumed.protein}g</strong> <span className="text-[10px] text-[#123C32]/65">/ {day.targets.protein}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-[#123C32]">
                      <strong>{day.consumed.carbs}g</strong> <span className="text-[10px] text-[#123C32]/65">/ {day.targets.carbs}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-[#123C32]">
                      <strong>{day.consumed.fat}g</strong> <span className="text-[10px] text-[#123C32]/65">/ {day.targets.fat}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-[#123C32]">
                      <strong>{day.consumed.fiber || 0}g</strong> <span className="text-[10px] text-[#123C32]/65">/ {day.targets.fiber || 30}g</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2.5 bg-[#123C32] rounded-full overflow-hidden p-0.5">
                          <div 
                            className={`h-full rounded-full ${
                              isTargetAchieved ? 'bg-[#C6FF4D]' : 'bg-[#F5F7F2]'
                            }`}
                            style={{ width: `${Math.min(100, day.percentages.calories)}%` }}
                          />
                        </div>
                        <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                          isTargetAchieved ? 'bg-[#C6FF4D] text-[#123C32]' : 'text-[#123C32]'
                        }`}>
                          {day.percentages.calories}%
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-sans">
                      <button
                        onClick={() => onSelectDate(day.date)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-[#123C32] hover:bg-[#C6FF4D] text-[#C6FF4D] hover:text-[#123C32] transition"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

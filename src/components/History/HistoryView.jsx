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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-[#121c2e] border border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-widest mb-1">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Progress Analytics</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Nutrition & Macro History</h2>
          <p className="text-xs text-slate-400">Track muscle synthesis consistency, adherence trends, and past logs</p>
        </div>

        {/* Range Selector */}
        <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setRangeMode('7')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '7' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setRangeMode('14')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '14' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Last 14 Days
          </button>
          <button
            onClick={() => setRangeMode('30')}
            className={`px-3 py-1.5 rounded-lg transition ${
              rangeMode === '30' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Last 30 Days
          </button>
        </div>
      </div>

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#141d30] to-[#0d1424] border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Average Calories</span>
          <div className="text-xl sm:text-2xl font-black text-amber-400">
            {avgCalories.toLocaleString()} <span className="text-xs text-slate-400 font-normal">kcal/day</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Target: {targets.calories.toLocaleString()} kcal</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#141d30] to-[#0d1424] border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Average Protein</span>
          <div className="text-xl sm:text-2xl font-black text-rose-400">
            {avgProtein} <span className="text-xs text-slate-400 font-normal">g/day</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Target: {targets.protein}g</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#141d30] to-[#0d1424] border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Average Fiber</span>
          <div className="text-xl sm:text-2xl font-black text-emerald-400">
            {avgFiber} <span className="text-xs text-slate-400 font-normal">g/day</span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Target: {targets.fiber || 30}g</span>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#141d30] to-[#0d1424] border border-slate-800">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Adherence Score</span>
          <div className="text-xl sm:text-2xl font-black text-cyan-400">
            {adherenceRate}%
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">{fullyHitDays} / {totalDays} days on target</span>
        </div>

      </div>

      {/* Progress Trend Chart */}
      <div className="p-5 rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-white">Daily Calorie Intake Trend</h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Hit Target
            </span>
            <span className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> In Progress
            </span>
            <span className="flex items-center gap-1.5 text-slate-400 border-l border-slate-700 pl-3 hidden sm:flex">
              <span className="w-3 h-0.5 bg-red-400/80"></span> Target ({targets.calories} kcal)
            </span>
          </div>
        </div>

        {/* Visual Bar Chart */}
        <div className="pt-4 pb-2">
          <div className="h-56 flex items-end gap-2 sm:gap-4 relative px-1">
            {/* Target line across chart */}
            <div 
              className="absolute left-0 right-0 border-b border-dashed border-red-500/40 z-10 pointer-events-none flex items-center justify-end pr-2"
              style={{ bottom: `${(targets.calories / maxCalorieValue) * 100}%` }}
            >
              <span className="text-[10px] font-mono text-red-400/80 bg-slate-900/90 px-1 py-0.5 rounded border border-red-500/20">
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
                  <div className="absolute -top-14 opacity-0 group-hover:opacity-100 transition pointer-events-none z-30 bg-slate-950 border border-slate-700 px-2.5 py-1.5 rounded-xl shadow-xl text-center whitespace-nowrap">
                    <div className="text-[11px] font-bold text-white">{dayData.date}</div>
                    <div className="text-[10px] font-mono text-amber-400">
                      {dayData.consumed.calories} kcal • {dayData.consumed.protein}g P • {dayData.consumed.fiber || 0}g Fib
                    </div>
                  </div>

                  {/* The bar */}
                  <div className="w-full max-w-[42px] bg-slate-900/80 rounded-t-lg overflow-hidden flex flex-col justify-end p-0.5 border border-slate-800 group-hover:border-slate-600 transition">
                    <div
                      className={`w-full rounded-t-md transition-all duration-500 ${
                        dayData.consumed.calories === 0
                          ? 'h-1 bg-slate-800'
                          : isHit
                          ? 'bg-gradient-to-t from-emerald-600 to-teal-400 shadow-glow-green'
                          : 'bg-gradient-to-t from-amber-600 to-orange-400'
                      }`}
                      style={{ height: `${calPct}%`, minHeight: dayData.consumed.calories > 0 ? '6px' : '0' }}
                    />
                  </div>

                  {/* Day label */}
                  <span className={`text-[10px] sm:text-xs font-mono mt-2 transition ${
                    isSelectedDay ? 'text-emerald-400 font-bold' : 'text-slate-400 group-hover:text-white'
                  }`}>
                    {dayLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-slate-500 text-center">
          Click any day to open and inspect that day's checklist in the tracker.
        </p>
      </div>

      {/* Detailed History Table with 5 Macros (Cal, Protein, Carbs, Fat, Fiber) */}
      <div className="rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 overflow-hidden shadow-lg">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-base text-white">Daily Macro Log History</h3>
          </div>
          <span className="text-xs text-slate-400">{historyList.length} days displayed</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-900/60 border-b border-slate-800 text-[11px] uppercase font-bold text-slate-400 tracking-wider">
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
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {historyList.map((day) => {
                const isTargetAchieved = day.percentages.calories >= 100 && day.percentages.protein >= 100;
                return (
                  <tr 
                    key={day.date}
                    className="hover:bg-slate-800/40 transition"
                  >
                    <td className="py-3.5 px-4 font-sans font-semibold text-white whitespace-nowrap">
                      {formatDisplayDate(day.date)}
                    </td>

                    <td className="py-3.5 px-4 text-amber-400">
                      <strong>{day.consumed.calories}</strong> <span className="text-[10px] text-slate-500">/ {day.targets.calories}</span>
                    </td>

                    <td className="py-3.5 px-4 text-rose-400">
                      <strong>{day.consumed.protein}g</strong> <span className="text-[10px] text-slate-500">/ {day.targets.protein}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-sky-400">
                      <strong>{day.consumed.carbs}g</strong> <span className="text-[10px] text-slate-500">/ {day.targets.carbs}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-yellow-400">
                      <strong>{day.consumed.fat}g</strong> <span className="text-[10px] text-slate-500">/ {day.targets.fat}g</span>
                    </td>

                    <td className="py-3.5 px-4 text-emerald-400">
                      <strong>{day.consumed.fiber || 0}g</strong> <span className="text-[10px] text-slate-500">/ {day.targets.fiber || 30}g</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className={`h-full rounded-full ${
                              isTargetAchieved ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${Math.min(100, day.percentages.calories)}%` }}
                          />
                        </div>
                        <span className={`text-[11px] font-bold ${
                          isTargetAchieved ? 'text-emerald-400' : 'text-slate-300'
                        }`}>
                          {day.percentages.calories}%
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-sans">
                      <button
                        onClick={() => onSelectDate(day.date)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-slate-700 transition"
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

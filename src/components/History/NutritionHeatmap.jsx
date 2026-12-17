import React, { useMemo, useState } from 'react';
import { Flame, CalendarDays } from 'lucide-react';
import { addDays, formatDisplayDate, getTodayDateString } from '../../utils/dateUtils';
import { getHistoryData } from '../../utils/storage';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getIntensityLevel(dayData) {
  if (!dayData || !dayData.hasData || dayData.consumed.calories <= 0) return 0;
  const pct = dayData.percentages?.calories || 0;
  if (pct >= 95) return 4;
  if (pct >= 75) return 3;
  if (pct >= 40) return 2;
  return 1;
}

export default function NutritionHeatmap({ targets, onSelectDate }) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const todayStr = getTodayDateString();

  const { monthBlocks, activeDaysCount, currentStreak, maxStreak } = useMemo(() => {
    const startStr = addDays(todayStr, -364);

    // Collect all 365 trailing dates
    const allDates = [];
    for (let i = 0; i <= 364; i++) {
      allDates.push(addDays(startStr, i));
    }

    const historyRows = getHistoryData(allDates, targets);
    const dataMap = new Map();
    historyRows.forEach((row) => {
      dataMap.set(row.date, row);
    });

    // Compute active day count & streaks
    let activeCount = 0;
    let runningStreak = 0;
    let bestStreak = 0;
    allDates.forEach((d) => {
      const row = dataMap.get(d);
      const active = !!(row && row.hasData && row.consumed.calories > 0);
      if (active) {
        activeCount += 1;
        runningStreak += 1;
        if (runningStreak > bestStreak) bestStreak = runningStreak;
      } else {
        runningStreak = 0;
      }
    });

    // Current streak ending today (or yesterday if today isn't logged yet)
    let streakNow = 0;
    for (let i = allDates.length - 1; i >= 0; i--) {
      const row = dataMap.get(allDates[i]);
      const active = !!(row && row.hasData && row.consumed.calories > 0);
      if (active) {
        streakNow += 1;
      } else if (i === allDates.length - 1) {
        continue;
      } else {
        break;
      }
    }

    // Group into month blocks (matching Dec Jan Feb ... Dec layout)
    const blocks = [];
    let currentKey = null;
    let currentBlock = null;

    allDates.forEach((dateStr) => {
      const [y, m, d] = dateStr.split('-').map(Number);
      const key = `${y}-${m}`;
      if (key !== currentKey) {
        currentKey = key;
        const firstDateObj = new Date(y, m - 1, d);
        const leadingBlanks = firstDateObj.getDay(); // 0=Sun .. 6=Sat
        currentBlock = {
          key,
          label: MONTH_SHORT[m - 1],
          cells: Array.from({ length: leadingBlanks }, (_, idx) => ({
            type: 'blank',
            key: `blank_${key}_${idx}`
          }))
        };
        blocks.push(currentBlock);
      }

      const row = dataMap.get(dateStr);
      currentBlock.cells.push({
        type: 'day',
        key: dateStr,
        date: dateStr,
        data: row,
        level: getIntensityLevel(row)
      });
    });

    return {
      monthBlocks: blocks,
      activeDaysCount: activeCount,
      currentStreak: streakNow,
      maxStreak: bestStreak
    };
  }, [todayStr, targets]);

  const levelClasses = {
    0: 'bg-[#123C32]/10 dark:bg-[#F5F7F2]/10 border border-[#123C32]/10 dark:border-[#F5F7F2]/10',
    1: 'bg-[#123C32]/30 dark:bg-[#C6FF4D]/30 border border-[#123C32]/25 dark:border-[#C6FF4D]/30',
    2: 'bg-[#123C32]/55 dark:bg-[#C6FF4D]/55 border border-[#123C32]/40 dark:border-[#C6FF4D]/50',
    3: 'bg-[#123C32]/85 dark:bg-[#C6FF4D]/80 border border-[#123C32] dark:border-[#C6FF4D]/80',
    4: 'bg-[#C6FF4D] border border-[#123C32] dark:border-[#C6FF4D]'
  };

  return (
    <div className="p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 space-y-4">
      {/* Header Row: Active Days + Streak + Live Hover Inspection */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[#123C32] dark:text-[#F5F7F2]">
              {activeDaysCount} active {activeDaysCount === 1 ? 'day' : 'days'} in the past year
            </h3>
            <p className="text-[11px] text-[#123C32]/70 dark:text-[#F5F7F2]/70">
              {hoveredDay
                ? `${formatDisplayDate(hoveredDay.date)} • ${hoveredDay.data?.consumed.calories || 0} kcal (${hoveredDay.data?.percentages.calories || 0}%) • ${hoveredDay.data?.consumed.protein || 0}g P`
                : 'Hover any square to inspect intake or click to open that day'}
            </p>
          </div>
        </div>

        {/* Streak & Intensity Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#123C32]/80 dark:text-[#F5F7F2]/80">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] text-[11px] font-bold">
            <Flame className="w-3.5 h-3.5 text-[#C6FF4D] dark:text-[#123C32]" />
            Max streak: {maxStreak}d
          </span>
          <span className="text-[11px] font-semibold">
            Current: <strong className="text-[#123C32] dark:text-[#C6FF4D]">{currentStreak}d</strong>
          </span>
        </div>
      </div>

      {/* 12-Month Calendar Grid (Grouped by Month Columns, 7 Rows Sun-Sat) */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-flex items-start gap-2.5 min-w-full justify-between">
          {monthBlocks.map((block) => (
            <div key={block.key} className="flex flex-col items-center shrink-0">
              <div className="grid grid-rows-7 grid-flow-col gap-[3px]">
                {block.cells.map((cell) => {
                  if (cell.type === 'blank') {
                    return <div key={cell.key} className="w-3 h-3 sm:w-3.5 sm:h-3.5" />;
                  }

                  const isSelectedToday = cell.date === todayStr;
                  const cals = cell.data?.consumed.calories || 0;
                  const pct = cell.data?.percentages.calories || 0;

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      onClick={() => onSelectDate && onSelectDate(cell.date)}
                      onMouseEnter={() => setHoveredDay(cell)}
                      onMouseLeave={() => setHoveredDay(null)}
                      title={`${cell.date}: ${cals} kcal (${pct}%)`}
                      aria-label={`${cell.date}: ${cals} kcal (${pct}%)`}
                      className={`w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-[3px] transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#C6FF4D] ${
                        levelClasses[cell.level]
                      } ${isSelectedToday ? 'ring-1 ring-[#123C32] dark:ring-[#F5F7F2]' : ''}`}
                    />
                  );
                })}
              </div>
              <span className="mt-2 text-[11px] font-medium text-[#123C32]/70 dark:text-[#F5F7F2]/70">
                {block.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Legend */}
      <div className="flex items-center justify-between text-[11px] text-[#123C32]/65 dark:text-[#F5F7F2]/65 pt-1">
        <span>Click any day tile to open its food log</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className={`w-3 h-3 rounded-[3px] ${levelClasses[lvl]}`}
              title={`Level ${lvl}`}
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

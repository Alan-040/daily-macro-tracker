import React, { useState } from 'react';
import { Calendar, CheckCircle2, AlertTriangle, Flame, Beef, Wheat, Droplet, Apple } from 'lucide-react';
import { formatDisplayDate } from '../../utils/dateUtils';

export default function MacroDashboard({
  currentDate,
  targets,
  consumed,
  remaining,
  mealSections,
  onOpenGoals
}) {
  const [hoveredKey, setHoveredKey] = useState(null);

  const caloriePercentage = targets.calories > 0 ? Math.round((consumed.calories / targets.calories) * 100) : 0;

  // Calculate completed food item count
  let totalItems = 0;
  let completedItems = 0;
  mealSections.forEach(section => {
    (section.items || []).forEach(item => {
      totalItems += 1;
      if (item.completed) completedItems += 1;
    });
  });

  // Concentric circular chart definitions across all 5 nutrients (3-colour palette)
  const macroMetrics = [
    {
      key: 'calories',
      title: 'Calories',
      icon: Flame,
      consumed: consumed.calories,
      target: targets.calories,
      remaining: remaining.calories,
      unit: 'kcal',
      isCalorie: true,
      radius: 104,
      stroke: '#C6FF4D',
      swatchBg: 'bg-[#C6FF4D]'
    },
    {
      key: 'protein',
      title: 'Protein',
      icon: Beef,
      consumed: consumed.protein,
      target: targets.protein,
      remaining: remaining.protein,
      unit: 'g',
      radius: 90,
      stroke: '#F5F7F2',
      swatchBg: 'bg-[#F5F7F2]'
    },
    {
      key: 'carbs',
      title: 'Carbohydrates',
      icon: Wheat,
      consumed: consumed.carbs,
      target: targets.carbs,
      remaining: remaining.carbs,
      unit: 'g',
      radius: 76,
      stroke: 'rgba(198, 255, 77, 0.72)',
      swatchBg: 'bg-[#C6FF4D]/75'
    },
    {
      key: 'fat',
      title: 'Fats',
      icon: Droplet,
      consumed: consumed.fat,
      target: targets.fat,
      remaining: remaining.fat,
      unit: 'g',
      radius: 62,
      stroke: 'rgba(245, 247, 242, 0.65)',
      swatchBg: 'bg-[#F5F7F2]/65'
    },
    {
      key: 'fiber',
      title: 'Dietary Fiber',
      icon: Apple,
      consumed: consumed.fiber || 0,
      target: targets.fiber || 30,
      remaining: remaining.fiber || 0,
      unit: 'g',
      radius: 48,
      stroke: 'rgba(198, 255, 77, 0.45)',
      swatchBg: 'bg-[#C6FF4D]/45'
    }
  ].map((m) => {
    const pct = m.target > 0 ? Math.round((m.consumed / m.target) * 100) : 0;
    const isCompleted = m.consumed >= m.target;
    const isOver = m.consumed > m.target;
    const overAmount = isOver
      ? (m.isCalorie ? m.consumed - m.target : Math.round((m.consumed - m.target) * 10) / 10)
      : 0;
    const clampedPct = Math.min(100, Math.max(0, pct));
    const circumference = 2 * Math.PI * m.radius;
    const dashOffset = circumference - (clampedPct / 100) * circumference;

    return {
      ...m,
      pct,
      isCompleted,
      isOver,
      overAmount,
      circumference,
      dashOffset
    };
  });

  const activeMetric = macroMetrics.find((m) => m.key === hoveredKey);

  return (
    <section className="mb-8 space-y-5">
      {/* Date & Overview Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 transition-colors">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#123C32] dark:text-[#C6FF4D] uppercase tracking-widest">
            <Calendar className="w-3.5 h-3.5" />
            <span>Daily Nutrition Target Overview</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123C32] dark:text-[#F5F7F2] tracking-tight">
            {formatDisplayDate(currentDate)}
          </h2>
          <p className="text-sm text-[#123C32]/75 dark:text-[#F5F7F2]/80">
            Targeting{' '}
            <span className="inline-block bg-[#C6FF4D] text-[#123C32] px-1.5 py-0.5 rounded font-bold dark:bg-transparent dark:text-[#C6FF4D] dark:p-0 dark:font-semibold">
              {targets.calories.toLocaleString()} kcal
            </span>
            , <span className="text-[#123C32] dark:text-[#F5F7F2] font-semibold">{targets.protein}g protein</span>, and{' '}
            <span className="text-[#123C32] dark:text-[#C6FF4D] font-semibold">{targets.fiber || 30}g fiber</span> for muscle synthesis & digestion.
          </p>
        </div>

        {/* Quick summary chips & Edit Goals Shortcut */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-2 rounded-xl bg-[#123C32] text-[#F5F7F2] border border-[#123C32] dark:bg-[#F5F7F2] dark:text-[#123C32] dark:border-[#123C32]/15 text-xs">
            <span className="text-[#F5F7F2]/75 dark:text-[#123C32]/70 block text-[10px] uppercase font-bold">Planned Foods</span>
            <span className="font-bold text-sm">{completedItems} / {totalItems} completed</span>
          </div>
          <div className="px-3 py-2 rounded-xl bg-[#123C32] text-[#F5F7F2] border border-[#123C32] dark:bg-[#F5F7F2] dark:text-[#123C32] dark:border-[#123C32]/15 text-xs">
            <span className="text-[#F5F7F2]/75 dark:text-[#123C32]/70 block text-[10px] uppercase font-bold">Calorie Pace</span>
            <span className="font-extrabold text-sm text-[#C6FF4D] dark:text-[#123C32]">
              {caloriePercentage}% Achieved
            </span>
          </div>
          {onOpenGoals && (
            <button
              onClick={onOpenGoals}
              className="px-3.5 py-2.5 rounded-xl bg-[#C6FF4D] hover:bg-[#C6FF4D]/90 text-[#123C32] border border-[#123C32]/25 dark:border-transparent text-xs font-extrabold transition flex items-center gap-1.5 shadow-glow-lime"
            >
              <span>Edit Goals</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Single Circle Chart (Left) + Attained & Remaining Summary (Right) */}
      <div className="rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/25 dark:border-[#F5F7F2]/15 p-5 sm:p-6 shadow-panel transition-colors">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Left: Single Concentric Multi-Ring Circle Chart for All 5 Macros */}
          <div className="md:col-span-5 flex flex-col items-center justify-center">
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center">
              <svg
                viewBox="0 0 240 240"
                className="w-full h-full -rotate-90 transform"
                role="img"
                aria-label="Daily Macro Completion Circle Chart"
              >
                {macroMetrics.map((m) => {
                  const isDimmed = hoveredKey && hoveredKey !== m.key;
                  return (
                    <g
                      key={m.key}
                      style={{ opacity: isDimmed ? 0.35 : 1, transition: 'opacity 200ms ease' }}
                    >
                      {/* Ring Track */}
                      <circle
                        cx="120"
                        cy="120"
                        r={m.radius}
                        fill="none"
                        stroke="rgba(245, 247, 242, 0.14)"
                        strokeWidth="9"
                      />
                      {/* Active Macro Arc */}
                      <circle
                        cx="120"
                        cy="120"
                        r={m.radius}
                        fill="none"
                        stroke={m.stroke}
                        strokeWidth={hoveredKey === m.key ? '10.5' : '9'}
                        strokeLinecap="round"
                        strokeDasharray={m.circumference}
                        strokeDashoffset={m.dashOffset}
                        style={{
                          transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 200ms ease'
                        }}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Center Circle Readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#F5F7F2]/70">
                  {activeMetric ? activeMetric.title : 'Calories'}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#C6FF4D] font-mono leading-tight">
                  {activeMetric ? activeMetric.pct : caloriePercentage}%
                </span>
                <span className="text-[11px] font-mono text-[#F5F7F2]/80">
                  {activeMetric
                    ? `${activeMetric.consumed.toLocaleString()} / ${activeMetric.target.toLocaleString()} ${activeMetric.unit}`
                    : `${consumed.calories.toLocaleString()} kcal`}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Clean Attained & Remaining Rows for All 5 Macros */}
          <div className="md:col-span-7 space-y-2.5">
            {macroMetrics.map((m) => {
              const MacroIcon = m.icon;
              return (
              <div
                key={m.key}
                onMouseEnter={() => setHoveredKey(m.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#F5F7F2]/[0.08] dark:bg-[#F5F7F2] border border-[#F5F7F2]/15 dark:border-[#123C32]/15 hover:border-[#C6FF4D] transition cursor-default"
              >
                {/* Ring Dot + Small Macro Symbol & Word */}
                <div className="flex items-center gap-2.5 min-w-[155px]">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 border border-[#F5F7F2]/40 dark:border-[#123C32]/30 ${m.swatchBg}`}
                  />
                  <span className="p-1 rounded-md bg-[#C6FF4D] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D] shrink-0">
                    <MacroIcon className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-sm font-bold text-[#F5F7F2] dark:text-[#123C32]">
                    {m.title}
                  </span>
                </div>

                {/* Attained / Target & Remaining */}
                <div className="flex items-center gap-4 sm:gap-6 ml-auto text-right font-mono">
                  <div>
                    <div className="text-sm font-black text-[#F5F7F2] dark:text-[#123C32]">
                      {m.consumed.toLocaleString()}{' '}
                      <span className="text-xs font-medium text-[#F5F7F2]/70 dark:text-[#123C32]/65">
                        / {m.target.toLocaleString()} {m.unit}
                      </span>
                    </div>
                    <div className="text-[11px] font-sans text-[#F5F7F2]/75 dark:text-[#123C32]/75">
                      {m.isOver ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#C6FF4D] dark:text-[#123C32]">
                          <AlertTriangle className="w-3 h-3" />
                          +{m.overAmount} {m.unit} over
                        </span>
                      ) : m.isCompleted ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#C6FF4D] dark:text-[#123C32]">
                          <CheckCircle2 className="w-3 h-3" />
                          Completed
                        </span>
                      ) : (
                        <span>
                          Remaining:{' '}
                          <strong className="text-[#F5F7F2] dark:text-[#123C32]">
                            {m.remaining.toLocaleString()} {m.unit}
                          </strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Percentage Pill */}
                  <span
                    className={`w-14 text-center text-xs font-extrabold py-1 rounded-full border ${
                      m.isOver
                        ? 'bg-[#F5F7F2] text-[#123C32] border-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D]'
                        : m.isCompleted
                        ? 'bg-[#C6FF4D] text-[#123C32] border-[#C6FF4D]'
                        : 'bg-[#F5F7F2]/15 text-[#F5F7F2] border-[#F5F7F2]/25 dark:bg-[#123C32]/10 dark:text-[#123C32] dark:border-[#123C32]/20'
                    }`}
                  >
                    {m.pct}%
                  </span>
                </div>
              </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}

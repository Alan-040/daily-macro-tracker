import React, { useEffect, useRef } from 'react';
import { 
  CheckCircle2, 
  Circle, 
  Trophy, 
  Flame, 
  Beef, 
  Wheat, 
  Droplet, 
  Apple,
  UtensilsCrossed,
  AlertTriangle,
  PartyPopper
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function MacroTargetChecklist({
  targets,
  consumed,
  mealSections,
  status
}) {
  const hasTriggeredConfetti = useRef(false);

  // Trigger celebration confetti when all 5 macro targets are achieved
  useEffect(() => {
    if (status.allMacrosAchieved) {
      if (!hasTriggeredConfetti.current) {
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#123C32', '#F5F7F2', '#C6FF4D']
        });
        hasTriggeredConfetti.current = true;
      }
    } else {
      hasTriggeredConfetti.current = false;
    }
  }, [status.allMacrosAchieved]);

  const checklistItems = [
    {
      id: 'target_calories',
      label: 'Complete daily calorie target',
      current: `${consumed.calories.toLocaleString()} / ${targets.calories.toLocaleString()} kcal`,
      completed: status.calories,
      exceeded: consumed.calories > targets.calories,
      excessVal: consumed.calories - targets.calories,
      unit: 'kcal',
      icon: Flame,
      color: 'text-[#C6FF4D]'
    },
    {
      id: 'target_protein',
      label: 'Complete protein target',
      current: `${consumed.protein} / ${targets.protein} g`,
      completed: status.protein,
      exceeded: consumed.protein > targets.protein,
      excessVal: Math.round((consumed.protein - targets.protein) * 10) / 10,
      unit: 'g',
      icon: Beef,
      color: 'text-[#C6FF4D]'
    },
    {
      id: 'target_carbs',
      label: 'Complete carbohydrate target',
      current: `${consumed.carbs} / ${targets.carbs} g`,
      completed: status.carbs,
      exceeded: consumed.carbs > targets.carbs,
      excessVal: Math.round((consumed.carbs - targets.carbs) * 10) / 10,
      unit: 'g',
      icon: Wheat,
      color: 'text-[#C6FF4D]'
    },
    {
      id: 'target_fat',
      label: 'Complete fat target',
      current: `${consumed.fat} / ${targets.fat} g`,
      completed: status.fat,
      exceeded: consumed.fat > targets.fat,
      excessVal: Math.round((consumed.fat - targets.fat) * 10) / 10,
      unit: 'g',
      icon: Droplet,
      color: 'text-[#C6FF4D]'
    },
    {
      id: 'target_fiber',
      label: 'Complete dietary fiber target',
      current: `${consumed.fiber || 0} / ${targets.fiber || 30} g`,
      completed: status.fiber,
      exceeded: (consumed.fiber || 0) > (targets.fiber || 30),
      excessVal: Math.round(((consumed.fiber || 0) - (targets.fiber || 30)) * 10) / 10,
      unit: 'g',
      icon: Apple,
      color: 'text-[#C6FF4D]'
    },
    {
      id: 'target_meals',
      label: 'Complete all planned meals',
      current: `${status.completedItems} / ${status.totalItems} foods ticked`,
      completed: status.meals,
      exceeded: false,
      excessVal: 0,
      unit: '',
      icon: UtensilsCrossed,
      color: 'text-[#C6FF4D]'
    }
  ];

  return (
    <div className="rounded-2xl bg-[#123C32]/[0.04] dark:bg-[#F5F7F2]/[0.06] border border-[#123C32]/15 dark:border-[#F5F7F2]/15 p-5 space-y-4 shadow-panel transition-colors">
      <div className="flex items-center justify-between pb-3 border-b border-[#123C32]/15 dark:border-[#F5F7F2]/15">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20 dark:border-transparent">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#123C32] dark:text-[#F5F7F2]">Daily Target Completion</h3>
            <p className="text-xs text-[#123C32]/70 dark:text-[#F5F7F2]/70">Goals automatically check off at 100% target</p>
          </div>
        </div>

        {/* Completion count badge */}
        <div className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]">
          {[status.calories, status.protein, status.carbs, status.fat, status.fiber, status.meals].filter(Boolean).length} / 6 Done
        </div>
      </div>

      {/* Congratulatory Celebration Banner */}
      {status.allMacrosAchieved && (
        <div className="p-4 rounded-xl bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/25 dark:border-[#F5F7F2] flex items-start gap-3 shadow-glow-lime animate-soft-pulse">
          <PartyPopper className="w-6 h-6 text-[#123C32] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold text-[#123C32] uppercase tracking-wide">
              Outstanding Job! All Macro & Fiber Targets Achieved!
            </h4>
            <p className="text-xs text-[#123C32]/85 leading-relaxed font-medium">
              You've hit 100% of your daily calories, protein, carbs, fats, and fiber. Complete nutritional fuel for lean muscle synthesis, gut health, and peak performance!
            </p>
          </div>
        </div>
      )}

      {/* Checklist items */}
      <div className="space-y-2.5">
        {checklistItems.map((item) => {
          const ItemIcon = item.icon;
          return (
            <div
              key={item.id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                item.completed
                  ? 'bg-[#123C32] border-[#C6FF4D] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32]'
                  : 'bg-[#F5F7F2] border-[#123C32]/15 text-[#123C32] dark:bg-[#123C32] dark:border-[#F5F7F2]/15 dark:text-[#F5F7F2]'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#123C32] fill-[#C6FF4D] shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-[#123C32]/35 dark:text-[#F5F7F2]/40 shrink-0" />
                )}
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold">
                      {item.label}
                    </span>
                    {item.exceeded && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C6FF4D] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D]">
                        <AlertTriangle className="w-3 h-3" />
                        +{item.excessVal} {item.unit} over
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-mono ${
                    item.completed
                      ? 'text-[#F5F7F2]/75 dark:text-[#123C32]/75'
                      : 'text-[#123C32]/70 dark:text-[#F5F7F2]/70'
                  }`}>
                    {item.current}
                  </span>
                </div>
              </div>

              <div className="shrink-0 pl-2">
                <ItemIcon className={`w-4 h-4 ${
                  item.completed
                    ? 'text-[#C6FF4D] dark:text-[#123C32]'
                    : 'text-[#123C32] dark:text-[#C6FF4D]'
                } opacity-85`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

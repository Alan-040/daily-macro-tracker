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
          origin: { y: 0.6 }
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
      color: 'text-amber-400'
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
      color: 'text-rose-400'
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
      color: 'text-sky-400'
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
      color: 'text-yellow-400'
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
      color: 'text-emerald-400'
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
      color: 'text-teal-400'
    }
  ];

  return (
    <div className="rounded-2xl bg-gradient-to-b from-[#131b2e] to-[#0c1220] border border-slate-800 p-5 space-y-4 shadow-lg">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">Daily Target Completion</h3>
            <p className="text-xs text-slate-400">Goals automatically check off at 100% target</p>
          </div>
        </div>

        {/* Completion count badge */}
        <div className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
          {[status.calories, status.protein, status.carbs, status.fat, status.fiber, status.meals].filter(Boolean).length} / 6 Done
        </div>
      </div>

      {/* Congratulatory Celebration Banner */}
      {status.allMacrosAchieved && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-emerald-500/10 border border-emerald-500/50 flex items-start gap-3 shadow-glow-green animate-soft-pulse">
          <PartyPopper className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-extrabold text-emerald-300 uppercase tracking-wide">
              🎉 Outstanding Job! All Macro & Fiber Targets Achieved!
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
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
                  ? 'bg-emerald-950/20 border-emerald-500/30 text-white'
                  : 'bg-slate-900/60 border-slate-800/80 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.completed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-500/20 shrink-0" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-600 shrink-0" />
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-semibold ${item.completed ? 'text-white' : 'text-slate-300'}`}>
                      {item.label}
                    </span>
                    {item.exceeded && (
                      <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        <AlertTriangle className="w-3 h-3 text-amber-400" />
                        +{item.excessVal} {item.unit} over
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {item.current}
                  </span>
                </div>
              </div>

              <div className="shrink-0 pl-2">
                <ItemIcon className={`w-4 h-4 ${item.color} opacity-80`} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

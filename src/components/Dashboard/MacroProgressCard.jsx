import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

export default function MacroProgressCard({
  title,
  icon: Icon,
  consumed,
  target,
  unit,
  colorScheme, // 'amber', 'rose', 'sky', 'yellow', 'emerald'
  isCalorie = false
}) {
  const percentage = target > 0 ? Math.round((consumed / target) * 100) : 0;
  const isCompleted = consumed >= target;
  const isOver = consumed > target;
  const overAmount = isOver ? (isCalorie ? consumed - target : Math.round((consumed - target) * 10) / 10) : 0;
  const remaining = Math.max(0, isCalorie ? target - consumed : Math.round((target - consumed) * 10) / 10);

  // Clamped bar width
  const barWidth = Math.min(100, percentage);

  // Dynamic color accents
  const colors = {
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/40',
      glow: 'shadow-glow-amber',
      bar: 'from-amber-500 to-orange-500',
      badge: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      iconBg: 'bg-amber-500/15 text-amber-400',
      text: 'text-amber-400'
    },
    rose: {
      border: 'border-rose-500/20 hover:border-rose-500/40',
      glow: 'shadow-glow-rose',
      bar: 'from-pink-500 to-rose-500',
      badge: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
      iconBg: 'bg-rose-500/15 text-rose-400',
      text: 'text-rose-400'
    },
    sky: {
      border: 'border-sky-500/20 hover:border-sky-500/40',
      glow: 'shadow-glow-sky',
      bar: 'from-cyan-400 to-sky-500',
      badge: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
      iconBg: 'bg-sky-500/15 text-sky-400',
      text: 'text-sky-400'
    },
    yellow: {
      border: 'border-yellow-500/20 hover:border-yellow-500/40',
      glow: 'shadow-glow-amber',
      bar: 'from-yellow-400 to-amber-500',
      badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
      iconBg: 'bg-yellow-500/15 text-yellow-400',
      text: 'text-yellow-400'
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      glow: 'shadow-glow-green',
      bar: 'from-emerald-400 to-teal-500',
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      iconBg: 'bg-emerald-500/15 text-emerald-400',
      text: 'text-emerald-400'
    }
  }[colorScheme] || {
    border: 'border-slate-800',
    glow: '',
    bar: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-500/10 text-emerald-400',
    iconBg: 'bg-emerald-500/15 text-emerald-400',
    text: 'text-emerald-400'
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#141d30] to-[#0d1424] border ${
      isCompleted 
        ? isOver 
          ? 'border-amber-500/40 shadow-lg shadow-amber-950/20' 
          : 'border-emerald-500/40 shadow-glow-green' 
        : colors.border
    } p-5 transition-all duration-300 hover:translate-y-[-2px]`}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl ${isCompleted && !isOver ? 'bg-emerald-500/20 text-emerald-400' : colors.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</h4>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-baseline gap-1">
              <span>{consumed.toLocaleString()}</span>
              <span className="text-xs sm:text-sm font-medium text-slate-400">/ {target.toLocaleString()} {unit}</span>
            </div>
          </div>
        </div>

        {/* Completion status badge */}
        <div>
          {isOver ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              +{overAmount} {unit}
            </span>
          ) : isCompleted ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <CheckCircle2 className="w-3 h-3" />
              100% Met
            </span>
          ) : (
            <span className={`inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full border ${colors.badge}`}>
              {percentage}%
            </span>
          )}
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="space-y-1.5 pt-1">
        <div className="h-3 w-full bg-slate-900/90 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out bg-gradient-to-r ${
              isCompleted && !isOver
                ? 'from-emerald-400 to-teal-400'
                : isOver
                ? 'from-amber-400 via-orange-500 to-red-500'
                : colors.bar
            }`}
            style={{ width: `${barWidth}%` }}
          />
        </div>

        {/* Footer remaining / over note */}
        <div className="flex justify-between items-center text-xs font-medium text-slate-400 px-0.5">
          <span>
            {isOver ? (
              <span className="text-amber-400 font-semibold">Exceeded by {overAmount} {unit}</span>
            ) : isCompleted ? (
              <span className="text-emerald-400 font-semibold">Target Completed!</span>
            ) : (
              <span>Remaining: <strong className="text-white">{remaining} {unit}</strong></span>
            )}
          </span>
          <span className="text-[11px] text-slate-500 font-mono">
            {percentage}%
          </span>
        </div>
      </div>

    </div>
  );
}

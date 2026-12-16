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

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#F5F7F2] text-[#123C32] border-2 ${
      isCompleted 
        ? isOver 
          ? 'border-[#123C32] shadow-panel' 
          : 'border-[#C6FF4D] shadow-glow-lime' 
        : 'border-[#F5F7F2]/40 hover:border-[#C6FF4D]'
    } p-5 transition-all duration-300 hover:translate-y-[-2px]`}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-[#123C32] text-[#C6FF4D]">
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#123C32]/70 uppercase tracking-wider">{title}</h4>
            <div className="text-xl sm:text-2xl font-black text-[#123C32] tracking-tight flex items-baseline gap-1">
              <span>{consumed.toLocaleString()}</span>
              <span className="text-xs sm:text-sm font-medium text-[#123C32]/65">/ {target.toLocaleString()} {unit}</span>
            </div>
          </div>
        </div>

        {/* Completion status badge */}
        <div>
          {isOver ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#123C32] text-[#C6FF4D] border border-[#123C32]">
              <AlertTriangle className="w-3 h-3 text-[#C6FF4D]" />
              +{overAmount} {unit}
            </span>
          ) : isCompleted ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20">
              <CheckCircle2 className="w-3 h-3" />
              100% Met
            </span>
          ) : (
            <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#123C32]/10 text-[#123C32] border border-[#123C32]/20">
              {percentage}%
            </span>
          )}
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="space-y-1.5 pt-1">
        <div className="h-3 w-full bg-[#123C32] rounded-full overflow-hidden p-0.5 border border-[#123C32]">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out bg-[#C6FF4D]"
            style={{ width: `${barWidth}%` }}
          />
        </div>

        {/* Footer remaining / over note */}
        <div className="flex justify-between items-center text-xs font-medium text-[#123C32]/75 px-0.5">
          <span>
            {isOver ? (
              <span className="text-[#123C32] font-bold underline decoration-[#123C32]/40">Exceeded by {overAmount} {unit}</span>
            ) : isCompleted ? (
              <span className="text-[#123C32] font-bold">Target Completed!</span>
            ) : (
              <span>Remaining: <strong className="text-[#123C32]">{remaining} {unit}</strong></span>
            )}
          </span>
          <span className="text-[11px] text-[#123C32]/70 font-mono font-semibold">
            {percentage}%
          </span>
        </div>
      </div>

    </div>
  );
}

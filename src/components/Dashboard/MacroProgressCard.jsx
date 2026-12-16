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

  // Clamped progress percentage (0 - 100) for SVG ring arc
  const clampedPct = Math.min(100, Math.max(0, percentage));

  // SVG Donut Ring geometry
  const size = 96;
  const strokeWidth = 10;
  const radius = (size - strokeWidth * 1.4) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedPct / 100) * circumference;

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#123C32] text-[#F5F7F2] dark:bg-[#F5F7F2] dark:text-[#123C32] border-2 ${
      isCompleted 
        ? isOver 
          ? 'border-[#123C32] shadow-panel' 
          : 'border-[#C6FF4D] shadow-glow-lime' 
        : 'border-[#123C32]/20 dark:border-[#F5F7F2]/40 hover:border-[#C6FF4D]'
    } p-4 sm:p-5 transition-all duration-300 hover:translate-y-[-2px] flex flex-col justify-between gap-3`}>
      
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-[#C6FF4D] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D] shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-[#F5F7F2]/85 dark:text-[#123C32]/80 uppercase tracking-wider truncate">{title}</h4>
        </div>

        {/* Completion status badge */}
        <div className="shrink-0">
          {isOver ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F7F2] text-[#123C32] dark:bg-[#123C32] dark:text-[#C6FF4D] border border-[#123C32]">
              <AlertTriangle className="w-3 h-3" />
              +{overAmount} {unit}
            </span>
          ) : isCompleted ? (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#C6FF4D] text-[#123C32] border border-[#123C32]/20">
              <CheckCircle2 className="w-3 h-3" />
              100% Met
            </span>
          ) : (
            <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F5F7F2]/15 text-[#F5F7F2] border border-[#F5F7F2]/25 dark:bg-[#123C32]/10 dark:text-[#123C32] dark:border-[#123C32]/20">
              {percentage}%
            </span>
          )}
        </div>
      </div>

      {/* SVG Radial Donut Chart */}
      <div className="flex items-center justify-center py-1">
        <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="-rotate-90 transform"
            role="img"
            aria-label={`${title}: ${percentage}% (${consumed} of ${target} ${unit})`}
          >
            {/* Outer contrast ring backing (keeps lime stroke legible in both Dark and Light cards) */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              className="stroke-[#F5F7F2]/20 dark:stroke-[#123C32]"
              strokeWidth={strokeWidth + 3}
            />
            {/* Inner track */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              className="stroke-[#123C32] dark:stroke-[#123C32]"
              strokeWidth={strokeWidth - 1}
              opacity="0.35"
            />
            {/* Electric Lime Progress Arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#C6FF4D"
              strokeWidth={strokeWidth - 1}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          </svg>

          {/* Center Chart Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-black leading-none font-mono tracking-tight">
              {percentage}%
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider text-[#F5F7F2]/70 dark:text-[#123C32]/70 mt-0.5">
              {isOver ? 'Over' : isCompleted ? 'Met' : 'Done'}
            </span>
          </div>
        </div>
      </div>

      {/* Consumed / Target & Remaining Readout */}
      <div className="text-center space-y-1 pt-1 border-t border-[#F5F7F2]/15 dark:border-[#123C32]/15">
        <div className="text-lg font-black tracking-tight flex items-baseline justify-center gap-1">
          <span>{consumed.toLocaleString()}</span>
          <span className="text-xs font-medium text-[#F5F7F2]/70 dark:text-[#123C32]/65">
            / {target.toLocaleString()} {unit}
          </span>
        </div>

        <div className="text-[11px] font-medium text-[#F5F7F2]/80 dark:text-[#123C32]/75">
          {isOver ? (
            <span className="text-[#C6FF4D] dark:text-[#123C32] font-bold underline decoration-[#C6FF4D]/50 dark:decoration-[#123C32]/40">
              Exceeded by {overAmount} {unit}
            </span>
          ) : isCompleted ? (
            <span className="text-[#C6FF4D] dark:text-[#123C32] font-bold">Target Completed!</span>
          ) : (
            <span>
              Remaining: <strong className="text-[#F5F7F2] dark:text-[#123C32]">{remaining.toLocaleString()} {unit}</strong>
            </span>
          )}
        </div>
      </div>

    </div>
  );
}

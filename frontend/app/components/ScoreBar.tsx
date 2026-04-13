"use client";

interface ScoreBarProps {
  label: string;
  value: number; // 0–1
  color?: string;
}

export function ScoreBar({ label, value, color = "bg-indigo-500" }: ScoreBarProps) {
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-xs text-gray-500 uppercase tracking-widest">{label}</span>
      <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-10 text-right text-xs text-gray-400">{pct}</span>
    </div>
  );
}

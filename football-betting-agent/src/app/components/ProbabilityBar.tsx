'use client';

type ProbabilityBarProps = {
  label: string;
  value: number;
  accent?: "green" | "blue" | "orange" | "purple";
};

const accentToColor: Record<Required<ProbabilityBarProps>["accent"], string> = {
  green: "bg-emerald-500",
  blue: "bg-sky-500",
  orange: "bg-amber-500",
  purple: "bg-violet-500",
};

export default function ProbabilityBar({
  label,
  value,
  accent = "green",
}: ProbabilityBarProps) {
  const width = Math.min(Math.max(value * 100, 0), 100);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-zinc-800 dark:text-zinc-100">
          {label}
        </span>
        <span className="font-semibold text-zinc-900 dark:text-zinc-50">
          {(width).toFixed(1)}%
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <div
          className={`h-full rounded-full ${accentToColor[accent]}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

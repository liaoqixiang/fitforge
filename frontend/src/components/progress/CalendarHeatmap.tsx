"use client";
import { clsx } from "clsx";

interface CalendarDay {
  date: string;
  count: number;
  minutes: number;
}

interface CalendarHeatmapProps {
  data: CalendarDay[];
  year: number;
  month: number;
}

export function CalendarHeatmap({ data, year, month }: CalendarHeatmapProps) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay();

  const dayData = new Map(data.map((d) => [new Date(d.date).getDate(), d]));

  const getIntensity = (count: number) => {
    if (count === 0) return "bg-gray-100";
    if (count === 1) return "bg-orange-200";
    if (count === 2) return "bg-orange-400";
    return "bg-orange-600";
  };

  const monthName = new Date(year, month - 1).toLocaleString("default", { month: "long" });
  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        {monthName} {year}
      </h3>

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map((day) => (
          <div key={day} className="text-center text-xs text-gray-400 font-medium py-1">
            {day}
          </div>
        ))}

        {/* Empty cells for days before first of month */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {/* Day cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const entry = dayData.get(day);
          const count = entry?.count || 0;

          return (
            <div
              key={day}
              className={clsx(
                "aspect-square rounded-lg flex items-center justify-center text-xs font-medium transition-colors cursor-default",
                getIntensity(count),
                count > 0 ? "text-white" : "text-gray-400"
              )}
              title={count > 0 ? `${count} workout${count > 1 ? "s" : ""}, ${entry?.minutes || 0} min` : "No workouts"}
            >
              {day}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-2 mt-4 justify-end">
        <span className="text-xs text-gray-400">Less</span>
        <div className="w-3 h-3 rounded bg-gray-100" />
        <div className="w-3 h-3 rounded bg-orange-200" />
        <div className="w-3 h-3 rounded bg-orange-400" />
        <div className="w-3 h-3 rounded bg-orange-600" />
        <span className="text-xs text-gray-400">More</span>
      </div>
    </div>
  );
}

import { clsx } from "clsx";

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color?: "orange" | "blue" | "green" | "purple";
}

export function StatsCard({ title, value, subtitle, icon, color = "orange" }: StatsCardProps) {
  const colors = {
    orange: "bg-orange-50 text-orange-600",
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={clsx("w-10 h-10 rounded-xl flex items-center justify-center", colors[color])}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function StreakBadge({ streak }: { streak: number }) {
  return (
    <div className="bg-gradient-to-br from-orange-500 to-pink-600 rounded-2xl p-5 text-white">
      <div className="flex items-center gap-3">
        <div className="text-3xl">🔥</div>
        <div>
          <p className="text-3xl font-bold">{streak}</p>
          <p className="text-sm text-orange-100">Day Streak</p>
        </div>
      </div>
      {streak >= 7 && (
        <p className="mt-3 text-sm text-orange-100">Keep it up! You&apos;re on fire!</p>
      )}
    </div>
  );
}

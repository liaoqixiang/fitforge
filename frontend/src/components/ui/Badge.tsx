import { clsx } from "clsx";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "premium";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        {
          "bg-gray-100 text-gray-700": variant === "default",
          "bg-green-100 text-green-700": variant === "success",
          "bg-yellow-100 text-yellow-700": variant === "warning",
          "bg-red-100 text-red-700": variant === "danger",
          "bg-gradient-to-r from-orange-500 to-pink-500 text-white": variant === "premium",
        },
        className
      )}
    >
      {children}
    </span>
  );
}

const difficultyColors: Record<string, string> = {
  Beginner: "bg-green-100 text-green-700",
  Intermediate: "bg-yellow-100 text-yellow-700",
  Advanced: "bg-red-100 text-red-700",
};

export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  return (
    <span className={clsx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", difficultyColors[difficulty] || "bg-gray-100 text-gray-700")}>
      {difficulty}
    </span>
  );
}

const categoryColors: Record<string, string> = {
  Strength: "bg-blue-100 text-blue-700",
  Cardio: "bg-red-100 text-red-700",
  Yoga: "bg-purple-100 text-purple-700",
  HIIT: "bg-orange-100 text-orange-700",
  Flexibility: "bg-teal-100 text-teal-700",
  Pilates: "bg-pink-100 text-pink-700",
  Boxing: "bg-gray-800 text-white",
  Dance: "bg-fuchsia-100 text-fuchsia-700",
};

export function CategoryBadge({ category }: { category: string }) {
  return (
    <span className={clsx("inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium", categoryColors[category] || "bg-gray-100 text-gray-700")}>
      {category}
    </span>
  );
}

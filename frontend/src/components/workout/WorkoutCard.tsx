import Link from "next/link";
import { DifficultyBadge, CategoryBadge, Badge } from "@/components/ui/Badge";
import type { Workout } from "@/types";

interface WorkoutCardProps {
  workout: Workout;
}

export function WorkoutCard({ workout }: WorkoutCardProps) {
  return (
    <Link href={`/workout/${workout.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-100 overflow-hidden">
          {workout.thumbnailUrl ? (
            <img
              src={workout.thumbnailUrl}
              alt={workout.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-pink-100">
              <svg className="w-12 h-12 text-orange-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
              </svg>
            </div>
          )}

          {/* Duration overlay */}
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded-lg">
            {workout.durationMinutes} min
          </div>

          {/* Premium badge */}
          {workout.isPremium && (
            <div className="absolute top-2 left-2">
              <Badge variant="premium">PRO</Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">
            {workout.title}
          </h3>

          <div className="flex items-center gap-2 mt-2">
            <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden shrink-0">
              {workout.trainer.profileImageUrl ? (
                <img src={workout.trainer.profileImageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-gray-500">
                  {workout.trainer.displayName[0]}
                </div>
              )}
            </div>
            <span className="text-xs text-gray-500 truncate">{workout.trainer.displayName}</span>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <CategoryBadge category={workout.category} />
            <DifficultyBadge difficulty={workout.difficulty} />
          </div>

          <div className="flex items-center justify-between mt-3 text-xs text-gray-500">
            <span>{workout.calorieEstimate} cal</span>
            <div className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>{workout.averageRating > 0 ? workout.averageRating.toFixed(1) : "New"}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

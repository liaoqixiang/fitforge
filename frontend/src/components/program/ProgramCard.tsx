import Link from "next/link";
import { DifficultyBadge, CategoryBadge, Badge } from "@/components/ui/Badge";
import type { Program } from "@/types";

interface ProgramCardProps {
  program: Program;
}

export function ProgramCard({ program }: ProgramCardProps) {
  return (
    <Link href={`/program/${program.id}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-200 hover:border-gray-300 hover:shadow-lg transition-all">
        <div className="relative aspect-[16/9] bg-gray-100 overflow-hidden">
          {program.thumbnailUrl ? (
            <img src={program.thumbnailUrl} alt={program.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
              <svg className="w-12 h-12 text-blue-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
            </div>
          )}
          {program.isPremium && (
            <div className="absolute top-2 left-2"><Badge variant="premium">PRO</Badge></div>
          )}
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded-lg">
            {program.durationWeeks} weeks
          </div>
        </div>

        <div className="p-4">
          <h3 className="text-sm font-semibold text-gray-900 line-clamp-1 group-hover:text-orange-600 transition-colors">{program.title}</h3>
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{program.description}</p>

          <div className="flex items-center gap-2 mt-3">
            <CategoryBadge category={program.category} />
            <DifficultyBadge difficulty={program.difficulty} />
          </div>

          <div className="flex items-center gap-2 mt-3">
            <div className="w-5 h-5 rounded-full bg-gray-200 overflow-hidden shrink-0">
              {program.trainer.profileImageUrl ? (
                <img src={program.trainer.profileImageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-gray-500">
                  {program.trainer.displayName[0]}
                </div>
              )}
            </div>
            <span className="text-xs text-gray-500 truncate">{program.trainer.displayName}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { DifficultyBadge, CategoryBadge, Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api-client";
import type { Program } from "@/types";

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function ProgramDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [program, setProgram] = useState<Program | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeWeek, setActiveWeek] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);

  useEffect(() => {
    api.getProgram(id).then(setProgram).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-4" />
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-8" />
        <div className="h-64 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  if (!program) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-500 text-lg">Program not found</p>
      </div>
    );
  }

  const currentWeek = program.weeks?.[activeWeek];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-6 mb-8">
        <div className="w-full md:w-1/3 aspect-video bg-gray-100 rounded-2xl overflow-hidden shrink-0">
          {program.thumbnailUrl ? (
            <img src={program.thumbnailUrl} alt={program.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-100">
              <svg className="w-16 h-16 text-blue-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
              </svg>
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <CategoryBadge category={program.category} />
            <DifficultyBadge difficulty={program.difficulty} />
            {program.isPremium && <Badge variant="premium">PRO</Badge>}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{program.title}</h1>
          <p className="mt-2 text-gray-500">{program.description}</p>

          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                {program.trainer.profileImageUrl ? (
                  <img src={program.trainer.profileImageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-sm font-medium text-gray-500">{program.trainer.displayName[0]}</div>
                )}
              </div>
              <span className="text-sm font-medium text-gray-700">{program.trainer.displayName}</span>
            </div>
            <span className="text-sm text-gray-400">|</span>
            <span className="text-sm text-gray-500">{program.durationWeeks} weeks</span>
          </div>

          <div className="flex gap-3 mt-6">
            <Button
              size="lg"
              onClick={() => {
                const firstWeek = program.weeks?.[0];
                if (firstWeek) {
                  const firstWorkout = firstWeek.workouts
                    .filter((pw) => !pw.isRestDay && pw.workout)
                    .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.orderInDay - b.orderInDay)[0];
                  if (firstWorkout?.workout) {
                    router.push(`/workout/${firstWorkout.workout.id}`);
                    return;
                  }
                }
                router.push("/browse");
              }}
            >
              Start Program
            </Button>
            <Button
              variant="outline"
              size="lg"
              loading={savingFavorite}
              onClick={async () => {
                if (isSaved) return;
                setSavingFavorite(true);
                try {
                  await api.addFavorite({ programId: id });
                  setIsSaved(true);
                } catch (err) {
                  console.error(err);
                } finally {
                  setSavingFavorite(false);
                }
              }}
            >
              <svg className="w-4 h-4 mr-2" fill={isSaved ? "currentColor" : "none"} viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
              </svg>
              {isSaved ? "Saved" : "Save"}
            </Button>
          </div>
        </div>
      </div>

      {/* Week Tabs */}
      {program.weeks && program.weeks.length > 0 && (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {program.weeks.map((week, idx) => (
              <button
                key={week.id}
                onClick={() => setActiveWeek(idx)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                  activeWeek === idx ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Week {week.weekNumber}{week.title ? `: ${week.title}` : ""}
              </button>
            ))}
          </div>

          {/* Week Schedule */}
          {currentWeek && (
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              {currentWeek.description && (
                <div className="px-6 py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-500">{currentWeek.description}</p>
                </div>
              )}

              <div className="divide-y divide-gray-100">
                {dayNames.map((dayName, dayIdx) => {
                  const dayWorkouts = currentWeek.workouts.filter((pw) => pw.dayOfWeek === dayIdx);

                  return (
                    <div key={dayIdx} className="px-6 py-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 shrink-0">
                          <p className="text-xs font-medium text-gray-400 uppercase">{dayName}</p>
                        </div>
                        <div className="flex-1">
                          {dayWorkouts.length === 0 ? (
                            <p className="text-sm text-gray-300 italic">Rest day</p>
                          ) : (
                            <div className="space-y-2">
                              {dayWorkouts.map((pw) =>
                                pw.isRestDay ? (
                                  <p key={pw.id} className="text-sm text-gray-400 italic">Rest day</p>
                                ) : pw.workout ? (
                                  <Link
                                    key={pw.id}
                                    href={`/workout/${pw.workout.id}`}
                                    className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-gray-50 transition-colors"
                                  >
                                    <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                                      {pw.workout.thumbnailUrl ? (
                                        <img src={pw.workout.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">
                                          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-medium text-gray-900 truncate">{pw.workout.title}</p>
                                      <p className="text-xs text-gray-500">{pw.workout.durationMinutes} min · {pw.workout.category}</p>
                                    </div>
                                  </Link>
                                ) : null
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ProgramDetailPage() {
  return (
    <SessionProvider>
      <Navbar />
      <ProgramDetailContent />
    </SessionProvider>
  );
}

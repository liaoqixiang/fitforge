"use client";
import { useEffect, useState } from "react";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { WorkoutCard } from "@/components/workout/WorkoutCard";
import { ProgramCard } from "@/components/program/ProgramCard";
import { api } from "@/lib/api-client";
import type { Favorite } from "@/types";

function FavoritesContent() {
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"workouts" | "programs">("workouts");

  useEffect(() => {
    api.getFavorites()
      .then(setFavorites)
      .finally(() => setLoading(false));
  }, []);

  const workoutFavorites = favorites.filter((f) => f.workout);
  const programFavorites = favorites.filter((f) => f.program);

  const handleRemove = async (id: string) => {
    await api.removeFavorite(id);
    setFavorites((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Favorites</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("workouts")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "workouts" ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Workouts ({workoutFavorites.length})
        </button>
        <button
          onClick={() => setTab("programs")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
            tab === "programs" ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Programs ({programFavorites.length})
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-2xl" />
              <div className="mt-3 h-4 bg-gray-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : tab === "workouts" ? (
        workoutFavorites.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
            </svg>
            <p className="text-gray-500 font-medium">No favorite workouts yet</p>
            <p className="text-sm text-gray-400 mt-1">Browse workouts and tap the heart to save them here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {workoutFavorites.map((fav) => (
              <div key={fav.id} className="relative">
                <WorkoutCard workout={fav.workout!} />
                <button
                  onClick={() => handleRemove(fav.id)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-red-500 hover:bg-white shadow-sm"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )
      ) : (
        programFavorites.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
            <p className="text-gray-500 font-medium">No favorite programs yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {programFavorites.map((fav) => (
              <div key={fav.id} className="relative">
                <ProgramCard program={fav.program!} />
                <button
                  onClick={() => handleRemove(fav.id)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-red-500 hover:bg-white shadow-sm"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <SessionProvider>
      <Navbar />
      <FavoritesContent />
    </SessionProvider>
  );
}

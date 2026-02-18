"use client";

import { useState, useEffect, useCallback } from "react";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { WorkoutGrid } from "@/components/workout/WorkoutGrid";
import { ProgramCard } from "@/components/program/ProgramCard";
import { api } from "@/lib/api-client";
import type { Workout, Program, PaginatedResponse } from "@/types";

type Tab = "workouts" | "programs";

const CATEGORIES = [
  "All",
  "Strength",
  "Cardio",
  "Yoga",
  "HIIT",
  "Flexibility",
  "Pilates",
  "Boxing",
  "Dance",
];

const DIFFICULTIES = ["All", "Beginner", "Intermediate", "Advanced"];

const DURATIONS = [
  { label: "All", value: "" },
  { label: "Under 15 min", value: "0-15" },
  { label: "15-30 min", value: "15-30" },
  { label: "30-45 min", value: "30-45" },
  { label: "45+ min", value: "45-999" },
];

function BrowseContent() {
  const [activeTab, setActiveTab] = useState<Tab>("workouts");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [duration, setDuration] = useState("");
  const [page, setPage] = useState(1);

  // Workout state
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [workoutTotal, setWorkoutTotal] = useState(0);
  const [workoutTotalPages, setWorkoutTotalPages] = useState(1);
  const [workoutsLoading, setWorkoutsLoading] = useState(true);

  // Program state
  const [programs, setPrograms] = useState<Program[]>([]);
  const [programTotal, setProgramTotal] = useState(0);
  const [programTotalPages, setProgramTotalPages] = useState(1);
  const [programsLoading, setProgramsLoading] = useState(false);

  // Reset page when filters or tab change
  useEffect(() => {
    setPage(1);
  }, [search, category, difficulty, duration, activeTab]);

  // Fetch workouts
  const fetchWorkouts = useCallback(async () => {
    setWorkoutsLoading(true);
    try {
      const params: Record<string, string> = { page: String(page) };
      if (search.trim()) params.search = search.trim();
      if (category !== "All") params.category = category;
      if (difficulty !== "All") params.difficulty = difficulty;
      if (duration) {
        const [min, max] = duration.split("-");
        params.minDuration = min;
        params.maxDuration = max;
      }

      const result = (await api.getWorkouts(params)) as PaginatedResponse<Workout>;
      setWorkouts(result.items);
      setWorkoutTotal(result.total);
      setWorkoutTotalPages(result.totalPages);
    } catch {
      setWorkouts([]);
      setWorkoutTotal(0);
      setWorkoutTotalPages(1);
    } finally {
      setWorkoutsLoading(false);
    }
  }, [search, category, difficulty, duration, page]);

  // Fetch programs
  const fetchPrograms = useCallback(async () => {
    setProgramsLoading(true);
    try {
      const params: Record<string, string> = { page: String(page) };
      if (search.trim()) params.search = search.trim();
      if (category !== "All") params.category = category;
      if (difficulty !== "All") params.difficulty = difficulty;

      const result = (await api.getPrograms(params)) as PaginatedResponse<Program>;
      setPrograms(result.items);
      setProgramTotal(result.total);
      setProgramTotalPages(result.totalPages);
    } catch {
      setPrograms([]);
      setProgramTotal(0);
      setProgramTotalPages(1);
    } finally {
      setProgramsLoading(false);
    }
  }, [search, category, difficulty, page]);

  useEffect(() => {
    if (activeTab === "workouts") {
      fetchWorkouts();
    } else {
      fetchPrograms();
    }
  }, [activeTab, fetchWorkouts, fetchPrograms]);

  const totalPages = activeTab === "workouts" ? workoutTotalPages : programTotalPages;
  const total = activeTab === "workouts" ? workoutTotal : programTotal;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Browse Workouts</h1>
          <div className="relative w-full sm:w-80">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search workouts and programs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1 w-fit mb-6">
          <button
            onClick={() => setActiveTab("workouts")}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "workouts"
                ? "bg-white text-orange-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Workouts
          </button>
          <button
            onClick={() => setActiveTab("programs")}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "programs"
                ? "bg-white text-orange-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Programs
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          {/* Category filter */}
          <div className="relative">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-xl pl-4 pr-9 py-2.5 text-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 cursor-pointer transition-colors"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All Categories" : cat}
                </option>
              ))}
            </select>
            <svg
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </div>

          {/* Difficulty filter */}
          <div className="relative">
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-xl pl-4 pr-9 py-2.5 text-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 cursor-pointer transition-colors"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === "All" ? "All Difficulties" : diff}
                </option>
              ))}
            </select>
            <svg
              className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
            </svg>
          </div>

          {/* Duration filter (only for workouts) */}
          {activeTab === "workouts" && (
            <div className="relative">
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded-xl pl-4 pr-9 py-2.5 text-sm text-gray-700 font-medium focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 cursor-pointer transition-colors"
              >
                {DURATIONS.map((dur) => (
                  <option key={dur.value} value={dur.value}>
                    {dur.label === "All" ? "All Durations" : dur.label}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          )}

          {/* Result count */}
          <span className="text-sm text-gray-500 ml-auto">
            {total} {activeTab === "workouts" ? "workout" : "program"}
            {total !== 1 ? "s" : ""} found
          </span>
        </div>

        {/* Content */}
        {activeTab === "workouts" ? (
          <WorkoutGrid workouts={workouts} loading={workoutsLoading} />
        ) : (
          <>
            {programsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-video bg-gray-200 rounded-2xl" />
                    <div className="mt-3 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : programs.length === 0 ? (
              <div className="text-center py-16">
                <svg
                  className="w-16 h-16 text-gray-300 mx-auto mb-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
                  />
                </svg>
                <p className="text-gray-500 font-medium">No programs found</p>
                <p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {programs.map((program) => (
                  <ProgramCard key={program.id} program={program} />
                ))}
              </div>
            )}
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-12">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
              Previous
            </button>
            <span className="text-sm text-gray-600 font-medium">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <SessionProvider>
      <BrowseContent />
    </SessionProvider>
  );
}

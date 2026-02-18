"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { StatsCard } from "@/components/progress/StatsCard";
import { api } from "@/lib/api-client";

function TrainerDashboardContent() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTrainerAnalytics().then(setAnalytics).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-64 mb-8" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-gray-200 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Trainer Dashboard</h1>
        <div className="flex gap-3">
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-orange-700 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Upload Workout
          </Link>
          <Link
            href="/manage-programs"
            className="inline-flex items-center gap-2 bg-gray-100 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors"
          >
            Create Program
          </Link>
        </div>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatsCard
          title="Followers"
          value={analytics?.followers || 0}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>}
          color="purple"
        />
        <StatsCard
          title="Total Workouts"
          value={analytics?.totalWorkouts || 0}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>}
          color="blue"
        />
        <StatsCard
          title="Total Views"
          value={analytics?.totalViews?.toLocaleString() || "0"}
          icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>}
          color="green"
        />
        <StatsCard
          title="Avg Rating"
          value={analytics?.avgRating ? Number(analytics.avgRating).toFixed(1) : "N/A"}
          icon={<svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>}
          color="orange"
        />
      </div>

      {/* Quick Links */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Link href="/manage-workouts" className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-gray-300 hover:shadow-md transition-all group">
          <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">Manage Workouts</h3>
          <p className="text-sm text-gray-500 mt-1">Edit, publish, or delete your workout videos</p>
        </Link>
        <Link href="/manage-programs" className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-gray-300 hover:shadow-md transition-all group">
          <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">Manage Programs</h3>
          <p className="text-sm text-gray-500 mt-1">Create and edit multi-week training programs</p>
        </Link>
        <Link href="/trainer-settings" className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-gray-300 hover:shadow-md transition-all group">
          <h3 className="font-semibold text-gray-900 group-hover:text-orange-600">Trainer Profile</h3>
          <p className="text-sm text-gray-500 mt-1">Update your bio, certifications, and social links</p>
        </Link>
      </div>

      {/* Popular Workouts */}
      {analytics?.popularWorkouts && analytics.popularWorkouts.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Top Workouts</h2>
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left text-xs font-medium text-gray-400 uppercase px-6 py-3">Workout</th>
                  <th className="text-right text-xs font-medium text-gray-400 uppercase px-6 py-3">Views</th>
                  <th className="text-right text-xs font-medium text-gray-400 uppercase px-6 py-3">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {analytics.popularWorkouts.map((w: any) => (
                  <tr key={w.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm font-medium text-gray-900">{w.title}</td>
                    <td className="px-6 py-3 text-sm text-gray-500 text-right">{w.viewCount?.toLocaleString()}</td>
                    <td className="px-6 py-3 text-sm text-gray-500 text-right">{w.averageRating ? Number(w.averageRating).toFixed(1) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrainerDashboardPage() {
  return (
    <SessionProvider>
      <Navbar />
      <TrainerDashboardContent />
    </SessionProvider>
  );
}

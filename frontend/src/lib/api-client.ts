import { getSession } from "next-auth/react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (session?.accessToken) {
    headers["Authorization"] = `Bearer ${session.accessToken}`;
  }
  return headers;
}

async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { ...headers, ...options?.headers },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(error.error || `API error: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // User
  getMe: () => apiRequest<any>("/api/user/me"),
  syncUser: (data: { email: string; name: string; avatarUrl?: string; authProvider: string; authProviderAccountId: string }) =>
    apiRequest<any>("/api/user/sync", { method: "POST", body: JSON.stringify(data) }),
  updateProfile: (data: { name?: string; avatarUrl?: string }) =>
    apiRequest<any>("/api/user/profile", { method: "PUT", body: JSON.stringify(data) }),

  // Workouts
  getWorkouts: (params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest<any>(`/api/workouts?${query}`);
  },
  getWorkout: (id: string) => apiRequest<any>(`/api/workouts/${id}`),
  getVideoUrl: (id: string) => apiRequest<{ url: string }>(`/api/workouts/${id}/video-url`),
  getFeaturedWorkouts: () => apiRequest<any[]>("/api/workouts/featured"),
  getWorkoutReviews: (id: string, page = 1) => apiRequest<any[]>(`/api/workouts/${id}/reviews?page=${page}`),
  createReview: (workoutId: string, rating: number, comment?: string) =>
    apiRequest<any>(`/api/workouts/${workoutId}/reviews`, {
      method: "POST",
      body: JSON.stringify({ rating, comment }),
    }),

  // Programs
  getPrograms: (params?: Record<string, string>) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest<any>(`/api/programs?${query}`);
  },
  getProgram: (id: string) => apiRequest<any>(`/api/programs/${id}`),

  // Progress
  completeWorkout: (data: { workoutId: string; durationMinutes: number; caloriesBurned: number; rating?: number; notes?: string }) =>
    apiRequest<any>("/api/progress/complete", { method: "POST", body: JSON.stringify(data) }),
  getHistory: (page = 1) => apiRequest<any[]>(`/api/progress/history?page=${page}`),
  getStats: () => apiRequest<any>("/api/progress/stats"),
  getCalendar: (year: number, month: number) =>
    apiRequest<any[]>(`/api/progress/calendar?year=${year}&month=${month}`),

  // Favorites
  getFavorites: () => apiRequest<any[]>("/api/favorites"),
  addFavorite: (data: { workoutId?: string; programId?: string }) =>
    apiRequest<any>("/api/favorites", { method: "POST", body: JSON.stringify(data) }),
  removeFavorite: (id: string) =>
    apiRequest<void>(`/api/favorites/${id}`, { method: "DELETE" }),

  // Trainers
  getTrainers: (page = 1) => apiRequest<any[]>(`/api/trainers?page=${page}`),
  getTrainer: (id: string) => apiRequest<any>(`/api/trainers/${id}`),
  followTrainer: (id: string) => apiRequest<any>(`/api/trainers/${id}/follow`, { method: "POST" }),
  unfollowTrainer: (id: string) => apiRequest<any>(`/api/trainers/${id}/follow`, { method: "DELETE" }),

  // Trainer Dashboard
  createWorkout: (data: any) =>
    apiRequest<any>("/api/trainer/workouts", { method: "POST", body: JSON.stringify(data) }),
  updateWorkout: (id: string, data: any) =>
    apiRequest<any>(`/api/trainer/workouts/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteWorkout: (id: string) =>
    apiRequest<void>(`/api/trainer/workouts/${id}`, { method: "DELETE" }),
  getUploadUrl: (workoutId: string) =>
    apiRequest<{ uploadUrl: string; blobPath: string }>(`/api/trainer/workouts/${workoutId}/upload`, { method: "POST" }),
  createProgram: (data: any) =>
    apiRequest<any>("/api/trainer/programs", { method: "POST", body: JSON.stringify(data) }),
  updateProgram: (id: string, data: any) =>
    apiRequest<any>(`/api/trainer/programs/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  deleteProgram: (id: string) =>
    apiRequest<void>(`/api/trainer/programs/${id}`, { method: "DELETE" }),
  updateTrainerProfile: (data: {
    displayName?: string; bio?: string; specialties?: string[];
    certificationDetails?: string; instagramUrl?: string;
    youtubeUrl?: string; websiteUrl?: string;
  }) => apiRequest<any>("/api/trainer/profile", { method: "PUT", body: JSON.stringify(data) }),
  getTrainerAnalytics: () => apiRequest<any>("/api/trainer/analytics"),

  // Billing
  createCheckout: (tier: string, successUrl: string, cancelUrl: string) =>
    apiRequest<{ url: string }>("/api/billing/checkout", {
      method: "POST",
      body: JSON.stringify({ tier, successUrl, cancelUrl }),
    }),
  createPortal: (returnUrl: string) =>
    apiRequest<{ url: string }>("/api/billing/portal", {
      method: "POST",
      body: JSON.stringify({ returnUrl }),
    }),
  getBillingStatus: () => apiRequest<{ active: boolean; tier: string }>("/api/billing/status"),
};

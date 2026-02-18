export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: "User" | "Trainer" | "Admin";
  subscription?: {
    tier: string;
    status: string;
    currentPeriodEnd?: string;
  };
  trainerProfileId?: string;
}

export interface Workout {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  durationMinutes: number;
  category: string;
  difficulty: string;
  equipment?: string[];
  tags?: string[];
  calorieEstimate: number;
  isPremium: boolean;
  viewCount: number;
  averageRating: number;
  createdAt: string;
  trainer: TrainerSummary;
}

export interface TrainerSummary {
  id: string;
  displayName: string;
  profileImageUrl?: string;
  bio?: string;
}

export interface TrainerProfile extends TrainerSummary {
  bannerImageUrl?: string;
  specialties: string[];
  certificationDetails?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  websiteUrl?: string;
  isVerified: boolean;
  followerCount: number;
  isFollowing?: boolean;
  workouts?: Workout[];
}

export interface Program {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  durationWeeks: number;
  category: string;
  difficulty: string;
  isPremium: boolean;
  trainer: TrainerSummary;
  weeks?: ProgramWeek[];
}

export interface ProgramWeek {
  id: string;
  weekNumber: number;
  title?: string;
  description?: string;
  workouts: ProgramWorkoutEntry[];
}

export interface ProgramWorkoutEntry {
  id: string;
  dayOfWeek: number;
  orderInDay: number;
  isRestDay: boolean;
  workout?: {
    id: string;
    title: string;
    thumbnailUrl?: string;
    durationMinutes: number;
    category: string;
    difficulty: string;
  };
}

export interface WorkoutCompletion {
  id: string;
  completedAt: string;
  durationMinutes: number;
  caloriesBurned: number;
  rating?: number;
  notes?: string;
  workout: {
    id: string;
    title: string;
    thumbnailUrl?: string;
    category: string;
    difficulty: string;
    trainer: { id: string; displayName: string };
  };
}

export interface ProgressStats {
  totalWorkouts: number;
  totalMinutes: number;
  totalCalories: number;
  currentStreak: number;
  weeklyWorkouts: number;
  weeklyMinutes: number;
  weeklyCalories: number;
  avgPerWeek: number;
}

export interface Review {
  id: string;
  rating: number;
  comment?: string;
  createdAt: string;
  user: { id: string; name: string; avatarUrl?: string };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Favorite {
  id: string;
  createdAt: string;
  workout?: Workout;
  program?: Program;
}

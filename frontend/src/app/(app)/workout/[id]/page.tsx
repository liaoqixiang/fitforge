"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { VideoPlayer } from "@/components/workout/VideoPlayer";
import { api } from "@/lib/api-client";
import { DifficultyBadge, CategoryBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { Workout, Review } from "@/types";

// ---- Star rating helper ----
function StarRating({
  value,
  onChange,
  readonly = false,
  size = "md",
}: {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
  size?: "sm" | "md";
}) {
  const dim = size === "sm" ? "w-4 h-4" : "w-6 h-6";
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          onClick={() => onChange?.(star)}
          className={readonly ? "cursor-default" : "cursor-pointer hover:scale-110 transition-transform"}
        >
          <svg
            className={`${dim} ${star <= value ? "text-yellow-500" : "text-gray-300"}`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

// ---- Main page content (needs session context) ----
function WorkoutDetailContent() {
  const params = useParams();
  const id = params.id as string;
  const { data: session } = useSession();

  // Workout data
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Video
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);

  // Favorite
  const [isFavorited, setIsFavorited] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // Complete modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [completeDuration, setCompleteDuration] = useState("");
  const [completeRating, setCompleteRating] = useState(0);
  const [completeNotes, setCompleteNotes] = useState("");
  const [completeLoading, setCompleteLoading] = useState(false);
  const [completeSuccess, setCompleteSuccess] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Related workouts
  const [relatedWorkouts, setRelatedWorkouts] = useState<Workout[]>([]);

  // ---- Fetch workout ----
  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api
      .getWorkout(id)
      .then((data) => {
        setWorkout(data);
        setCompleteDuration(String(data.durationMinutes));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // ---- Fetch reviews ----
  useEffect(() => {
    if (!id) return;
    setReviewsLoading(true);
    api
      .getWorkoutReviews(id)
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [id]);

  // ---- Fetch related workouts ----
  useEffect(() => {
    api
      .getFeaturedWorkouts()
      .then((data) => setRelatedWorkouts((data || []).slice(0, 4)))
      .catch(() => setRelatedWorkouts([]));
  }, []);

  // ---- Load video URL ----
  const handlePlayVideo = useCallback(async () => {
    if (videoUrl || videoLoading) return;
    setVideoLoading(true);
    try {
      const { url } = await api.getVideoUrl(id);
      setVideoUrl(url);
    } catch {
      setError("Failed to load video. You may need a premium subscription.");
    } finally {
      setVideoLoading(false);
    }
  }, [id, videoUrl, videoLoading]);

  // ---- Complete workout ----
  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workout) return;
    setCompleteLoading(true);
    try {
      await api.completeWorkout({
        workoutId: workout.id,
        durationMinutes: parseInt(completeDuration, 10) || workout.durationMinutes,
        caloriesBurned: workout.calorieEstimate,
        rating: completeRating || undefined,
        notes: completeNotes || undefined,
      });
      setCompleteSuccess(true);
      setTimeout(() => {
        setCompleteModalOpen(false);
        setCompleteSuccess(false);
      }, 1500);
    } catch {
      setError("Failed to mark workout as complete.");
    } finally {
      setCompleteLoading(false);
    }
  };

  // ---- Add to favorites ----
  const handleFavorite = async () => {
    if (!workout) return;
    setFavoriteLoading(true);
    try {
      await api.addFavorite({ workoutId: workout.id });
      setIsFavorited(true);
    } catch {
      // silently handle
    } finally {
      setFavoriteLoading(false);
    }
  };

  // ---- Submit review ----
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewRating || !id) return;
    setReviewSubmitting(true);
    try {
      const newReview = await api.createReview(id, reviewRating, reviewComment || undefined);
      setReviews((prev) => [newReview, ...prev]);
      setReviewRating(0);
      setReviewComment("");
    } catch {
      setError("Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  // ---- Format date helper ----
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // ---- Loading state ----
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-6">
            <div className="aspect-video bg-gray-200 rounded-2xl" />
            <div className="h-8 bg-gray-200 rounded w-2/3" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="h-32 bg-gray-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  // ---- Error state ----
  if (error && !workout) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center py-20">
            <p className="text-red-600 text-lg font-medium">{error}</p>
            <Link href="/browse" className="text-orange-600 hover:text-orange-700 mt-4 inline-block font-medium">
              Back to Browse
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!workout) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Error banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700 ml-4">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ===== Left column: Video + Details ===== */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <div className="relative">
              {videoUrl ? (
                <VideoPlayer src={videoUrl} poster={workout.thumbnailUrl} />
              ) : (
                <div
                  className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden cursor-pointer group"
                  onClick={handlePlayVideo}
                >
                  {workout.thumbnailUrl ? (
                    <img
                      src={workout.thumbnailUrl}
                      alt={workout.title}
                      className="w-full h-full object-cover opacity-80"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-900 to-gray-900" />
                  )}

                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                    {videoLoading ? (
                      <div className="w-16 h-16 bg-orange-600/90 rounded-full flex items-center justify-center">
                        <svg className="animate-spin w-8 h-8 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-orange-600/90 rounded-full flex items-center justify-center hover:bg-orange-600 transition-colors">
                        <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Title + Trainer */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{workout.title}</h1>

              <Link
                href={`/trainer/${workout.trainer.id}`}
                className="flex items-center gap-3 mt-4 group/trainer"
              >
                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                  {workout.trainer.profileImageUrl ? (
                    <img
                      src={workout.trainer.profileImageUrl}
                      alt={workout.trainer.displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-semibold text-gray-500 bg-orange-100">
                      {workout.trainer.displayName[0]}
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 group-hover/trainer:text-orange-600 transition-colors">
                    {workout.trainer.displayName}
                  </p>
                  <p className="text-xs text-gray-500">Trainer</p>
                </div>
              </Link>
            </div>

            {/* Metadata badges */}
            <div className="flex flex-wrap items-center gap-3">
              <CategoryBadge category={workout.category} />
              <DifficultyBadge difficulty={workout.difficulty} />

              <div className="flex items-center gap-1 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
                <span>{workout.durationMinutes} min</span>
              </div>

              <div className="flex items-center gap-1 text-sm text-gray-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z"
                  />
                </svg>
                <span>{workout.calorieEstimate} cal</span>
              </div>

              {workout.averageRating > 0 && (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <span>{workout.averageRating.toFixed(1)}</span>
                </div>
              )}

              <span className="text-xs text-gray-400">{workout.viewCount} views</span>
            </div>

            {/* Description */}
            {workout.description && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-2">About this workout</h2>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{workout.description}</p>
              </div>
            )}

            {/* Equipment */}
            {workout.equipment && workout.equipment.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-3">Equipment Needed</h2>
                <div className="flex flex-wrap gap-2">
                  {workout.equipment.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700"
                    >
                      <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* ===== Reviews Section ===== */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Reviews</h2>

              {/* Write a review form */}
              {session && (
                <form onSubmit={handleSubmitReview} className="mb-8 pb-6 border-b border-gray-100">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Write a Review</h3>
                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">Your rating</label>
                    <StarRating value={reviewRating} onChange={setReviewRating} />
                  </div>
                  <div className="mb-3">
                    <label className="block text-xs text-gray-500 mb-1">Comment (optional)</label>
                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                      placeholder="Share your experience with this workout..."
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    loading={reviewSubmitting}
                    disabled={!reviewRating}
                  >
                    Submit Review
                  </Button>
                </form>
              )}

              {/* Reviews list */}
              {reviewsLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse flex gap-3">
                      <div className="w-9 h-9 bg-gray-200 rounded-full shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-1/4" />
                        <div className="h-3 bg-gray-200 rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-8">
                  No reviews yet. Be the first to share your thoughts!
                </p>
              ) : (
                <div className="space-y-5">
                  {reviews.map((review) => (
                    <div key={review.id} className="flex gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden shrink-0">
                        {review.user.avatarUrl ? (
                          <img
                            src={review.user.avatarUrl}
                            alt={review.user.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-semibold text-gray-500 bg-orange-50">
                            {review.user.name[0]}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-gray-900">{review.user.name}</span>
                          <StarRating value={review.rating} readonly size="sm" />
                          <span className="text-xs text-gray-400">{formatDate(review.createdAt)}</span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-gray-600 mt-1 leading-relaxed">{review.comment}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ===== Right column: Actions + Related ===== */}
          <div className="space-y-6">
            {/* Action buttons card */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4 sticky top-24">
              <Button
                className="w-full"
                size="lg"
                onClick={() => setCompleteModalOpen(true)}
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                </svg>
                Mark as Complete
              </Button>

              <Button
                variant={isFavorited ? "secondary" : "outline"}
                className="w-full"
                size="lg"
                onClick={handleFavorite}
                loading={favoriteLoading}
                disabled={isFavorited}
              >
                <svg
                  className={`w-5 h-5 mr-2 ${isFavorited ? "text-red-400" : "text-gray-500"}`}
                  fill={isFavorited ? "currentColor" : "none"}
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
                  />
                </svg>
                {isFavorited ? "Favorited" : "Add to Favorites"}
              </Button>

              {/* Quick stats */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="bg-orange-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-orange-600">{workout.durationMinutes}</p>
                  <p className="text-xs text-gray-500">Minutes</p>
                </div>
                <div className="bg-orange-50 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-orange-600">{workout.calorieEstimate}</p>
                  <p className="text-xs text-gray-500">Calories</p>
                </div>
              </div>
            </div>

            {/* Related Workouts */}
            {relatedWorkouts.length > 0 && (
              <div className="bg-white rounded-2xl border border-gray-200 p-6">
                <h2 className="text-sm font-semibold text-gray-900 mb-4">Related Workouts</h2>
                <div className="space-y-3">
                  {relatedWorkouts.map((rw) => (
                    <Link
                      key={rw.id}
                      href={`/workout/${rw.id}`}
                      className="flex gap-3 group/related"
                    >
                      <div className="w-24 h-16 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                        {rw.thumbnailUrl ? (
                          <img
                            src={rw.thumbnailUrl}
                            alt={rw.title}
                            className="w-full h-full object-cover group-hover/related:scale-105 transition-transform"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-orange-100 to-pink-100">
                            <svg className="w-6 h-6 text-orange-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 line-clamp-1 group-hover/related:text-orange-600 transition-colors">
                          {rw.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{rw.trainer.displayName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-gray-400">{rw.durationMinutes} min</span>
                          <span className="text-xs text-gray-300">|</span>
                          <span className="text-xs text-gray-400">{rw.category}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* ===== Complete Workout Modal ===== */}
      <Modal open={completeModalOpen} onClose={() => setCompleteModalOpen(false)} title="Mark as Complete">
        {completeSuccess ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-gray-900">Workout Complete!</p>
            <p className="text-sm text-gray-500 mt-1">Great job! Your progress has been recorded.</p>
          </div>
        ) : (
          <form onSubmit={handleComplete} className="space-y-5">
            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration (minutes)
              </label>
              <input
                type="number"
                min={1}
                value={completeDuration}
                onChange={(e) => setCompleteDuration(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="How long did you work out?"
                required
              />
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                How would you rate this workout?
              </label>
              <StarRating value={completeRating} onChange={setCompleteRating} />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                value={completeNotes}
                onChange={(e) => setCompleteNotes(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
                placeholder="How did it go? Any modifications?"
              />
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full" size="lg" loading={completeLoading}>
              Complete Workout
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}

// ---- Page wrapper with SessionProvider ----
export default function WorkoutDetailPage() {
  return (
    <SessionProvider>
      <WorkoutDetailContent />
    </SessionProvider>
  );
}

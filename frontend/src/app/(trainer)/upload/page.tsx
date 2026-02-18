"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { api } from "@/lib/api-client";

const categories = [
  { value: "Strength", label: "Strength" },
  { value: "Cardio", label: "Cardio" },
  { value: "Yoga", label: "Yoga" },
  { value: "HIIT", label: "HIIT" },
  { value: "Flexibility", label: "Flexibility" },
  { value: "Pilates", label: "Pilates" },
  { value: "Boxing", label: "Boxing" },
  { value: "Dance", label: "Dance" },
];

const difficulties = [
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Advanced", label: "Advanced" },
];

function UploadContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [loadingWorkout, setLoadingWorkout] = useState(isEditMode);

  const [form, setForm] = useState({
    title: "",
    description: "",
    durationMinutes: 30,
    category: "Strength",
    difficulty: "Intermediate",
    equipment: "",
    tags: "",
    calorieEstimate: 200,
    isPremium: false,
    isPublished: false,
  });

  useEffect(() => {
    if (editId) {
      api.getWorkout(editId).then((workout: any) => {
        setForm({
          title: workout.title || "",
          description: workout.description || "",
          durationMinutes: workout.durationMinutes || 30,
          category: workout.category || "Strength",
          difficulty: workout.difficulty || "Intermediate",
          equipment: workout.equipment?.join(", ") || "",
          tags: workout.tags?.join(", ") || "",
          calorieEstimate: workout.calorieEstimate || 200,
          isPremium: workout.isPremium || false,
          isPublished: workout.isPublished ?? false,
        });
      }).finally(() => setLoadingWorkout(false));
    }
  }, [editId]);

  const updateForm = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const workoutData = {
        ...form,
        equipment: form.equipment ? form.equipment.split(",").map((s) => s.trim()) : [],
        tags: form.tags ? form.tags.split(",").map((s) => s.trim()) : [],
      };

      let workoutId: string;

      if (isEditMode) {
        await api.updateWorkout(editId!, workoutData);
        workoutId = editId!;
      } else {
        const { id } = await api.createWorkout(workoutData);
        workoutId = id;
      }

      // Upload video if selected
      if (videoFile) {
        setUploading(true);
        const { uploadUrl } = await api.getUploadUrl(workoutId);

        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener("progress", (e) => {
          if (e.lengthComputable) {
            setUploadProgress(Math.round((e.loaded / e.total) * 100));
          }
        });

        await new Promise<void>((resolve, reject) => {
          xhr.onload = () => (xhr.status < 400 ? resolve() : reject());
          xhr.onerror = reject;
          xhr.open("PUT", uploadUrl);
          xhr.setRequestHeader("x-ms-blob-type", "BlockBlob");
          xhr.setRequestHeader("Content-Type", "video/mp4");
          xhr.send(videoFile);
        });

        setUploading(false);
      }

      router.push("/manage-workouts");
    } catch (err) {
      console.error(err);
      setSaving(false);
      setUploading(false);
    }
  };

  if (loadingWorkout) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        {isEditMode ? "Edit Workout" : "Upload Workout"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Workout Details</h2>

          <Input label="Title" value={form.title} onChange={(e) => updateForm("title", e.target.value)} required />
          <Textarea label="Description" rows={4} value={form.description} onChange={(e) => updateForm("description", e.target.value)} />

          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" options={categories} value={form.category} onChange={(e) => updateForm("category", e.target.value)} />
            <Select label="Difficulty" options={difficulties} value={form.difficulty} onChange={(e) => updateForm("difficulty", e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input label="Duration (minutes)" type="number" min={1} value={form.durationMinutes} onChange={(e) => updateForm("durationMinutes", parseInt(e.target.value))} />
            <Input label="Calorie Estimate" type="number" min={0} value={form.calorieEstimate} onChange={(e) => updateForm("calorieEstimate", parseInt(e.target.value))} />
          </div>

          <Input label="Equipment (comma separated)" placeholder="dumbbells, mat, none" value={form.equipment} onChange={(e) => updateForm("equipment", e.target.value)} />
          <Input label="Tags (comma separated)" placeholder="full body, beginner friendly" value={form.tags} onChange={(e) => updateForm("tags", e.target.value)} />

          <div className="flex items-center gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isPremium} onChange={(e) => updateForm("isPremium", e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
              <span className="text-sm text-gray-700">Premium content</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => updateForm("isPublished", e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-orange-600 focus:ring-orange-500" />
              <span className="text-sm text-gray-700">Publish immediately</span>
            </label>
          </div>
        </div>

        {/* Video Upload */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {isEditMode ? "Replace Video (optional)" : "Video File"}
          </h2>
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
            {videoFile ? (
              <div>
                <p className="text-sm font-medium text-gray-900">{videoFile.name}</p>
                <p className="text-xs text-gray-500 mt-1">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                <button type="button" onClick={() => setVideoFile(null)} className="text-xs text-red-500 mt-2 hover:text-red-700">Remove</button>
              </div>
            ) : (
              <>
                <svg className="w-10 h-10 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                </svg>
                <p className="text-sm text-gray-500 mb-2">Drop your video here or click to browse</p>
                <input type="file" accept="video/mp4,video/webm" onChange={(e) => setVideoFile(e.target.files?.[0] || null)} className="text-sm" />
              </>
            )}
          </div>

          {uploading && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-500 mb-1">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-orange-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <Button type="submit" size="lg" loading={saving || uploading}>
            {uploading ? "Uploading Video..." : isEditMode ? "Update Workout" : "Create Workout"}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function UploadPage() {
  return (
    <SessionProvider>
      <Navbar />
      <Suspense fallback={
        <div className="max-w-2xl mx-auto px-4 py-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-gray-200 rounded-xl" />)}
          </div>
        </div>
      }>
        <UploadContent />
      </Suspense>
    </SessionProvider>
  );
}

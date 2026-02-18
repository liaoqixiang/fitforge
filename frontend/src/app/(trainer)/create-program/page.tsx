"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { api } from "@/lib/api-client";
import type { Workout } from "@/types";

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

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface WeekData {
  weekNumber: number;
  title: string;
  description: string;
  workouts: { workoutId: string; dayOfWeek: number; orderInDay: number; isRestDay: boolean }[];
}

function CreateProgramContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [availableWorkouts, setAvailableWorkouts] = useState<Workout[]>([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    durationWeeks: 4,
    category: "Strength",
    difficulty: "Intermediate",
    isPremium: false,
    isPublished: false,
  });

  const [weeks, setWeeks] = useState<WeekData[]>([
    { weekNumber: 1, title: "", description: "", workouts: [] },
  ]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await api.getWorkouts({ limit: "100" });
        setAvailableWorkouts(res.items);

        if (editId) {
          const program = await api.getProgram(editId);
          setForm({
            title: program.title || "",
            description: program.description || "",
            durationWeeks: program.durationWeeks || 4,
            category: program.category || "Strength",
            difficulty: program.difficulty || "Intermediate",
            isPremium: program.isPremium || false,
            isPublished: program.isPublished ?? false,
          });

          if (program.weeks && program.weeks.length > 0) {
            setWeeks(
              program.weeks.map((w: any) => ({
                weekNumber: w.weekNumber,
                title: w.title || "",
                description: w.description || "",
                workouts: w.workouts?.map((pw: any) => ({
                  workoutId: pw.workout?.id || "",
                  dayOfWeek: pw.dayOfWeek,
                  orderInDay: pw.orderInDay,
                  isRestDay: pw.isRestDay,
                })) || [],
              }))
            );
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
  }, [editId]);

  const updateForm = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const addWeek = () => {
    setWeeks((prev) => [
      ...prev,
      { weekNumber: prev.length + 1, title: "", description: "", workouts: [] },
    ]);
  };

  const removeWeek = (idx: number) => {
    setWeeks((prev) => {
      const updated = prev.filter((_, i) => i !== idx);
      return updated.map((w, i) => ({ ...w, weekNumber: i + 1 }));
    });
  };

  const updateWeek = (idx: number, field: string, value: string) => {
    setWeeks((prev) => prev.map((w, i) => (i === idx ? { ...w, [field]: value } : w)));
  };

  const addWorkoutToDay = (weekIdx: number, dayOfWeek: number) => {
    setWeeks((prev) =>
      prev.map((w, i) => {
        if (i !== weekIdx) return w;
        const dayWorkouts = w.workouts.filter((pw) => pw.dayOfWeek === dayOfWeek);
        return {
          ...w,
          workouts: [
            ...w.workouts,
            { workoutId: "", dayOfWeek, orderInDay: dayWorkouts.length, isRestDay: false },
          ],
        };
      })
    );
  };

  const updateWorkoutInWeek = (weekIdx: number, workoutIdx: number, workoutId: string) => {
    setWeeks((prev) =>
      prev.map((w, i) => {
        if (i !== weekIdx) return w;
        return {
          ...w,
          workouts: w.workouts.map((pw, j) => (j === workoutIdx ? { ...pw, workoutId } : pw)),
        };
      })
    );
  };

  const removeWorkoutFromWeek = (weekIdx: number, workoutIdx: number) => {
    setWeeks((prev) =>
      prev.map((w, i) => {
        if (i !== weekIdx) return w;
        return { ...w, workouts: w.workouts.filter((_, j) => j !== workoutIdx) };
      })
    );
  };

  const toggleRestDay = (weekIdx: number, dayOfWeek: number) => {
    setWeeks((prev) =>
      prev.map((w, i) => {
        if (i !== weekIdx) return w;
        const hasRest = w.workouts.some((pw) => pw.dayOfWeek === dayOfWeek && pw.isRestDay);
        if (hasRest) {
          return { ...w, workouts: w.workouts.filter((pw) => !(pw.dayOfWeek === dayOfWeek && pw.isRestDay)) };
        }
        return {
          ...w,
          workouts: [
            ...w.workouts.filter((pw) => pw.dayOfWeek !== dayOfWeek),
            { workoutId: "", dayOfWeek, orderInDay: 0, isRestDay: true },
          ],
        };
      })
    );
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const programData = {
        ...form,
        weeks: weeks.map((w) => ({
          weekNumber: w.weekNumber,
          title: w.title || null,
          description: w.description || null,
          workouts: w.workouts
            .filter((pw) => pw.isRestDay || pw.workoutId)
            .map((pw) => ({
              workoutId: pw.workoutId || "00000000-0000-0000-0000-000000000000",
              dayOfWeek: pw.dayOfWeek,
              orderInDay: pw.orderInDay,
              isRestDay: pw.isRestDay,
            })),
        })),
      };

      if (isEditMode) {
        await api.updateProgram(editId!, programData);
      } else {
        await api.createProgram(programData);
      }

      router.push("/manage-programs");
    } catch (err) {
      console.error(err);
      setSaving(false);
    }
  };

  if (loadingData) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        {isEditMode ? "Edit Program" : "Create Program"}
      </h1>

      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-8">
        {[1, 2].map((s) => (
          <button
            key={s}
            onClick={() => setStep(s)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              step === s ? "bg-orange-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
              step === s ? "bg-white text-orange-600" : "bg-gray-300 text-white"
            }`}>{s}</span>
            {s === 1 ? "Details" : "Schedule"}
          </button>
        ))}
      </div>

      {/* Step 1: Program Details */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-900">Program Details</h2>

          <Input label="Title" value={form.title} onChange={(e) => updateForm("title", e.target.value)} required />
          <Textarea label="Description" rows={4} value={form.description} onChange={(e) => updateForm("description", e.target.value)} />

          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" options={categories} value={form.category} onChange={(e) => updateForm("category", e.target.value)} />
            <Select label="Difficulty" options={difficulties} value={form.difficulty} onChange={(e) => updateForm("difficulty", e.target.value)} />
          </div>

          <Input
            label="Duration (weeks)"
            type="number"
            min={1}
            max={52}
            value={form.durationWeeks}
            onChange={(e) => updateForm("durationWeeks", parseInt(e.target.value))}
          />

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

          <div className="flex justify-end pt-2">
            <Button onClick={() => setStep(2)}>Next: Schedule</Button>
          </div>
        </div>
      )}

      {/* Step 2: Weekly Schedule */}
      {step === 2 && (
        <div className="space-y-6">
          {weeks.map((week, weekIdx) => (
            <div key={weekIdx} className="bg-white rounded-2xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Week {week.weekNumber}</h2>
                {weeks.length > 1 && (
                  <button
                    onClick={() => removeWeek(weekIdx)}
                    className="text-sm text-red-500 hover:text-red-700"
                  >
                    Remove week
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <Input
                  label="Week Title (optional)"
                  placeholder="e.g. Foundation Week"
                  value={week.title}
                  onChange={(e) => updateWeek(weekIdx, "title", e.target.value)}
                />
                <Input
                  label="Description (optional)"
                  placeholder="Focus on form..."
                  value={week.description}
                  onChange={(e) => updateWeek(weekIdx, "description", e.target.value)}
                />
              </div>

              <div className="space-y-3">
                {dayNames.map((dayName, dayIdx) => {
                  const dayWorkouts = week.workouts
                    .map((pw, origIdx) => ({ ...pw, origIdx }))
                    .filter((pw) => pw.dayOfWeek === dayIdx);
                  const isRestDay = dayWorkouts.some((pw) => pw.isRestDay);

                  return (
                    <div key={dayIdx} className="border border-gray-100 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">{dayName}</span>
                        <div className="flex items-center gap-2">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isRestDay}
                              onChange={() => toggleRestDay(weekIdx, dayIdx)}
                              className="w-3.5 h-3.5 rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                            />
                            <span className="text-xs text-gray-500">Rest day</span>
                          </label>
                          {!isRestDay && (
                            <button
                              onClick={() => addWorkoutToDay(weekIdx, dayIdx)}
                              className="text-xs text-orange-600 hover:text-orange-700 font-medium"
                            >
                              + Add workout
                            </button>
                          )}
                        </div>
                      </div>

                      {isRestDay ? (
                        <p className="text-xs text-gray-400 italic">Rest day</p>
                      ) : (
                        <div className="space-y-2">
                          {dayWorkouts.filter((pw) => !pw.isRestDay).map((pw) => (
                            <div key={pw.origIdx} className="flex items-center gap-2">
                              <select
                                value={pw.workoutId}
                                onChange={(e) => updateWorkoutInWeek(weekIdx, pw.origIdx, e.target.value)}
                                className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                              >
                                <option value="">Select a workout...</option>
                                {availableWorkouts.map((w) => (
                                  <option key={w.id} value={w.id}>
                                    {w.title} ({w.durationMinutes} min - {w.category})
                                  </option>
                                ))}
                              </select>
                              <button
                                onClick={() => removeWorkoutFromWeek(weekIdx, pw.origIdx)}
                                className="p-1 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                              </button>
                            </div>
                          ))}
                          {dayWorkouts.filter((pw) => !pw.isRestDay).length === 0 && (
                            <p className="text-xs text-gray-300 italic">No workouts assigned</p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <button
            onClick={addWeek}
            className="w-full border-2 border-dashed border-gray-300 rounded-2xl p-4 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-400 transition-colors"
          >
            + Add Week
          </button>

          <div className="flex gap-3">
            <Button onClick={() => setStep(1)} variant="outline">Back</Button>
            <Button onClick={handleSubmit} loading={saving} size="lg">
              {isEditMode ? "Update Program" : "Create Program"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CreateProgramPage() {
  return (
    <SessionProvider>
      <Navbar />
      <Suspense fallback={
        <div className="max-w-3xl mx-auto px-4 py-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-gray-200 rounded-xl" />)}
          </div>
        </div>
      }>
        <CreateProgramContent />
      </Suspense>
    </SessionProvider>
  );
}

"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { api } from "@/lib/api-client";

function TrainerSettingsContent() {
  const { data: session } = useSession();
  const [trainer, setTrainer] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (session?.userId) {
      api.getMe().then((user) => {
        if (user.trainerProfileId) {
          api.getTrainer(user.trainerProfileId).then(setTrainer);
        }
      }).finally(() => setLoading(false));
    }
  }, [session]);

  if (loading) {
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
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Trainer Profile</h1>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-5">
        <Input label="Display Name" defaultValue={trainer?.displayName || ""} />
        <Textarea label="Bio" rows={4} defaultValue={trainer?.bio || ""} placeholder="Tell your followers about yourself..." />
        <Input label="Specialties (comma separated)" defaultValue={trainer?.specialties?.join(", ") || ""} placeholder="HIIT, Strength Training, Yoga" />
        <Input label="Certifications" defaultValue={trainer?.certificationDetails || ""} placeholder="ACE Certified Personal Trainer..." />

        <div className="border-t border-gray-100 pt-5">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Social Links</h3>
          <div className="space-y-4">
            <Input label="Instagram URL" defaultValue={trainer?.instagramUrl || ""} placeholder="https://instagram.com/..." />
            <Input label="YouTube URL" defaultValue={trainer?.youtubeUrl || ""} placeholder="https://youtube.com/..." />
            <Input label="Website URL" defaultValue={trainer?.websiteUrl || ""} placeholder="https://..." />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button loading={saving}>Save Profile</Button>
          {saved && <span className="text-sm text-green-600 font-medium">Saved!</span>}
        </div>
      </div>
    </div>
  );
}

export default function TrainerSettingsPage() {
  return (
    <SessionProvider>
      <Navbar />
      <TrainerSettingsContent />
    </SessionProvider>
  );
}

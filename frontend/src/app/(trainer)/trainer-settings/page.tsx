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
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    displayName: "",
    bio: "",
    specialties: "",
    certificationDetails: "",
    instagramUrl: "",
    youtubeUrl: "",
    websiteUrl: "",
  });

  useEffect(() => {
    if (session?.userId) {
      api.getMe().then((user) => {
        if (user.trainerProfileId) {
          api.getTrainer(user.trainerProfileId).then((trainer: any) => {
            setForm({
              displayName: trainer.displayName || "",
              bio: trainer.bio || "",
              specialties: trainer.specialties?.join(", ") || "",
              certificationDetails: trainer.certificationDetails || "",
              instagramUrl: trainer.instagramUrl || "",
              youtubeUrl: trainer.youtubeUrl || "",
              websiteUrl: trainer.websiteUrl || "",
            });
          });
        }
      }).finally(() => setLoading(false));
    }
  }, [session]);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await api.updateTrainerProfile({
        displayName: form.displayName,
        bio: form.bio,
        specialties: form.specialties ? form.specialties.split(",").map((s) => s.trim()).filter(Boolean) : [],
        certificationDetails: form.certificationDetails,
        instagramUrl: form.instagramUrl,
        youtubeUrl: form.youtubeUrl,
        websiteUrl: form.websiteUrl,
      });

      if (form.displayName) {
        await api.updateProfile({ name: form.displayName });
      }

      setSaved(true);
    } catch (err: any) {
      setError(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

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
        <Input label="Display Name" value={form.displayName} onChange={(e) => updateField("displayName", e.target.value)} />
        <Textarea label="Bio" rows={4} value={form.bio} onChange={(e) => updateField("bio", e.target.value)} placeholder="Tell your followers about yourself..." />
        <Input label="Specialties (comma separated)" value={form.specialties} onChange={(e) => updateField("specialties", e.target.value)} placeholder="HIIT, Strength Training, Yoga" />
        <Input label="Certifications" value={form.certificationDetails} onChange={(e) => updateField("certificationDetails", e.target.value)} placeholder="ACE Certified Personal Trainer..." />

        <div className="border-t border-gray-100 pt-5">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Social Links</h3>
          <div className="space-y-4">
            <Input label="Instagram URL" value={form.instagramUrl} onChange={(e) => updateField("instagramUrl", e.target.value)} placeholder="https://instagram.com/..." />
            <Input label="YouTube URL" value={form.youtubeUrl} onChange={(e) => updateField("youtubeUrl", e.target.value)} placeholder="https://youtube.com/..." />
            <Input label="Website URL" value={form.websiteUrl} onChange={(e) => updateField("websiteUrl", e.target.value)} placeholder="https://..." />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <Button loading={saving} onClick={handleSave}>Save Profile</Button>
          {saved && <span className="text-sm text-green-600 font-medium">Saved!</span>}
          {error && <span className="text-sm text-red-600 font-medium">{error}</span>}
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

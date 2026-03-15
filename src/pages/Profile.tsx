import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { getProfile, saveProfile } from "@/lib/api";

const Profile = () => {
  const [profile, setProfile] = useState({
    name: "User",
    age: "25",
    weight: "65",
    height: "170",
    bodyFat: "20",
    vegan: "no",
    allergy: "None",
  });
  const [computed, setComputed] = useState({ calories: 2000, protein: 75, carbs: 250, fat: 65 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then((data) => {
        if (data) {
          setProfile({
            name: data.name ?? "User",
            age: String(data.age ?? 25),
            weight: String(data.weight ?? 65),
            height: String(data.height ?? 170),
            bodyFat: String(data.body_fat ?? 20),
            vegan: data.vegan ?? "no",
            allergy: data.allergy ?? "None",
          });
          setComputed({ calories: data.calories, protein: data.protein, carbs: data.carbs, fat: data.fat });
        }
      })
      .catch(() => {
        // Use localStorage fallback
        const profileStr = localStorage.getItem("nutritrack-profile");
        if (profileStr) {
          const p = JSON.parse(profileStr);
          setProfile(p);
        }
      });
  }, []);

  // Live BMR calculation
  const weight = parseFloat(profile.weight) || 0;
  const height = parseFloat(profile.height) || 0;
  const age = parseFloat(profile.age) || 0;
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  const calories = Math.round(bmr * 1.4);
  const protein = Math.round(weight * 1.2);
  const carbs = Math.round((calories * 0.45) / 4);
  const fat = Math.round((calories * 0.25) / 9);
  const bmi = weight / ((height / 100) ** 2);
  const status = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy Weight" : bmi < 30 ? "Overweight" : "Obese";

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await saveProfile({
        name: profile.name,
        age: parseFloat(profile.age),
        weight: parseFloat(profile.weight),
        height: parseFloat(profile.height),
        body_fat: parseFloat(profile.bodyFat),
        vegan: profile.vegan,
        allergy: profile.allergy,
      });
      setComputed({ calories: result.calories, protein: result.protein, carbs: result.carbs, fat: result.fat });
      // Also update localStorage for offline fallback
      localStorage.setItem("nutritrack-profile", JSON.stringify({ ...profile, calories: result.calories, protein: result.protein, carbs: result.carbs, fat: result.fat }));
      toast.success("Profile saved successfully!");
    } catch {
      toast.error("Could not save profile. Is the Flask server running?");
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
            <User className="w-10 h-10 text-accent-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">Your Profile</h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-card space-y-6"
        >
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Name", key: "name", type: "text" },
              { label: "Age", key: "age", type: "number" },
              { label: "Weight (kg)", key: "weight", type: "number" },
              { label: "Height (cm)", key: "height", type: "number" },
              { label: "Body Fat %", key: "bodyFat", type: "number" },
              { label: "Allergies", key: "allergy", type: "text" },
            ].map((field) => (
              <div key={field.key}>
                <Label className="text-sm text-muted-foreground">{field.label}</Label>
                <Input
                  type={field.type}
                  value={profile[field.key as keyof typeof profile]}
                  onChange={(e) => setProfile({ ...profile, [field.key]: e.target.value })}
                  className="mt-1 rounded-lg"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-4 items-center">
            <Label className="text-sm text-muted-foreground">Vegan</Label>
            <select
              value={profile.vegan}
              onChange={(e) => setProfile({ ...profile, vegan: e.target.value })}
              className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select>
          </div>
          <Button onClick={handleSave} disabled={saving} className="w-full bg-primary text-primary-foreground rounded-xl h-11">
            <Save className="w-4 h-4 mr-2" /> {saving ? "Saving..." : "Save Profile"}
          </Button>
        </motion.div>

        {/* Calculated Daily Requirements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="mt-6 bg-card border border-border rounded-2xl p-6 shadow-card"
        >
          <h2 className="font-display text-xl font-semibold text-foreground mb-1">Daily Requirements</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Status: <span className="text-primary font-medium">{status}</span> (BMI: {isNaN(bmi) ? "—" : bmi.toFixed(1)})
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Calories", value: `${calories} kcal`, color: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300" },
              { label: "Protein", value: `${protein}g`, color: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300" },
              { label: "Carbs", value: `${carbs}g`, color: "bg-accent text-accent-foreground" },
              { label: "Fat", value: `${fat}g`, color: "bg-muted text-muted-foreground" },
            ].map((n) => (
              <div key={n.label} className={`rounded-xl p-4 text-center ${n.color}`}>
                <p className="text-xs font-medium opacity-70">{n.label}</p>
                <p className="text-xl font-bold">{n.value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { getRecommendations, getProfile, MealRecommendation, Profile } from "@/lib/api";
import { toast } from "sonner";

const dishTypes = ["Stir-Fried", "Curry", "Toast", "Grilled", "Boiled", "Steamed", "Raw"];

const Recommendations = () => {
  const [prefs, setPrefs] = useState({ breakfast: "", lunch: "", snack: "", dinner: "" });
  const [recs, setRecs] = useState<MealRecommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<Partial<Profile>>({});

  useEffect(() => {
    getProfile().then(setProfile).catch(() => {});
  }, []);

  const generate = async () => {
    setLoading(true);
    try {
      const data = await getRecommendations(profile);
      setRecs(data.recommendations);
    } catch {
      toast.error("Could not generate recommendations. Is the Flask server running?");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold text-foreground">Diet Recommendations</h1>
          <p className="text-muted-foreground">Get personalized meal suggestions based on your preferences</p>
        </motion.div>

        {/* Preference Setup */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-card mb-8"
        >
          <h2 className="font-display font-semibold text-foreground mb-4">Setup Your Preferences</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {(["breakfast", "lunch", "snack", "dinner"] as const).map((meal) => (
              <div key={meal}>
                <Label className="text-sm text-muted-foreground capitalize">{meal}</Label>
                <Select value={prefs[meal]} onValueChange={(v) => setPrefs({ ...prefs, [meal]: v })}>
                  <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    {dishTypes.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </div>
          <Button onClick={generate} disabled={loading} className="bg-primary text-primary-foreground rounded-xl">
            <Sparkles className="w-4 h-4 mr-2" /> {loading ? "Generating..." : "Generate Recommendations"}
          </Button>
        </motion.div>

        {/* Results */}
        {recs && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-foreground">Today's Meal Plan</h2>
              <Button variant="ghost" size="sm" onClick={generate} className="text-primary">
                <RefreshCw className="w-4 h-4 mr-1" /> Refresh
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {recs.map((r) => (
                <div key={r.meal} className="bg-card border border-border rounded-2xl p-5 shadow-card">
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">{r.meal}</span>
                  <h3 className="font-display text-lg font-semibold text-foreground mt-1">{r.name}</h3>
                  <div className="grid grid-cols-4 gap-2 mt-4">
                    {[
                      { label: "Cal", value: r.calories },
                      { label: "Protein", value: `${r.protein}g` },
                      { label: "Carbs", value: `${r.carbs}g` },
                      { label: "Fat", value: `${r.fat}g` },
                    ].map((n) => (
                      <div key={n.label} className="text-center bg-muted rounded-lg py-2">
                        <p className="text-xs text-muted-foreground">{n.label}</p>
                        <p className="text-sm font-bold text-foreground">{n.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Recommendations;

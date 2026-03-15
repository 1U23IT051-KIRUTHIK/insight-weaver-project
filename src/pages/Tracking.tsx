import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { getMeals, addMeal, deleteMeal, getProfile, MealEntry } from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";

type MealType = "Breakfast" | "Lunch" | "Snack" | "Dinner";
const mealTypes: MealType[] = ["Breakfast", "Lunch", "Snack", "Dinner"];

const Tracking = () => {
  const [meals, setMeals] = useState<Record<MealType, MealEntry[]>>({
    Breakfast: [], Lunch: [], Snack: [], Dinner: [],
  });
  const [adding, setAdding] = useState<MealType | null>(null);
  const [form, setForm] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  const [goals, setGoals] = useState({ calories: 2000, protein: 75, carbs: 250, fat: 65 });
  const [loading, setLoading] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");

  useEffect(() => {
    loadMeals();
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      const profile = await getProfile();
      if (profile?.calories) {
        setGoals({ calories: profile.calories, protein: profile.protein, carbs: profile.carbs, fat: profile.fat });
        // Also update localStorage as fallback
        localStorage.setItem("nutritrack-profile", JSON.stringify(profile));
      }
    } catch {
      // Use localStorage fallback
      const profileStr = localStorage.getItem("nutritrack-profile");
      if (profileStr) setGoals(JSON.parse(profileStr));
    }
  };

  const loadMeals = async () => {
    try {
      const data = await getMeals(today);
      const grouped: Record<MealType, MealEntry[]> = { Breakfast: [], Lunch: [], Snack: [], Dinner: [] };
      for (const entry of data) {
        const mt = entry.meal_type as MealType;
        if (grouped[mt]) grouped[mt].push(entry);
      }
      setMeals(grouped);
    } catch {
      toast.error("Failed to load meals. Is the Flask server running?");
    }
  };

  const handleAdd = async (meal: MealType) => {
    if (!form.name || !form.calories) return;
    setLoading(true);
    try {
      await addMeal({
        meal_type: meal,
        food_name: form.name,
        calories: parseFloat(form.calories) || 0,
        protein: parseFloat(form.protein) || 0,
        carbs: parseFloat(form.carbs) || 0,
        fat: parseFloat(form.fat) || 0,
      });
      setForm({ name: "", calories: "", protein: "", carbs: "", fat: "" });
      setAdding(null);
      await loadMeals();
      toast.success("Food added successfully!");
    } catch {
      toast.error("Failed to add food. Is the Flask server running?");
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMeal(id);
      await loadMeals();
    } catch {
      toast.error("Failed to delete entry.");
    }
  };

  const totals = Object.values(meals).flat().reduce(
    (acc, m) => ({ calories: acc.calories + m.calories, protein: acc.protein + m.protein, carbs: acc.carbs + m.carbs, fat: acc.fat + m.fat }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const pct = (val: number, goal: number) => Math.min((val / goal) * 100, 100);

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10 flex flex-col items-center gap-2">
          <h1 className="text-3xl font-display font-bold text-foreground">Daily Tracking</h1>
          <p className="text-muted-foreground">Log your meals and track your daily intake</p>
          <Button variant="ghost" size="sm" onClick={loadMeals} className="text-primary mt-1">
            <RefreshCw className="w-4 h-4 mr-1" /> Refresh
          </Button>
        </motion.div>

        {/* Today's Summary */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-card border border-border rounded-2xl p-6 shadow-card mb-8"
        >
          <h2 className="font-display font-semibold text-foreground mb-4">Today's Consumption</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Calories", val: totals.calories, goal: goals.calories, unit: "kcal" },
              { label: "Protein", val: totals.protein, goal: goals.protein, unit: "g" },
              { label: "Carbs", val: totals.carbs, goal: goals.carbs, unit: "g" },
              { label: "Fat", val: totals.fat, goal: goals.fat, unit: "g" },
            ].map((n) => (
              <div key={n.label} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{n.label}</span>
                  <span className="font-medium text-foreground">{n.val.toFixed(1)}{n.unit}</span>
                </div>
                <Progress value={pct(n.val, n.goal)} className="h-2" />
                <p className="text-xs text-muted-foreground">Goal: {n.goal}{n.unit} ({pct(n.val, n.goal).toFixed(0)}%)</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Meal Sections */}
        <div className="space-y-4">
          {mealTypes.map((meal) => (
            <motion.div key={meal} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-2xl p-5 shadow-card"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display font-semibold text-foreground">{meal}</h3>
                <Button size="sm" variant="outline" onClick={() => setAdding(adding === meal ? null : meal)} className="rounded-lg">
                  <Plus className="w-4 h-4 mr-1" /> Add Food
                </Button>
              </div>

              {adding === meal && (
                <div className="bg-muted rounded-xl p-4 mb-3 space-y-3">
                  <Input placeholder="Food name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg" />
                  <div className="grid grid-cols-4 gap-2">
                    <Input placeholder="Calories" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} className="rounded-lg" />
                    <Input placeholder="Protein (g)" type="number" value={form.protein} onChange={(e) => setForm({ ...form, protein: e.target.value })} className="rounded-lg" />
                    <Input placeholder="Carbs (g)" type="number" value={form.carbs} onChange={(e) => setForm({ ...form, carbs: e.target.value })} className="rounded-lg" />
                    <Input placeholder="Fat (g)" type="number" value={form.fat} onChange={(e) => setForm({ ...form, fat: e.target.value })} className="rounded-lg" />
                  </div>
                  <Button size="sm" onClick={() => handleAdd(meal)} disabled={loading} className="bg-primary text-primary-foreground rounded-lg">
                    {loading ? "Adding..." : "Add"}
                  </Button>
                </div>
              )}

              {meals[meal].length === 0 ? (
                <p className="text-sm text-muted-foreground">No food logged yet</p>
              ) : (
                <div className="divide-y divide-border">
                  {meals[meal].map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-sm font-medium text-foreground">{entry.food_name}</p>
                        <p className="text-xs text-muted-foreground">P:{entry.protein}g C:{entry.carbs}g F:{entry.fat}g</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-foreground">{entry.calories} kcal</span>
                        <button onClick={() => handleDelete(entry.id)} className="text-destructive hover:text-destructive/80">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Tracking;

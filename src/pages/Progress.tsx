import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { getProgress, DayData, MacroData } from "@/lib/api";
import { toast } from "sonner";

const ProgressPage = () => {
  const [weekly, setWeekly] = useState<DayData[]>([]);
  const [macroSplit, setMacroSplit] = useState<MacroData[]>([]);
  const [avgCalories, setAvgCalories] = useState(0);
  const [avgProtein, setAvgProtein] = useState(0);
  const [bestDay, setBestDay] = useState("—");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProgress()
      .then((data) => {
        setWeekly(data.weekly);
        setMacroSplit(data.macro_split);
        setAvgCalories(data.avg_calories);
        setAvgProtein(data.avg_protein);
        setBestDay(data.best_day);
      })
      .catch(() => {
        toast.error("Could not load progress. Is the Flask server running?");
      })
      .finally(() => setLoading(false));
  }, []);

  const daysLogged = weekly.filter((d) => d.calories > 0).length;
  const goalHitRate = weekly.length > 0
    ? Math.round((daysLogged / 7) * 100)
    : 0;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-3xl font-display font-bold text-foreground">Weekly Progress</h1>
          <p className="text-muted-foreground">Track your nutrition trends and goal adherence</p>
        </motion.div>

        {loading ? (
          <div className="text-center py-20 text-muted-foreground">Loading progress data…</div>
        ) : (
          <>
            {/* Stats Row */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            >
              {[
                { label: "Avg Calories", value: avgCalories > 0 ? `${avgCalories} kcal` : "No data" },
                { label: "Avg Protein", value: avgProtein > 0 ? `${avgProtein}g` : "No data" },
                { label: "Best Day", value: bestDay },
                { label: "Days Logged", value: `${daysLogged}/7` },
              ].map((s) => (
                <div key={s.label} className="bg-card border border-border rounded-2xl p-5 shadow-card text-center">
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                  <p className="text-2xl font-display font-bold text-foreground">{s.value}</p>
                </div>
              ))}
            </motion.div>

            {/* Charts */}
            <div className="grid md:grid-cols-3 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="md:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-card"
              >
                <h2 className="font-display font-semibold text-foreground mb-4">Daily Calorie Intake</h2>
                {weekly.every((d) => d.calories === 0) ? (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm">
                    No meal data yet — start logging meals in the Tracking tab!
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={weekly}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(150, 15%, 88%)" />
                      <XAxis dataKey="day" stroke="hsl(150, 10%, 45%)" fontSize={12} />
                      <YAxis stroke="hsl(150, 10%, 45%)" fontSize={12} />
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid hsl(150, 15%, 88%)", fontSize: "13px" }} />
                      <Bar dataKey="calories" fill="hsl(152, 55%, 34%)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-card"
              >
                <h2 className="font-display font-semibold text-foreground mb-4">Macro Split</h2>
                {macroSplit.every((d) => d.value === 0) ? (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground text-sm text-center">
                    Log meals to see your macro distribution.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie data={macroSplit} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                        {macroSplit.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Legend />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </motion.div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ProgressPage;

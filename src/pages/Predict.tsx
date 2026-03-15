import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, Loader2, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { predictFood, FoodResult } from "@/lib/api";
import { toast } from "sonner";

const Predict = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<FoodResult[] | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setResults(null);
    };
    reader.readAsDataURL(file);
  };

  const handlePredict = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const data = await predictFood(image);
      if (data?.foods && data.foods.length > 0) {
        setResults(data.foods);
        toast.success("Food items identified successfully!");
      } else {
        toast.error("Could not identify any food items. Try a clearer image.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not connect to the backend. Make sure the Flask server is running on port 5000.");
    }
    setLoading(false);
  };

  const totalCalories = results?.reduce((sum, r) => sum + r.calories * r.quantity, 0) ?? 0;

  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-4xl font-display font-bold text-foreground mb-4">Indian Food Image Classification</h1>
          <p className="text-muted-foreground">Upload a photo of your meal and AI will identify the food items and estimate calories.</p>
        </motion.div>

        {/* Upload Area */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card border-2 border-dashed border-border rounded-2xl p-8 text-center mb-8"
        >
          {image ? (
            <div className="space-y-4">
              <img src={image} alt="Uploaded meal" className="max-h-80 mx-auto rounded-xl object-cover shadow-card" />
              <div className="flex justify-center gap-3">
                <Button variant="outline" onClick={() => { setImage(null); setResults(null); }} className="rounded-xl">
                  Change Image
                </Button>
                <Button onClick={handlePredict} disabled={loading} className="bg-primary text-primary-foreground rounded-xl">
                  {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing with AI...</> : <><Camera className="w-4 h-4 mr-2" /> Upload and Process</>}
                </Button>
              </div>
            </div>
          ) : (
            <div
              className="cursor-pointer py-12"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-foreground font-medium mb-1">Click to upload your meal image</p>
              <p className="text-sm text-muted-foreground">JPG, PNG up to 10MB</p>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="bg-primary rounded-2xl p-6 text-center">
                <p className="text-primary-foreground/80 text-sm">Total Calories</p>
                <p className="text-4xl font-display font-bold text-primary-foreground">{totalCalories.toFixed(0)} kcal</p>
              </div>

              <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">
                <div className="p-4 border-b border-border">
                  <h3 className="font-display font-semibold text-foreground flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-primary" /> Detected Food Items
                  </h3>
                </div>
                <div className="divide-y divide-border">
                  {results.map((r, i) => (
                    <div key={i} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{r.name}</p>
                        <p className="text-sm text-muted-foreground">{r.serving}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">
                          {r.quantity} × {r.calories} = {(r.quantity * r.calories).toFixed(0)} kcal
                        </p>
                        <p className="text-xs text-muted-foreground">
                          P: {(r.quantity * r.protein).toFixed(1)}g · C: {(r.quantity * r.carbs).toFixed(1)}g · F: {(r.quantity * r.fat).toFixed(1)}g
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Predict;

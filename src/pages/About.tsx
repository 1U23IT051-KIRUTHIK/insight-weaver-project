import { motion } from "framer-motion";
import { Brain, Eye, TreeDeciduous, BarChart3 } from "lucide-react";

const steps = [
  { icon: Eye, title: "Image Acquisition", desc: "Capture or upload a high-resolution image of your meal through the app interface." },
  { icon: Brain, title: "YOLOv8 Detection", desc: "Real-time food detection identifies multiple items in a single image with bounding boxes." },
  { icon: TreeDeciduous, title: "Calorie Estimation", desc: "Pixel-to-gram ratio converts bounding box dimensions to actual weight for nutrient calculation." },
  { icon: BarChart3, title: "Diet Recommendation", desc: "Decision Tree algorithm generates personalized meal suggestions based on your health goals." },
];

const About = () => {
  return (
    <div className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">About NutriTrack</h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            In today's fast-paced world, maintaining a balanced diet is increasingly challenging. NutriTrack is an AI-driven food tracking
            and diet recommendation system that utilizes YOLOv8 for real-time food recognition, combined with a Decision Tree algorithm for
            personalized meal suggestions.
          </p>
        </motion.div>

        {/* Architecture Steps */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-display font-bold text-foreground text-center mb-10">System Architecture</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-card flex gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shrink-0">
                  <s.icon className="w-6 h-6 text-accent-foreground" />
                </div>
                <div>
                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">Step {i + 1}</span>
                  <h3 className="font-display text-lg font-semibold text-foreground">{s.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Algorithms */}
        <div className="max-w-3xl mx-auto mt-20 space-y-8">
          <h2 className="text-2xl font-display font-bold text-foreground text-center mb-6">Algorithms Used</h2>
          <div className="bg-card border border-border rounded-2xl p-8 shadow-card">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">YOLOv8 — Deep Learning</h3>
            <p className="text-muted-foreground leading-relaxed">
              A convolutional neural network for real-time object detection. Processes the entire image in a single forward pass,
              divides it into grids, and predicts bounding boxes and class probabilities. Achieves 92%+ accuracy on Indian food datasets.
            </p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-8 shadow-card">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Decision Tree — Machine Learning</h3>
            <p className="text-muted-foreground leading-relaxed">
              A classifier that considers features such as past meals, daily nutritional intake, preferences, and health goals.
              The tree traverses conditions (e.g., low protein → suggest protein-rich food) to output suitable meal recommendations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;

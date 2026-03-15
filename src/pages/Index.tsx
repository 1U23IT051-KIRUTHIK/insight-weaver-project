import { motion } from "framer-motion";
import { ArrowRight, Camera, Brain, TrendingUp, Utensils } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/hero-food.jpg";

const features = [
  {
    icon: Camera,
    title: "AI Food Recognition",
    desc: "Upload a meal photo and our YOLOv8 model identifies food items instantly with 92%+ accuracy.",
  },
  {
    icon: Brain,
    title: "Calorie Estimation",
    desc: "Automatic portion size analysis with pixel-to-gram ratio for precise nutritional breakdown.",
  },
  {
    icon: Utensils,
    title: "Diet Recommendations",
    desc: "Personalized meal suggestions using Decision Tree algorithm based on your goals and preferences.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    desc: "Monitor daily and weekly trends in calories, macros, and goal adherence with visual dashboards.",
  },
];

const dishes = [
  "Aloo Fry", "Dosa", "Dal Tadka", "Biryani", "Idli",
  "Chapati", "Samosa", "Paneer Tikka", "Kheer", "Fish Curry",
  "Bhindi Masala", "Coconut Chutney", "Kulfi", "Lassi", "Jalebi",
];

const Index = () => {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Healthy Indian food" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/30" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/20 text-primary-foreground text-sm font-medium mb-6 border border-primary/30">
              AI-Powered Nutrition
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold text-primary-foreground leading-tight mb-6">
              Smart Food
              <br />
              <span className="text-secondary">Recognition</span>
              <br />& Diet Planning
            </h1>
            <p className="text-lg text-primary-foreground/80 mb-8 max-w-lg font-body">
              Track and analyze your diet with ease. Estimate calorie intake accurately and make
              healthier choices with AI-powered food recognition and personalized recommendations.
            </p>
            <div className="flex gap-4 flex-wrap">
              <Link to="/predict">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 h-12 rounded-xl">
                  Predict Now <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link to="/about">
                <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 h-12 rounded-xl">
                  Learn More
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-display font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Our system combines computer vision and machine learning to automate food tracking.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-2xl p-6 shadow-card hover:shadow-elevated transition-shadow border border-border group"
              >
                <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <f.icon className="w-6 h-6 text-accent-foreground group-hover:text-primary-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Dishes */}
      <section className="py-24 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-display font-bold text-foreground mb-4">30+ Indian Dishes Supported</h2>
            <p className="text-muted-foreground">Trained on diverse Indian cuisine for accurate recognition</p>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto">
            {dishes.map((dish, i) => (
              <motion.span
                key={dish}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="px-4 py-2 bg-card border border-border rounded-full text-sm font-medium text-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-default"
              >
                {dish}
              </motion.span>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl font-display font-bold text-primary-foreground mb-4">
              Start Your Health Journey Today
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-md mx-auto">
              Upload your first meal image and get instant nutritional insights.
            </p>
            <Link to="/predict">
              <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 font-semibold px-8 h-12 rounded-xl">
                Get Started <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-foreground">
        <div className="container mx-auto px-4 text-center">
          <p className="text-primary-foreground/60 text-sm">
            © 2025 NutriTrack — AI-Driven Food Tracking & Diet Recommendation System
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;

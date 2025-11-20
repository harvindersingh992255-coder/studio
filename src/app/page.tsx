
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit, BarChart3, Star, Zap } from "lucide-react";
import Link from "next/link";
import { AppLayout } from "@/components/AppLayout";

const features = [
  {
    icon: BrainCircuit,
    title: "Realistic Interview Sessions",
    description: "Practice with AI-generated questions tailored to your desired job role, industry, and experience level.",
  },
  {
    icon: Star,
    title: "AI-Powered Feedback",
    description: "Receive instant, detailed feedback on your answers, including scores for communication, confidence, and fluency.",
  },
  {
    icon: BarChart3,
    title: "Track Your Progress",
    description: "Monitor your improvement over time with detailed analytics on your performance history and scores.",
  },
    {
    icon: Zap,
    title: "Body Language & Vocal Analysis",
    description: "Get scores on your facial expressions and vocal tone to improve your non-verbal communication.",
    },
];

export default function WelcomePage() {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="text-center py-20 md:py-32">
        <div className="container">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">
            Ace Your Next Interview with AI
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Build confidence and master your responses with personalized mock interviews and instant, AI-driven feedback.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/signup">
              <Button size="lg">
                Get Started for Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
             <Link href="/login">
                <Button size="lg" variant="outline">
                    I have an account
                </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Why AI Interview?</h2>
            <p className="text-muted-foreground mt-2">Everything you need to prepare and succeed.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div key={feature.title} className="text-center p-6 bg-card rounded-lg">
                <div className="flex justify-center items-center mb-4">
                    <div className="p-3 bg-primary/10 rounded-full">
                        <feature.icon className="h-8 w-8 text-primary" />
                    </div>
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

       {/* Footer */}
      <footer className="py-8">
          <div className="container text-center text-muted-foreground text-sm">
            <p>&copy; {new Date().getFullYear()} AI Interview. All rights reserved.</p>
          </div>
      </footer>
    </div>
  );
}

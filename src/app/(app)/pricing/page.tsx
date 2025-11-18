import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";

const tiers = [
  {
    name: "Basic",
    price: "₹0",
    period: "Free Forever",
    description: "Start your journey with essential tools to practice and improve.",
    features: [
      "Access to basic interview questions",
      "Standard mock interview sessions",
      "Track your session history",
      "Limited to 5 interviews per month",
    ],
    buttonText: "Your Current Plan",
    buttonVariant: "outline",
    popular: false,
  },
  {
    name: "Premium AI Pack",
    price: "₹99",
    period: "/ month",
    description: "Unlock the full power of AI to supercharge your preparation.",
    features: [
      "Everything in Basic, plus:",
      "Unlimited interview sessions",
      "Advanced AI Scorecard (5 parameters)",
      "Facial Expression & Voice Emotion Analysis",
      "AI Confidence Booster Coach",
      "Smart Mistake Highlighting",
    ],
    buttonText: "Upgrade to Premium",
    buttonVariant: "default",
    popular: true,
  },
  {
    name: "Resume Review",
    price: "₹49",
    period: "one-time",
    description: "Get expert, AI-driven feedback on your resume.",
    features: [
      "In-depth analysis against a job description",
      "Keyword optimization suggestions",
      "Action verb recommendations",
      "Formatting and clarity improvements",
      "One-time detailed resume report",
    ],
    buttonText: "Get Resume Review",
    buttonVariant: "secondary",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Find the Plan That's Right for You</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Whether you're just starting or aiming for perfection, we have a plan to fit your needs.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {tiers.map((tier) => (
          <Card key={tier.name} className={`flex flex-col ${tier.popular ? 'border-primary shadow-lg' : ''}`}>
            <CardHeader className="flex-1">
              <CardTitle className="text-2xl">{tier.name}</CardTitle>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold">{tier.price}</span>
                <span className="text-muted-foreground">{tier.period}</span>
              </div>
              <CardDescription>{tier.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
              <ul className="space-y-3">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start">
                    <Check className="mr-3 h-5 w-5 flex-shrink-0 text-primary" />
                    <span className="text-sm text-muted-foreground">{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={tier.buttonVariant as any}>
                {tier.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
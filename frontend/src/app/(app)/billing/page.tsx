"use client";
import { useState } from "react";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/Button";
import { useSubscription } from "@/hooks/useSubscription";
import { api } from "@/lib/api-client";

function BillingContent() {
  const { active, tier, loading } = useSubscription();
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);

  const handleCheckout = async (planTier: string) => {
    setCheckoutLoading(planTier);
    try {
      const { url } = await api.createCheckout(
        planTier,
        `${window.location.origin}/billing?success=true`,
        `${window.location.origin}/billing?cancelled=true`
      );
      window.location.href = url;
    } catch {
      setCheckoutLoading(null);
    }
  };

  const handlePortal = async () => {
    const { url } = await api.createPortal(`${window.location.origin}/billing`);
    window.location.href = url;
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-48 mb-8" />
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => <div key={i} className="h-80 bg-gray-200 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const plans = [
    {
      name: "Free",
      price: "$0",
      period: "forever",
      tier: "free",
      features: ["Browse all workouts", "3 free workouts per week", "Basic progress tracking", "Community access"],
      current: tier === "Free",
    },
    {
      name: "Premium",
      price: "$12.99",
      period: "/month",
      tier: "premium-monthly",
      features: ["Unlimited workouts", "All training programs", "Full progress tracking", "Favorites & schedule", "Priority support"],
      current: tier === "Premium",
      popular: true,
    },
    {
      name: "TrainerPro",
      price: "$29.99",
      period: "/month",
      tier: "trainer-pro",
      features: ["Everything in Premium", "Trainer dashboard", "Upload workout videos", "Subscriber analytics", "Stripe Connect payouts", "Custom trainer profile"],
      current: tier === "TrainerPro",
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Subscription</h1>
      <p className="text-gray-500 mb-8">
        {active
          ? `You're on the ${tier} plan.`
          : "Choose a plan to unlock all features."}
      </p>

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl border-2 p-6 ${
              plan.popular ? "border-orange-500 shadow-lg shadow-orange-100" : "border-gray-200"
            } ${plan.current ? "bg-orange-50" : "bg-white"}`}
          >
            {plan.popular && (
              <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider mb-3">Most Popular</p>
            )}
            <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-gray-900">{plan.price}</span>
              <span className="text-sm text-gray-500">{plan.period}</span>
            </div>

            <ul className="mt-6 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>

            <div className="mt-6">
              {plan.current ? (
                <Button variant="outline" className="w-full" onClick={handlePortal}>
                  Manage Plan
                </Button>
              ) : plan.tier === "free" ? (
                <Button variant="ghost" className="w-full" disabled>
                  Current Plan
                </Button>
              ) : (
                <Button
                  className="w-full"
                  loading={checkoutLoading === plan.tier}
                  onClick={() => handleCheckout(plan.tier)}
                >
                  Upgrade to {plan.name}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div className="mt-8 text-center">
          <button onClick={handlePortal} className="text-sm text-gray-500 hover:text-gray-700 underline">
            Manage billing & invoices
          </button>
        </div>
      )}
    </div>
  );
}

export default function BillingPage() {
  return (
    <SessionProvider>
      <Navbar />
      <BillingContent />
    </SessionProvider>
  );
}

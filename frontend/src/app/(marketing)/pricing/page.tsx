import Link from "next/link";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Get started with the basics",
    features: [
      "Browse all workouts & programs",
      "3 free workouts per week",
      "Basic progress tracking",
      "Community access",
    ],
    cta: "Get Started",
    href: "/login",
    popular: false,
  },
  {
    name: "Premium",
    price: "$12.99",
    period: "/month",
    yearlyPrice: "$99/year (save 36%)",
    description: "Unlimited access for fitness enthusiasts",
    features: [
      "Unlimited workouts",
      "All training programs",
      "Full progress tracking",
      "Calendar & streak tracking",
      "Favorites & custom schedule",
      "Priority support",
    ],
    cta: "Start Free Trial",
    href: "/billing",
    popular: true,
  },
  {
    name: "TrainerPro",
    price: "$29.99",
    period: "/month",
    description: "Built for personal trainers",
    features: [
      "Everything in Premium",
      "Trainer dashboard & analytics",
      "Upload workout videos",
      "Create training programs",
      "Subscriber management",
      "Stripe Connect payouts",
      "Custom trainer profile",
      "Priority trainer support",
    ],
    cta: "Become a Trainer",
    href: "/billing",
    popular: false,
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-pink-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">FitForge</span>
          </Link>
          <Link href="/login" className="text-sm font-semibold text-orange-600 hover:text-orange-700">Sign In</Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900">Simple, Transparent Pricing</h1>
          <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
            Choose the plan that fits your fitness journey. Upgrade or downgrade anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border-2 overflow-hidden ${
                plan.popular ? "border-orange-500 shadow-xl shadow-orange-100" : "border-gray-200 bg-white"
              }`}
            >
              {plan.popular && (
                <div className="bg-orange-600 text-white text-center py-2 text-sm font-semibold">
                  Most Popular
                </div>
              )}
              <div className="p-8">
                <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                <p className="text-sm text-gray-500 mt-1">{plan.description}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                {plan.yearlyPrice && (
                  <p className="text-sm text-orange-600 font-medium mt-1">{plan.yearlyPrice}</p>
                )}

                <ul className="mt-8 space-y-4">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-gray-600">
                      <svg className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`mt-8 block text-center py-3 rounded-xl font-semibold transition-colors ${
                    plan.popular
                      ? "bg-orange-600 text-white hover:bg-orange-700"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

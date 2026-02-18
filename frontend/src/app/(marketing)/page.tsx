import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-pink-600">
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[28rem] w-[28rem] rounded-full bg-pink-400/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 sm:py-36 lg:px-8 lg:py-44 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-7xl leading-tight">
            Your Fitness, <br className="hidden sm:block" /> Your Way
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-orange-100 sm:text-xl leading-relaxed">
            Stream world-class workouts on demand, follow expert-led training
            programs, and track every rep of your progress — all in one platform.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-orange-600 shadow-lg shadow-orange-900/20 transition hover:bg-orange-50"
            >
              Start Free
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-xl border-2 border-white/30 bg-white/10 px-8 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              View Plans
            </Link>
          </div>
        </div>
      </section>

      {/* STATS BAR */}
      <section className="border-b border-gray-100 bg-gray-50">
        <div className="mx-auto grid max-w-5xl grid-cols-1 divide-y divide-gray-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { value: "1000+", label: "Workouts" },
            { value: "$12.99/mo", label: "Starting Price" },
            { value: "50+", label: "Expert Trainers" },
          ].map((stat) => (
            <div key={stat.label} className="px-6 py-8 text-center">
              <p className="text-3xl font-extrabold text-orange-600">{stat.value}</p>
              <p className="mt-1 text-sm font-medium text-gray-500 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">
              Simple &amp; Effective
            </p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">How It Works</h2>
          </div>

          <div className="mt-16 grid gap-12 sm:grid-cols-3 sm:gap-8 lg:gap-16">
            {[
              {
                title: "Browse",
                desc: "Explore our ever-growing library of workouts across dozens of categories — from HIIT to yoga, strength to dance.",
                icon: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607Z",
              },
              {
                title: "Train",
                desc: "Press play and follow along with expert trainers. Stream in HD on any device, anytime, anywhere.",
                icon: "M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 010 1.972l-11.54 6.347a1.125 1.125 0 01-1.667-.986V5.653Z",
              },
              {
                title: "Track",
                desc: "Log every session automatically. Visualise your streaks, calories, and personal bests over time.",
                icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125Z",
              },
            ].map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d={step.icon} />
                  </svg>
                </div>
                <div className="mx-auto mt-3 flex h-8 w-8 items-center justify-center rounded-full bg-orange-600 text-sm font-bold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-gray-500 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="bg-gray-50 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">Everything You Need</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">Features Built for Results</h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-500 leading-relaxed">
              Whether you are just starting out or training for a competition, FitForge has the tools to keep you moving forward.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {[
              {
                title: "Video Library",
                desc: "Access over 1,000 on-demand workout videos spanning strength, cardio, flexibility, and recovery — all in crisp HD.",
                icon: "M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25Z",
              },
              {
                title: "Training Programs",
                desc: "Follow structured multi-week programs designed by certified trainers to help you reach specific goals — from fat loss to marathon prep.",
                icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
              },
              {
                title: "Progress Tracking",
                desc: "Automatic session logging, streak tracking, calorie estimates, and personal-best celebrations keep you motivated every step of the way.",
                icon: "M2.25 18L9 11.25l4.306 4.306a11.95 11.95 0 015.814-5.518l2.74-1.22m0 0l-5.94-2.281m5.94 2.28l-2.28 5.941",
              },
            ].map((feature) => (
              <div key={feature.title} className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-100 transition hover:shadow-md">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d={feature.icon} />
                  </svg>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-gray-900">{feature.title}</h3>
                <p className="mt-2 text-gray-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-600">Pricing</p>
            <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">Plans for Every Goal</h2>
            <p className="mx-auto mt-4 max-w-2xl text-gray-500 leading-relaxed">
              Start for free, upgrade when you are ready. No contracts, cancel anytime.
            </p>
          </div>

          <div className="mt-16 grid gap-8 lg:grid-cols-3">
            <PricingCard
              name="Free"
              price="$0"
              period="/month"
              description="Get started with a taste of FitForge. Perfect for exploring."
              features={["Access to 50 free workouts", "Basic progress dashboard", "Community forums", "1 saved program at a time"]}
              href="/register"
              cta="Get Started"
              highlighted={false}
            />
            <PricingCard
              name="Premium"
              price="$12.99"
              period="/month"
              description="Unlimited access to the full workout library and all programs."
              features={["Unlimited workout access", "All training programs", "Advanced analytics & insights", "Offline downloads", "Priority support"]}
              href="/register?plan=premium"
              cta="Start Free Trial"
              highlighted={true}
              badge="Most Popular"
            />
            <PricingCard
              name="TrainerPro"
              price="$29.99"
              period="/month"
              description="Everything in Premium plus tools to publish and monetise your own content."
              features={["All Premium features", "Upload & publish workouts", "Trainer analytics dashboard", "Revenue sharing program", "Verified trainer badge", "Dedicated account manager"]}
              href="/register?plan=trainerpro"
              cta="Start Free Trial"
              highlighted={false}
            />
          </div>
        </div>
      </section>

      {/* TRAINER CTA */}
      <section className="bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-600 text-white">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0ZM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Are You a Personal Trainer?</h2>
            <p className="mt-4 text-lg text-gray-400 leading-relaxed">
              Grow your business on FitForge. Upload your workouts, build structured programs, and reach thousands of members — while earning revenue from every view.
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-3">
              {[
                { title: "Upload Content", desc: "Publish HD workout videos and build multi-week programs for your audience." },
                { title: "Earn Revenue", desc: "Get paid every month through our transparent revenue-sharing model." },
                { title: "Grow Your Brand", desc: "Get a verified profile, analytics, and exposure to our growing member base." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl bg-gray-800 p-6 text-left">
                  <h3 className="font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            <Link
              href="/register?plan=trainerpro"
              className="mt-10 inline-flex items-center justify-center rounded-xl bg-orange-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg shadow-orange-600/25 transition hover:bg-orange-700"
            >
              Join as a Trainer
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}

function PricingCard({
  name,
  price,
  period,
  description,
  features,
  href,
  cta,
  highlighted,
  badge,
}: {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  href: string;
  cta: string;
  highlighted: boolean;
  badge?: string;
}) {
  if (highlighted) {
    return (
      <div className="relative flex flex-col rounded-2xl bg-orange-600 p-8 shadow-xl ring-1 ring-orange-600">
        {badge && (
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-orange-800 px-4 py-1 text-xs font-bold uppercase tracking-wider text-white">
            {badge}
          </span>
        )}
        <h3 className="text-lg font-semibold text-white">{name}</h3>
        <p className="mt-4 flex items-baseline gap-1">
          <span className="text-4xl font-extrabold text-white">{price}</span>
          <span className="text-sm text-orange-200">{period}</span>
        </p>
        <p className="mt-4 text-sm text-orange-100 leading-relaxed">{description}</p>
        <ul className="mt-8 flex-1 space-y-3 text-sm text-orange-50">
          {features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              {f}
            </li>
          ))}
        </ul>
        <Link href={href} className="mt-8 block rounded-xl bg-white py-3 text-center text-sm font-semibold text-orange-600 shadow transition hover:bg-orange-50">
          {cta}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-2xl bg-white p-8 shadow-sm ring-1 ring-gray-200">
      <h3 className="text-lg font-semibold text-gray-900">{name}</h3>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="text-4xl font-extrabold text-gray-900">{price}</span>
        <span className="text-sm text-gray-500">{period}</span>
      </p>
      <p className="mt-4 text-sm text-gray-500 leading-relaxed">{description}</p>
      <ul className="mt-8 flex-1 space-y-3 text-sm text-gray-600">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <svg className="mt-0.5 h-5 w-5 flex-shrink-0 text-orange-500" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
            {f}
          </li>
        ))}
      </ul>
      <Link href={href} className="mt-8 block rounded-xl border-2 border-orange-600 py-3 text-center text-sm font-semibold text-orange-600 transition hover:bg-orange-50">
        {cta}
      </Link>
    </div>
  );
}

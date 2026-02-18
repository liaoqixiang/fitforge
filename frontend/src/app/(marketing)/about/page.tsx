import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white">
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

      <div className="max-w-3xl mx-auto px-4 py-20">
        <h1 className="text-4xl font-extrabold text-gray-900 mb-6">About FitForge</h1>

        <div className="prose prose-lg text-gray-600 space-y-6">
          <p>
            FitForge is a personal training platform that connects fitness enthusiasts with expert
            trainers through on-demand workout videos, structured training programs, and comprehensive
            progress tracking.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-12">For Fitness Enthusiasts</h2>
          <p>
            Browse hundreds of workout videos across categories like Strength, Cardio, HIIT, Yoga,
            Pilates, Boxing, and Dance. Follow multi-week training programs designed by certified
            trainers. Track your workouts, maintain your streak, and watch your progress grow over time.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-12">For Personal Trainers</h2>
          <p>
            Grow your fitness business with FitForge. Upload your workout videos, create structured
            training programs, build your audience, and earn revenue through our platform. Our
            TrainerPro plan gives you everything you need to manage and monetize your content.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-12">Our Mission</h2>
          <p>
            We believe everyone deserves access to quality fitness instruction. FitForge makes it
            easy to find the right workout for your level, track your journey, and stay motivated
            through community and consistency.
          </p>
        </div>

        <div className="mt-16 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 bg-orange-600 text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-orange-700 transition-colors"
          >
            Join FitForge Today
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}

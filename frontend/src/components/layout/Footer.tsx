import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-gradient-to-br from-orange-500 to-pink-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">FitForge</span>
            </div>
            <p className="text-sm leading-relaxed">
              Your personal training platform. Stream workouts, follow programs, track your progress.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Product</p>
            <ul className="mt-4 space-y-3">
              <li><Link href="/browse" className="text-sm hover:text-white transition-colors">Browse Workouts</Link></li>
              <li><Link href="/pricing" className="text-sm hover:text-white transition-colors">Pricing</Link></li>
              <li><Link href="/about" className="text-sm hover:text-white transition-colors">About</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-300 uppercase tracking-wider">For Trainers</p>
            <ul className="mt-4 space-y-3">
              <li><Link href="/pricing" className="text-sm hover:text-white transition-colors">TrainerPro Plan</Link></li>
              <li><Link href="/trainer-dashboard" className="text-sm hover:text-white transition-colors">Trainer Dashboard</Link></li>
              <li><Link href="/upload" className="text-sm hover:text-white transition-colors">Upload Content</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Account</p>
            <ul className="mt-4 space-y-3">
              <li><Link href="/dashboard" className="text-sm hover:text-white transition-colors">Dashboard</Link></li>
              <li><Link href="/progress" className="text-sm hover:text-white transition-colors">My Progress</Link></li>
              <li><Link href="/settings" className="text-sm hover:text-white transition-colors">Settings</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} FitForge. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

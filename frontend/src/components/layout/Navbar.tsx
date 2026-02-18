"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export function Navbar() {
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-pink-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
              </svg>
            </div>
            <span className="text-xl font-bold text-gray-900">FitForge</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/browse" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Browse</Link>
            {session ? (
              <>
                <Link href="/dashboard" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Dashboard</Link>
                <Link href="/progress" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Progress</Link>
                <Link href="/favorites" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Favorites</Link>
                {(session.userRole === "Trainer" || session.userRole === "Admin") && (
                  <Link href="/trainer-dashboard" className="text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors">Trainer</Link>
                )}
                <div className="flex items-center gap-3 ml-2">
                  <Link href="/settings" className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden">
                    {session.user?.image ? (
                      <img src={session.user.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs font-medium text-gray-600">
                        {session.user?.name?.[0] || "?"}
                      </div>
                    )}
                  </Link>
                  <button onClick={() => signOut()} className="text-sm text-gray-500 hover:text-gray-700">Sign out</button>
                </div>
              </>
            ) : (
              <>
                <Link href="/pricing" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link>
                <Link href="/login" className="text-sm font-semibold text-white bg-orange-600 px-5 py-2 rounded-xl hover:bg-orange-700 transition-colors">
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
            <svg className="w-6 h-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            <Link href="/browse" className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50">Browse</Link>
            {session ? (
              <>
                <Link href="/dashboard" className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50">Dashboard</Link>
                <Link href="/progress" className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50">Progress</Link>
                <Link href="/favorites" className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50">Favorites</Link>
                <button onClick={() => signOut()} className="block w-full text-left px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/pricing" className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-50">Pricing</Link>
                <Link href="/login" className="block px-3 py-2 text-sm font-medium text-orange-600 rounded-lg hover:bg-orange-50">Sign In</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui";
import { getUser } from "@/lib/auth";

export async function Header() {
  const user = await getUser();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-secondary-900/80 backdrop-blur-md border-b border-secondary-200 dark:border-secondary-800">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244"
              />
            </svg>
          </div>
          <span className="text-xl font-bold text-secondary-900 dark:text-white">
            SmartLink
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link
            href="#features"
            className="text-secondary-600 hover:text-secondary-900 dark:text-secondary-300 dark:hover:text-white transition-colors"
          >
            Features
          </Link>
          <Link
            href="#platforms"
            className="text-secondary-600 hover:text-secondary-900 dark:text-secondary-300 dark:hover:text-white transition-colors"
          >
            Platforms
          </Link>
          <Link
            href="/pricing"
            className="text-secondary-600 hover:text-secondary-900 dark:text-secondary-300 dark:hover:text-white transition-colors"
          >
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm">Sign Up</Button>
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

"use client";

import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { signOut } from "@/lib/auth";
import { Button } from "@/components/ui";

interface DashboardNavProps {
  user: User;
}

export function DashboardNav({ user }: DashboardNavProps) {
  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <nav className="bg-white dark:bg-secondary-900 border-b border-secondary-200 dark:border-secondary-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" className="text-xl font-bold text-primary-600">
            SmartLink
          </Link>

          <div className="flex items-center gap-4">
            <span className="text-sm text-secondary-600 dark:text-secondary-400 hidden sm:block">
              {user.email}
            </span>
            <form action={handleSignOut}>
              <Button type="submit" variant="outline" size="sm">
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AuthForm } from "@/components/auth";
import { signIn, signInWithGoogle } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (email: string, password: string) => {
    setError(null);
    const result = await signIn(email, password);
    if (result.error) {
      setError(result.error);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  const handleGoogleAuth = async () => {
    setError(null);
    const result = await signInWithGoogle();
    if (result.error) {
      setError(result.error);
    } else if (result.url) {
      window.location.href = result.url;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-secondary-900 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <Link href="/" className="text-2xl font-bold text-primary-600">
              SmartLink
            </Link>
            <h1 className="mt-4 text-2xl font-bold text-secondary-900 dark:text-white">
              Welcome back
            </h1>
            <p className="mt-2 text-secondary-600 dark:text-secondary-400">
              Sign in to your account
            </p>
          </div>

          <AuthForm
            mode="login"
            onSubmit={handleSubmit}
            onGoogleAuth={handleGoogleAuth}
            error={error}
          />

          <p className="mt-6 text-center text-sm text-secondary-600 dark:text-secondary-400">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-primary-600 hover:text-primary-500"
            >
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

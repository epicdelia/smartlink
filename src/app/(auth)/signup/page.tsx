"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthForm } from "@/components/auth";
import { signUp, signInWithGoogle } from "@/lib/auth";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (email: string, password: string) => {
    setError(null);
    const result = await signUp(email, password);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess(true);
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

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-secondary-900 rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success-100 dark:bg-success-900/30 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-success-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-secondary-900 dark:text-white">
              Check your email
            </h2>
            <p className="mt-2 text-secondary-600 dark:text-secondary-400">
              We&apos;ve sent you a confirmation link. Please check your inbox
              to verify your email address.
            </p>
            <Link
              href="/login"
              className="mt-6 inline-block text-primary-600 hover:text-primary-500 font-semibold"
            >
              Back to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary-50 dark:bg-secondary-950 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-secondary-900 rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <Link href="/" className="text-2xl font-bold text-primary-600">
              SmartLink
            </Link>
            <h1 className="mt-4 text-2xl font-bold text-secondary-900 dark:text-white">
              Create an account
            </h1>
            <p className="mt-2 text-secondary-600 dark:text-secondary-400">
              Start creating smart links today
            </p>
          </div>

          <AuthForm
            mode="signup"
            onSubmit={handleSubmit}
            onGoogleAuth={handleGoogleAuth}
            error={error}
          />

          <p className="mt-6 text-center text-sm text-secondary-600 dark:text-secondary-400">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary-600 hover:text-primary-500"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button, Input } from "@/components/ui";

export function Hero() {
  const [url, setUrl] = useState("");

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50 via-white to-accent-50 dark:from-secondary-950 dark:via-secondary-900 dark:to-primary-950 -z-10" />

      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200/30 dark:bg-primary-800/20 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent-200/30 dark:bg-accent-800/20 rounded-full blur-3xl -z-10" />

      <div className="max-w-4xl mx-auto text-center animate-fade-in">
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-secondary-900 dark:text-white mb-6 tracking-tight">
          One Link.{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-accent-600">
            Every Platform.
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-secondary-600 dark:text-secondary-300 mb-10 max-w-2xl mx-auto text-balance">
          Create smart deep links that automatically redirect users to the right app.
          Track performance with detailed analytics. Works everywhere.
        </p>

        {/* Link input form */}
        <div className="max-w-xl mx-auto mb-8">
          <form
            className="flex flex-col sm:flex-row gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              // TODO: Handle link creation
            }}
          >
            <div className="flex-1">
              <Input
                type="url"
                placeholder="Paste your link here..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-label="URL to shorten"
              />
            </div>
            <Button type="submit" size="lg">
              Create SmartLink
            </Button>
          </form>
          <p className="mt-3 text-sm text-secondary-500 dark:text-secondary-400">
            No signup required for your first link
          </p>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 sm:gap-12 mt-12 pt-8 border-t border-secondary-200 dark:border-secondary-800">
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-primary-600">1M+</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">Links Created</p>
          </div>
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-primary-600">50M+</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">Clicks Tracked</p>
          </div>
          <div className="text-center">
            <p className="text-3xl sm:text-4xl font-bold text-primary-600">99.9%</p>
            <p className="text-sm text-secondary-500 dark:text-secondary-400">Uptime</p>
          </div>
        </div>
      </div>
    </section>
  );
}

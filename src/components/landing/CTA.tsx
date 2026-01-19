import { Button } from "@/components/ui";

export function CTA() {
  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-800">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
          Ready to create smarter links?
        </h2>
        <p className="text-lg sm:text-xl text-primary-100 mb-10 max-w-2xl mx-auto">
          Join thousands of creators, marketers, and businesses using SmartLink to reach their audience on every platform.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            className="bg-white text-primary-700 hover:bg-primary-50 focus:ring-white"
          >
            Get Started Free
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="border-white text-white hover:bg-white/10 focus:ring-white"
          >
            View Pricing
          </Button>
        </div>

        <p className="mt-6 text-sm text-primary-200">
          No credit card required. Free plan includes 100 links per month.
        </p>
      </div>
    </section>
  );
}

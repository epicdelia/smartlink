import { BioPageContent } from "./BioPageContent";

export default function BioPage() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
          Bio Page
        </h1>
        <p className="mt-2 text-secondary-600 dark:text-secondary-400">
          Create your personalized link-in-bio page
        </p>
      </div>

      <BioPageContent baseUrl={baseUrl} />
    </div>
  );
}

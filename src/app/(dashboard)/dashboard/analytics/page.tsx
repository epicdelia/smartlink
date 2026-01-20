import { getUser } from "@/lib/auth";
import { AnalyticsContent } from "./AnalyticsContent";

export default async function AnalyticsPage() {
  const user = await getUser();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
          Analytics
        </h1>
        <p className="mt-2 text-secondary-600 dark:text-secondary-400">
          Track your link performance{user?.email ? ` - ${user.email}` : ""}
        </p>
      </div>

      <AnalyticsContent />
    </div>
  );
}

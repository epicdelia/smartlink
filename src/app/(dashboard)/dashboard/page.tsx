import { getUser } from "@/lib/auth";
import { DashboardContent } from "./DashboardContent";

export default async function DashboardPage() {
  const user = await getUser();
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-2 text-secondary-600 dark:text-secondary-400">
          Welcome back{user?.email ? `, ${user.email}` : ""}
        </p>
      </div>

      <DashboardContent baseUrl={baseUrl} />
    </div>
  );
}

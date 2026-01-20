import { getUser } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await getUser();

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

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <DashboardCard
          title="Total Links"
          value="0"
          description="Links created"
        />
        <DashboardCard
          title="Total Clicks"
          value="0"
          description="All time clicks"
        />
        <DashboardCard
          title="Active Links"
          value="0"
          description="Currently active"
        />
      </div>

      <div className="mt-8">
        <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
            Recent Links
          </h2>
          <p className="text-secondary-500 dark:text-secondary-400">
            No links created yet. Create your first smart link to get started.
          </p>
        </div>
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="bg-white dark:bg-secondary-900 rounded-xl shadow-sm border border-secondary-200 dark:border-secondary-800 p-6">
      <h3 className="text-sm font-medium text-secondary-500 dark:text-secondary-400">
        {title}
      </h3>
      <p className="mt-2 text-3xl font-bold text-secondary-900 dark:text-white">
        {value}
      </p>
      <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
        {description}
      </p>
    </div>
  );
}

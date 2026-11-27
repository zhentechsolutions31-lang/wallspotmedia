import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>

      <Suspense
        fallback={
          <p className="text-muted-foreground text-sm">
            Loading your workspace…
          </p>
        }
      >
        <DashboardOverview />
      </Suspense>
    </div>
  );
}

async function DashboardOverview() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="bg-card text-card-foreground rounded-lg border p-6">
      <p className="text-muted-foreground text-sm">Signed in as</p>
      <p className="text-lg font-medium">{user.name ?? user.email}</p>
      <p className="text-muted-foreground text-sm">{user.email}</p>

      {!user.emailVerified ? (
        <p className="bg-destructive/10 text-destructive mt-4 rounded-md px-3 py-2 text-sm">
          Your email is not verified yet. Check your inbox to finish setting up
          your account.
        </p>
      ) : null}
    </div>
  );
}

import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import type { ComponentType } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { UserRole, useCallerProfile, useCallerRole } from "./hooks/useQueries";
import AdminDashboard from "./pages/AdminDashboard";
import CustomerDashboard from "./pages/CustomerDashboard";
import LandingPage from "./pages/LandingPage";
import OnboardingPage from "./pages/OnboardingPage";
import WorkerDashboard from "./pages/WorkerDashboard";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useCallerRole();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();

  if (isInitializing || (identity && (roleLoading || profileLoading))) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-primary animate-pulse" />
          </div>
          <Skeleton className="h-4 w-32" />
          <p className="text-sm text-muted-foreground">
            Loading your workspace…
          </p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <>
        <LandingPage />
        <Toaster />
      </>
    );
  }

  if (!profile) {
    return (
      <>
        <OnboardingPage />
        <Toaster />
      </>
    );
  }

  let Dashboard: ComponentType;
  if (role === UserRole.admin) {
    Dashboard = AdminDashboard;
  } else if (profile.role === "worker") {
    Dashboard = WorkerDashboard;
  } else {
    Dashboard = CustomerDashboard;
  }

  return (
    <>
      <Dashboard />
      <Toaster />
    </>
  );
}

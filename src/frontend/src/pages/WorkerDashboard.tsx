import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, Droplets, Loader2, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  ServiceStatus,
  useAllCars,
  useAssignedCarsForToday,
  useCallerProfile,
  useMarkCarCleaned,
} from "../hooks/useQueries";

function formatDate(d: Date): string {
  return d.toISOString().split("T")[0];
}

export default function WorkerDashboard() {
  const { clear } = useInternetIdentity();
  const { data: profile } = useCallerProfile();
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()));
  const { data: assignments, isLoading } =
    useAssignedCarsForToday(selectedDate);
  const { data: allCars } = useAllCars();
  const { mutate: markCleaned, isPending: marking } = useMarkCarCleaned();
  const [markingId, setMarkingId] = useState<bigint | null>(null);

  const cleaned =
    assignments?.filter((a) => a.status === ServiceStatus.cleaned).length ?? 0;
  const total = assignments?.length ?? 0;
  const progressPct = total > 0 ? (cleaned / total) * 100 : 0;

  const getCarDetails = (carId: bigint) => allCars?.find((c) => c.id === carId);

  const handleMarkCleaned = (assignmentId: bigint) => {
    setMarkingId(assignmentId);
    markCleaned(assignmentId, {
      onSuccess: () => {
        toast.success("Marked as cleaned! ✓");
        setMarkingId(null);
      },
      onError: () => {
        toast.error("Failed to mark as cleaned.");
        setMarkingId(null);
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-xs">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Droplets className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-display font-bold text-lg leading-none">
                MorningWash
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Worker — {profile?.name || "Worker"}
              </p>
            </div>
          </div>
          <Button
            data-ocid="auth.logout_button"
            variant="ghost"
            size="sm"
            onClick={clear}
            className="gap-2 text-muted-foreground"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Date picker + Summary */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-card rounded-2xl border border-border shadow-card p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
            <div className="flex-1">
              <h2 className="font-display text-2xl font-bold mb-1">
                Today&apos;s Assignments
              </h2>
              <p className="text-muted-foreground text-sm">
                {cleaned} of {total} cars cleaned
              </p>
            </div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <Progress value={progressPct} className="h-2" />
          {total > 0 && (
            <p className="text-xs text-muted-foreground mt-2">
              {Math.round(progressPct)}% complete
            </p>
          )}
        </motion.div>

        {/* Assignment list */}
        {isLoading ? (
          <div className="space-y-3" data-ocid="assignments.loading_state">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : assignments && assignments.length > 0 ? (
          <div className="space-y-3">
            {assignments.map((a, idx) => {
              const car = getCarDetails(a.carId);
              const isCleaned = a.status === ServiceStatus.cleaned;
              const isMarkingThis = marking && markingId === a.id;
              return (
                <motion.div
                  key={a.id.toString()}
                  data-ocid={`assignments.item.${idx + 1}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className={`bg-card rounded-xl border shadow-card p-5 flex items-center gap-4 ${
                    isCleaned
                      ? "border-success/40 bg-success/5"
                      : "border-border"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      isCleaned ? "bg-success/20" : "bg-primary/10"
                    }`}
                  >
                    {isCleaned ? (
                      <CheckCircle2 className="w-5 h-5 text-success" />
                    ) : (
                      <Clock className="w-5 h-5 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold">
                      {car?.carNumber ?? `Car #${a.carId}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {car?.carType}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      📍 {car?.parkingLocation}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCleaned ? (
                      <Badge className="bg-success/20 text-success border-0">
                        Cleaned
                      </Badge>
                    ) : (
                      <Button
                        data-ocid={`assignment.mark_cleaned_button.${idx + 1}`}
                        size="sm"
                        onClick={() => handleMarkCleaned(a.id)}
                        disabled={isMarkingThis}
                        className="gap-1.5"
                      >
                        {isMarkingThis ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        Mark Cleaned
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div
            data-ocid="assignments.empty_state"
            className="bg-card border border-dashed border-border rounded-2xl p-12 text-center"
          >
            <CheckCircle2 className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              No assignments for this date.
            </p>
          </div>
        )}
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground mt-8">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
